/**
 * Pure, UI-independent session and role-guard utilities for the Swasth Bharat Yojna Admin & Super Admin
 * portals (Phase 5.1). Strictly frontend demonstration state — never production security.
 */

export type AdminPortalRole = 'admin' | 'super_admin';
export type AdminSessionStatus = AdminPortalRole | 'logged_out' | 'expired';

export const ADMIN_SESSION_STORAGE_KEY = 'carenest_demo_admin_session_status';

export interface AdminSessionStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type AdminRouteGuardDecision =
  | { readonly decision: 'allow' }
  | {
      readonly decision: 'redirect_login';
      readonly loginPath: '/admin/login' | '/super-admin/login';
    }
  | {
      readonly decision: 'session_expired';
      readonly loginPath: '/admin/login' | '/super-admin/login';
      readonly requiredRole: AdminPortalRole;
    }
  | {
      readonly decision: 'access_denied';
      readonly activeRole: AdminPortalRole;
      readonly requiredRole: AdminPortalRole;
      readonly activePortalHome: '/admin/dashboard' | '/super-admin/dashboard';
    };

export function isAdminSessionStatus(value: string | null): value is AdminSessionStatus {
  return (
    value === 'admin' ||
    value === 'super_admin' ||
    value === 'logged_out' ||
    value === 'expired'
  );
}

export function getRoleLoginPath(role: AdminPortalRole): '/admin/login' | '/super-admin/login' {
  return role === 'super_admin' ? '/super-admin/login' : '/admin/login';
}

export function getRoleDashboardPath(
  role: AdminPortalRole,
): '/admin/dashboard' | '/super-admin/dashboard' {
  return role === 'super_admin' ? '/super-admin/dashboard' : '/admin/dashboard';
}

/**
 * Reads the persisted non-sensitive Admin demo session marker from tab-scoped sessionStorage.
 * Fails closed to `'logged_out'` on missing, corrupted, invalid, or unavailable storage.
 */
export function readInitialAdminSessionStatus(
  storage?: AdminSessionStorageLike | null,
): AdminSessionStatus {
  const target =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? (() => {
            try {
              return window.sessionStorage;
            } catch {
              return null;
            }
          })()
        : null;

  if (!target) {
    return 'logged_out';
  }

  try {
    const raw = target.getItem(ADMIN_SESSION_STORAGE_KEY);
    if (raw === null) {
      return 'logged_out';
    }
    if (isAdminSessionStatus(raw)) {
      return raw;
    }
    // Remove corrupted/unrecognized marker and fail closed.
    try {
      target.removeItem(ADMIN_SESSION_STORAGE_KEY);
    } catch {
      // Ignore secondary cleanup error.
    }
    return 'logged_out';
  } catch {
    return 'logged_out';
  }
}

/**
 * Persists only the minimal non-sensitive Admin session status marker.
 * Never persists PII, names, emails, or credentials.
 */
export function persistAdminSessionStatus(
  status: AdminSessionStatus,
  storage?: AdminSessionStorageLike | null,
): void {
  const target =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? (() => {
            try {
              return window.sessionStorage;
            } catch {
              return null;
            }
          })()
        : null;

  if (!target) {
    return;
  }

  try {
    target.setItem(ADMIN_SESSION_STORAGE_KEY, status);
  } catch {
    // Gracefully fall back to in-memory state if sessionStorage is unavailable.
  }
}

/**
 * Evaluates role-based route access for protected Admin and Super Admin routes.
 * Prevents Admin sessions from opening Super Admin routes and vice versa.
 */
export function evaluateAdminRouteAccess(
  sessionStatus: AdminSessionStatus,
  requiredRole: AdminPortalRole,
): AdminRouteGuardDecision {
  if (sessionStatus === 'logged_out') {
    return {
      decision: 'redirect_login',
      loginPath: getRoleLoginPath(requiredRole),
    };
  }

  if (sessionStatus === 'expired') {
    return {
      decision: 'session_expired',
      loginPath: getRoleLoginPath(requiredRole),
      requiredRole,
    };
  }

  if (sessionStatus !== requiredRole) {
    return {
      decision: 'access_denied',
      activeRole: sessionStatus,
      requiredRole,
      activePortalHome: getRoleDashboardPath(sessionStatus),
    };
  }

  return { decision: 'allow' };
}

/**
 * Safely validates an intended post-login redirect path for a given administrative role
 * so login cannot loop back to `/login` or jump across role boundaries.
 */
export function resolveSafeAdminRedirect(
  candidatePath: unknown,
  role: AdminPortalRole,
): string {
  const fallback = getRoleDashboardPath(role);
  if (typeof candidatePath !== 'string') {
    return fallback;
  }
  const trimmed = candidatePath.trim();
  const requiredPrefix = role === 'super_admin' ? '/super-admin/' : '/admin/';
  const loginPath = getRoleLoginPath(role);

  if (!trimmed.startsWith(requiredPrefix) || trimmed === loginPath) {
    return fallback;
  }
  return trimmed;
}
