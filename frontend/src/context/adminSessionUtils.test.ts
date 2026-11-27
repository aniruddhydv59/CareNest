import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ADMIN_SESSION_STORAGE_KEY,
  evaluateAdminRouteAccess,
  persistAdminSessionStatus,
  readInitialAdminSessionStatus,
  resolveSafeAdminRedirect,
  type AdminSessionStorageLike,
} from './adminSessionUtils';

function createMemoryStorage(): AdminSessionStorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

function createThrowingStorage(): AdminSessionStorageLike {
  return {
    getItem: () => {
      throw new Error('SecurityError');
    },
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
    removeItem: () => {
      throw new Error('SecurityError');
    },
  };
}

describe('Phase 5.1 — Admin & Super Admin Session & Role Guard Utilities', () => {
  describe('Session storage persistence and corrupted/missing marker handling', () => {
    it('fails closed to logged_out when marker is missing, invalid, corrupted, or storage unavailable', () => {
      const storage = createMemoryStorage();
      assert.equal(readInitialAdminSessionStatus(storage), 'logged_out');

      storage.setItem(ADMIN_SESSION_STORAGE_KEY, 'corrupted_role');
      assert.equal(readInitialAdminSessionStatus(storage), 'logged_out');
      // Corrupted marker is cleaned up
      assert.equal(storage.getItem(ADMIN_SESSION_STORAGE_KEY), null);

      storage.setItem(ADMIN_SESSION_STORAGE_KEY, 'citizen');
      assert.equal(readInitialAdminSessionStatus(storage), 'logged_out');

      assert.equal(readInitialAdminSessionStatus(null), 'logged_out');
      assert.equal(readInitialAdminSessionStatus(createThrowingStorage()), 'logged_out');
    });

    it('persists and reads valid admin, super_admin, logged_out, and expired transitions', () => {
      const storage = createMemoryStorage();

      persistAdminSessionStatus('admin', storage);
      assert.equal(readInitialAdminSessionStatus(storage), 'admin');

      persistAdminSessionStatus('expired', storage);
      assert.equal(readInitialAdminSessionStatus(storage), 'expired');

      persistAdminSessionStatus('super_admin', storage);
      assert.equal(readInitialAdminSessionStatus(storage), 'super_admin');

      persistAdminSessionStatus('logged_out', storage);
      assert.equal(readInitialAdminSessionStatus(storage), 'logged_out');
    });
  });

  describe('Role-based route guard isolation (evaluateAdminRouteAccess)', () => {
    it('redirects logged-out users to the appropriate role login page', () => {
      assert.deepEqual(evaluateAdminRouteAccess('logged_out', 'admin'), {
        decision: 'redirect_login',
        loginPath: '/admin/login',
      });
      assert.deepEqual(evaluateAdminRouteAccess('logged_out', 'super_admin'), {
        decision: 'redirect_login',
        loginPath: '/super-admin/login',
      });
    });

    it('returns session_expired state for expired sessions on both portals', () => {
      assert.deepEqual(evaluateAdminRouteAccess('expired', 'admin'), {
        decision: 'session_expired',
        loginPath: '/admin/login',
        requiredRole: 'admin',
      });
      assert.deepEqual(evaluateAdminRouteAccess('expired', 'super_admin'), {
        decision: 'session_expired',
        loginPath: '/super-admin/login',
        requiredRole: 'super_admin',
      });
    });

    it('allows matching role access and denies cross-role access', () => {
      assert.deepEqual(evaluateAdminRouteAccess('admin', 'admin'), { decision: 'allow' });
      assert.deepEqual(evaluateAdminRouteAccess('super_admin', 'super_admin'), {
        decision: 'allow',
      });

      // Admin trying Super Admin route -> access_denied
      assert.deepEqual(evaluateAdminRouteAccess('admin', 'super_admin'), {
        decision: 'access_denied',
        activeRole: 'admin',
        requiredRole: 'super_admin',
        activePortalHome: '/admin/dashboard',
      });

      // Super Admin trying Admin-only route -> access_denied
      assert.deepEqual(evaluateAdminRouteAccess('super_admin', 'admin'), {
        decision: 'access_denied',
        activeRole: 'super_admin',
        requiredRole: 'admin',
        activePortalHome: '/super-admin/dashboard',
      });
    });
  });

  describe('Safe post-login redirect resolution', () => {
    it('preserves intended same-role route and prevents cross-role or login-loop redirects', () => {
      assert.equal(
        resolveSafeAdminRedirect('/admin/applications', 'admin'),
        '/admin/applications',
      );
      assert.equal(resolveSafeAdminRedirect('/admin/login', 'admin'), '/admin/dashboard');
      assert.equal(
        resolveSafeAdminRedirect('/super-admin/audit-logs', 'admin'),
        '/admin/dashboard',
      );
      assert.equal(
        resolveSafeAdminRedirect('/super-admin/audit-logs', 'super_admin'),
        '/super-admin/audit-logs',
      );
      assert.equal(
        resolveSafeAdminRedirect('/super-admin/login', 'super_admin'),
        '/super-admin/dashboard',
      );
      assert.equal(
        resolveSafeAdminRedirect('/admin/profile', 'super_admin'),
        '/super-admin/dashboard',
      );
      assert.equal(resolveSafeAdminRedirect(undefined, 'admin'), '/admin/dashboard');
    });
  });
});
