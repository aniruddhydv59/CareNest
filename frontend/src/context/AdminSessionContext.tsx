import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  AUTH_CHANGE_EVENT,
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

    window.addEventListener(AUTH_CHANGE_EVENT, syncFromStorage);
    window.addEventListener('storage', syncFromStorage);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, syncFromStorage);
      window.removeEventListener('storage', syncFromStorage);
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
      loginAsAdminDemo: loginAsAdmin,
      loginAsSuperAdminDemo: loginAsSuperAdmin,
      logoutAdminSession,
      expireAdminSession,
    }),
    [
      sessionStatus,
      loginAsAdmin,
      loginAsSuperAdmin,
      logoutAdminSession,
      expireAdminSession,
    ],
  );

  return <AdminSessionContext.Provider value={value}>{children}</AdminSessionContext.Provider>;
}
