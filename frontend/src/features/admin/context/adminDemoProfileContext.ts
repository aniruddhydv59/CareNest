import { createContext, useContext } from 'react';
import {
  DEFAULT_DEMO_ADMIN_PROFILE,
  type AdminProfileEditInput,
  type AdminProfileValidationError,
  type DemoAdminOwnProfile,
} from '../data/adminProfileUtils';

export interface AdminDemoProfileContextValue {
  readonly profile: DemoAdminOwnProfile;
  readonly updateProfile: (
    input: AdminProfileEditInput,
  ) =>
    | { readonly ok: true; readonly updatedProfile: DemoAdminOwnProfile }
    | { readonly ok: false; readonly errors: readonly AdminProfileValidationError[] };
  readonly resetProfile: () => void;
}

export const AdminDemoProfileContext = createContext<AdminDemoProfileContextValue | null>(null);

export function useAdminDemoProfile(): AdminDemoProfileContextValue {
  const ctx = useContext(AdminDemoProfileContext);
  if (!ctx) {
    return {
      profile: DEFAULT_DEMO_ADMIN_PROFILE,
      updateProfile: () => ({ ok: false, errors: ['display_name_invalid'] }),
      resetProfile: () => undefined,
    };
  }
  return ctx;
}
