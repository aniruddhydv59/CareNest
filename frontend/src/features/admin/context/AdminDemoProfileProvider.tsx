import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { adminApi } from '@/services/api';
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
 * Isolated in-memory React state provider for the authenticated Admin's own profile.
 * Mounted inside `AdminLayout` and synced with backend `/admin/profile`.
 */
export function AdminDemoProfileProvider({ children }: AdminDemoProfileProviderProps) {
  const [profile, setProfile] = useState<DemoAdminOwnProfile>(DEFAULT_DEMO_ADMIN_PROFILE);

  useEffect(() => {
    let active = true;
    adminApi
      .getProfile()
      .then((res) => {
        if (active && res.success && res.data && res.data.id) {
          const d = res.data;
          setProfile((prev) => ({
            ...prev,
            id: d.id,
            adminCode: d.adminCode || d.id,
            email: d.email || prev.email,
            displayName: d.displayName || prev.displayName,
            assignedDistrict: d.assignedDistricts?.length
              ? d.assignedDistricts.join(', ')
              : prev.assignedDistrict,
            assignedSchemeIds: d.assignedSchemes || prev.assignedSchemeIds,
          }));
        }
      })
      .catch(() => {
        // Fallback gracefully
      });
    return () => {
      active = false;
    };
  }, []);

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
