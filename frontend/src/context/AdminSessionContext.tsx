import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  AUTH_CHANGE_EVENT,
  TOKEN_KEYS,
  clearStoredTokens,
  getStoredAccessToken,
  getStoredUser,
} from '@/services/api';
import {
  persistAdminSessionStatus,
  readInitialAdminSessionStatus,
  type AdminSessionStatus,
} from './adminSessionUtils';
import { AdminSessionContext } from './useAdminSession';

export interface AdminSessionProviderProps {
  readonly children: ReactNode;
}

function readActiveStaffStatus(): AdminSessionStatus | null {
  const token = getStoredAccessToken();
  const user = getStoredUser<{ role?: string }>();

  if (token && user?.role === 'admin') {
    return 'admin';
  }
  if (token && user?.role === 'super_admin') {
    return 'super_admin';
  }
  return null;
}

function readInitialStatus(): AdminSessionStatus {
  const active = readActiveStaffStatus();
  if (active) {
    return active;
  }

  const fallback = readInitialAdminSessionStatus();
  return fallback === 'expired' ? 'expired' : 'logged_out';
}

/**
 * Isolated Admin / Super Admin session provider.
 * Derives the active portal from the real JWT session stored by the API client and keeps
 * only the non-sensitive session marker in tab-scoped sessionStorage.
 */
export function AdminSessionProvider({ children }: AdminSessionProviderProps) {
  const [sessionStatus, setSessionStatus] = useState<AdminSessionStatus>(() =>
    readInitialStatus(),
  );

  useEffect(() => {
    const syncFromStorage = () => {
      const next = readActiveStaffStatus() ?? 'logged_out';
      persistAdminSessionStatus(next);
      setSessionStatus(next);
    };

    const handleStorage = (event: StorageEvent) => {
      if (
        event.key !== null &&
        event.key !== TOKEN_KEYS.ACCESS &&
        event.key !== TOKEN_KEYS.REFRESH &&
        event.key !== TOKEN_KEYS.USER
      ) {
        return;
      }
      syncFromStorage();
    };

    window.addEventListener(AUTH_CHANGE_EVENT, syncFromStorage);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, syncFromStorage);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const loginAsAdmin = useCallback(() => {
    persistAdminSessionStatus('admin');
    setSessionStatus('admin');
  }, []);

  const loginAsSuperAdmin = useCallback(() => {
    persistAdminSessionStatus('super_admin');
    setSessionStatus('super_admin');
  }, []);

  // Demo login functions - only update session status marker, do NOT call backend
  // Used for development/demo purposes only
  const loginAsAdminDemo = useCallback(() => {
    persistAdminSessionStatus('admin');
    setSessionStatus('admin');
  }, []);

  const loginAsSuperAdminDemo = useCallback(() => {
    persistAdminSessionStatus('super_admin');
    setSessionStatus('super_admin');
  }, []);

  const logoutAdminSession = useCallback(() => {
    clearStoredTokens();
    persistAdminSessionStatus('logged_out');
    setSessionStatus('logged_out');
  }, []);

  const expireAdminSession = useCallback(() => {
    clearStoredTokens();
    persistAdminSessionStatus('expired');
    setSessionStatus('expired');
  }, []);

  const value = useMemo(
    () => ({
      sessionStatus,
      loginAsAdmin,
      loginAsSuperAdmin,
      loginAsAdminDemo,
      loginAsSuperAdminDemo,
      logoutAdminSession,
      expireAdminSession,
    }),
    [
      sessionStatus,
      loginAsAdmin,
      loginAsSuperAdmin,
      loginAsAdminDemo,
      loginAsSuperAdminDemo,
      logoutAdminSession,
      expireAdminSession,
    ],
  );

  return <AdminSessionContext.Provider value={value}>{children}</AdminSessionContext.Provider>;
}
