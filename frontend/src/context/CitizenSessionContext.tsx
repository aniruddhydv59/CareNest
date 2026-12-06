import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  AUTH_CHANGE_EVENT,
  TOKEN_KEYS,
  clearStoredTokens,
  getStoredAccessToken,
  getStoredUser,
} from '@/services/api';
import { CitizenSessionContext, type CitizenSessionStatus } from './useCitizenSession';

const CITIZEN_SESSION_STORAGE_KEY = 'carenest_citizen_session_status';

function isCitizenSessionStatus(value: string | null): value is CitizenSessionStatus {
  return value === 'active' || value === 'logged_out' || value === 'expired';
}

function readStoredExpiryMarker(): CitizenSessionStatus | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = window.sessionStorage.getItem(CITIZEN_SESSION_STORAGE_KEY);
    return isCitizenSessionStatus(raw) ? raw : null;
  } catch {
    return null;
  }
}

function isCitizenTokenActive(): boolean {
  const token = getStoredAccessToken();
  const user = getStoredUser<{ role?: string; mobileNumber?: string }>();

  // Only a real citizen session bound to an OTP-verified mobile number counts as logged in.
  // Never treat a leftover/random token or a numberless citizen record as an active session.
  const hasVerifiedMobile = typeof user?.mobileNumber === 'string' && user.mobileNumber.trim().length > 0;
  return Boolean(token && user?.role === 'citizen' && hasVerifiedMobile);
}

function readInitialSessionStatus(): CitizenSessionStatus {
  if (isCitizenTokenActive()) {
    return 'active';
  }

  const stored = readStoredExpiryMarker();
  return stored === 'expired' ? 'expired' : 'logged_out';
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
 * Manages the authenticated citizen session status ('active' | 'logged_out' | 'expired').
 * The status is derived from the real JWT session stored by the API client; sessionStorage
 * only carries the non-sensitive expiry marker so the session-expired screen survives reloads.
 */
export function CitizenSessionProvider({ children }: CitizenSessionProviderProps) {
  const [sessionStatus, setSessionStatus] = useState<CitizenSessionStatus>(() =>
    readInitialSessionStatus(),
  );

  useEffect(() => {
    const syncFromStorage = () => {
      const next: CitizenSessionStatus = isCitizenTokenActive() ? 'active' : 'logged_out';
      persistSessionStatus(next);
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

  const activateSession = useCallback(() => {
    persistSessionStatus('active');
    setSessionStatus('active');
  }, []);

  const markSessionLoggedOut = useCallback(() => {
    clearStoredTokens();
    persistSessionStatus('logged_out');
    setSessionStatus('logged_out');
  }, []);

  const markSessionExpired = useCallback(() => {
    clearStoredTokens();
    persistSessionStatus('expired');
    setSessionStatus('expired');
  }, []);

  const value = useMemo(
    () => ({
      sessionStatus,
      activateSession,
      markSessionLoggedOut,
      markSessionExpired,
    }),
    [sessionStatus, activateSession, markSessionLoggedOut, markSessionExpired],
  );

  return (
    <CitizenSessionContext.Provider value={value}>
      {children}
    </CitizenSessionContext.Provider>
  );
}
