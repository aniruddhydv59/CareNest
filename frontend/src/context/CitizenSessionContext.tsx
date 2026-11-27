import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { CitizenSessionContext, type CitizenSessionStatus } from './useCitizenSession';

const CITIZEN_SESSION_STORAGE_KEY = 'carenest_demo_session_status';
const PREFERRED_HOSPITALS_STORAGE_KEY = 'carenest_demo_preferred_hospitals';

function isCitizenSessionStatus(value: string | null): value is CitizenSessionStatus {
  return value === 'active' || value === 'logged_out' || value === 'expired';
}

function readInitialSessionStatus(): CitizenSessionStatus {
  if (typeof window === 'undefined') {
    return 'active';
  }
  try {
    const raw = window.sessionStorage.getItem(CITIZEN_SESSION_STORAGE_KEY);
    if (raw === null) {
      return 'active';
    }
    if (isCitizenSessionStatus(raw)) {
      return raw;
    }
    // Fail closed on corrupted/unrecognized session markers rather than silently activating.
    return 'logged_out';
  } catch {
    return 'active';
  }
}

function persistSessionStatus(status: CitizenSessionStatus): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.sessionStorage.setItem(CITIZEN_SESSION_STORAGE_KEY, status);
  } catch {
    // Gracefully fall back to in-memory state if sessionStorage is unavailable.
  }
}

export interface CitizenSessionProviderProps {
  readonly children: ReactNode;
}

/**
 * Manages frontend demo citizen session status ('active' | 'logged_out' | 'expired').
 * Persists only the minimal non-sensitive status marker in tab-scoped sessionStorage so
 * explicit logout and simulated expiry survive browser refreshes without storing any PII.
 */
export function CitizenSessionProvider({ children }: CitizenSessionProviderProps) {
  const [sessionStatus, setSessionStatus] = useState<CitizenSessionStatus>(() =>
    readInitialSessionStatus(),
  );

  const activateDemoSession = useCallback(() => {
    persistSessionStatus('active');
    setSessionStatus('active');
  }, []);

  const markSessionLoggedOut = useCallback(() => {
    persistSessionStatus('logged_out');
    try {
      window.sessionStorage.removeItem(PREFERRED_HOSPITALS_STORAGE_KEY);
    } catch {
      // Ignore unavailable storage during logout cleanup.
    }
    setSessionStatus('logged_out');
  }, []);

  const markSessionExpired = useCallback(() => {
    persistSessionStatus('expired');
    try {
      window.sessionStorage.removeItem(PREFERRED_HOSPITALS_STORAGE_KEY);
    } catch {
      // Ignore unavailable storage during expiry cleanup.
    }
    setSessionStatus('expired');
  }, []);

  const value = useMemo(
    () => ({
      sessionStatus,
      activateDemoSession,
      markSessionLoggedOut,
      markSessionExpired,
    }),
    [sessionStatus, activateDemoSession, markSessionLoggedOut, markSessionExpired],
  );

  return (
    <CitizenSessionContext.Provider value={value}>
      {children}
    </CitizenSessionContext.Provider>
  );
}
