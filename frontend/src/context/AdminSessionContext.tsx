import { useCallback, useMemo, useState, type ReactNode } from 'react';
import {
  persistAdminSessionStatus,
  readInitialAdminSessionStatus,
  type AdminSessionStatus,
} from './adminSessionUtils';
import { AdminSessionContext } from './useAdminSession';

export interface AdminSessionProviderProps {
  readonly children: ReactNode;
}

/**
 * Isolated Admin / Super Admin demo session provider (Phase 5.1).
 * Completely separate from CitizenSessionProvider. Persists only the minimal non-sensitive
 * status marker ('admin' | 'super_admin' | 'logged_out' | 'expired') in tab-scoped sessionStorage.
 * Frontend demonstration only — not production security enforcement.
 */
export function AdminSessionProvider({ children }: AdminSessionProviderProps) {
  const [sessionStatus, setSessionStatus] = useState<AdminSessionStatus>(() =>
    readInitialAdminSessionStatus(),
  );

  const loginAsAdminDemo = useCallback(() => {
    persistAdminSessionStatus('admin');
    setSessionStatus('admin');
  }, []);

  const loginAsSuperAdminDemo = useCallback(() => {
    persistAdminSessionStatus('super_admin');
    setSessionStatus('super_admin');
  }, []);

  const logoutAdminSession = useCallback(() => {
    persistAdminSessionStatus('logged_out');
    setSessionStatus('logged_out');
  }, []);

  const expireAdminSession = useCallback(() => {
    persistAdminSessionStatus('expired');
    setSessionStatus('expired');
  }, []);

  const value = useMemo(
    () => ({
      sessionStatus,
      loginAsAdminDemo,
      loginAsSuperAdminDemo,
      logoutAdminSession,
      expireAdminSession,
    }),
    [
      sessionStatus,
      loginAsAdminDemo,
      loginAsSuperAdminDemo,
      logoutAdminSession,
      expireAdminSession,
    ],
  );

  return <AdminSessionContext.Provider value={value}>{children}</AdminSessionContext.Provider>;
}
