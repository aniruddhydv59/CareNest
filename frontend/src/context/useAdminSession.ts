import { createContext, useContext } from 'react';
import type { AdminSessionStatus } from './adminSessionUtils';

export interface AdminSessionContextValue {
  readonly sessionStatus: AdminSessionStatus;
  readonly loginAsAdminDemo: () => void;
  readonly loginAsSuperAdminDemo: () => void;
  readonly logoutAdminSession: () => void;
  readonly expireAdminSession: () => void;
}

export const AdminSessionContext = createContext<AdminSessionContextValue | null>(null);

/**
 * Reads and updates the isolated CareNest Admin / Super Admin frontend demo session status.
 * Completely separate from CitizenSessionContext; never stores PII or credentials.
 */
export function useAdminSession(): AdminSessionContextValue {
  const context = useContext(AdminSessionContext);
  if (!context) {
    throw new Error('useAdminSession must be used within AdminSessionProvider.');
  }
  return context;
}
