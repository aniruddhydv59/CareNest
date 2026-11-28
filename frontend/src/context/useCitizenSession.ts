import { createContext, useContext } from 'react';

export type CitizenSessionStatus = 'active' | 'logged_out' | 'expired';

export interface CitizenSessionContextValue {
  readonly sessionStatus: CitizenSessionStatus;
  readonly activateSession: () => void;
  readonly activateDemoSession: () => void;
  readonly markSessionLoggedOut: () => void;
  readonly markSessionExpired: () => void;
}

export const CitizenSessionContext = createContext<CitizenSessionContextValue | null>(null);

/**
 * Reads and updates the authenticated CareNest citizen session status.
 * Persists only the minimal expiry marker in tab-scoped sessionStorage; never stores PII,
 * tokens, documents, or payments in sessionStorage or localStorage.
 */
export function useCitizenSession(): CitizenSessionContextValue {
  const context = useContext(CitizenSessionContext);
  if (!context) {
    throw new Error('useCitizenSession must be used within CitizenSessionProvider.');
  }
  return context;
}
