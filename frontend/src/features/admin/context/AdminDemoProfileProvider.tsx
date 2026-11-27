import { useCallback, useMemo, useState, type ReactNode } from 'react';
import {
  applyAdminProfileEdit,
  DEFAULT_DEMO_ADMIN_PROFILE,
  type AdminProfileEditInput,
  type AdminProfileValidationError,
  type DemoAdminOwnProfile,
} from '../data/adminProfileUtils';
import { AdminDemoProfileContext } from './adminDemoProfileContext';

export interface AdminDemoProfileProviderProps {
  readonly children: ReactNode;
}

/**
 * Isolated in-memory React state provider for the authenticated Admin's own demo profile.
 * Mounted inside `AdminLayout` so edits reset automatically on Admin logout or session expiry.
 * Zero browser storage persistence; never accesses Super Admin directory data.
 */
export function AdminDemoProfileProvider({ children }: AdminDemoProfileProviderProps) {
  const [profile, setProfile] = useState<DemoAdminOwnProfile>(DEFAULT_DEMO_ADMIN_PROFILE);

  const updateProfile = useCallback(
    (
      input: AdminProfileEditInput,
    ):
      | { readonly ok: true; readonly updatedProfile: DemoAdminOwnProfile }
      | { readonly ok: false; readonly errors: readonly AdminProfileValidationError[] } => {
      const res = applyAdminProfileEdit(profile, input);
      if (res.ok) {
        setProfile(res.updatedProfile);
      }
      return res;
    },
    [profile],
  );

  const resetProfile = useCallback(() => {
    setProfile(DEFAULT_DEMO_ADMIN_PROFILE);
  }, []);

  const value = useMemo(
    () => ({
      profile,
      updateProfile,
      resetProfile,
    }),
    [profile, updateProfile, resetProfile],
  );

  return (
    <AdminDemoProfileContext.Provider value={value}>{children}</AdminDemoProfileContext.Provider>
  );
}
