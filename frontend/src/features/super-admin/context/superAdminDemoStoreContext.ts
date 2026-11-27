import { createContext, useContext } from 'react';
import type {
  AdminAssignmentOverride,
  AssignmentMutationResult,
} from '../data/superAdminAssignmentModel';
import type {
  AddDistrictParams,
  AddSchemeParams,
  RemoveDistrictParams,
  RemoveSchemeParams,
} from '../data/superAdminAssignmentUtils';
import type {
  DemoAuditLogEvent,
  DemoPlatformSettings,
  DemoPlatformSettingsInput,
  DemoSuperAdminProfile,
  PlatformSettingsValidationResult,
  SafeProfileEditInput,
  SafeProfileValidationResult,
} from '../data/superAdminGovernanceModel';
import {
  DEFAULT_DEMO_PLATFORM_SETTINGS,
  DEFAULT_DEMO_SUPER_ADMIN_PROFILE,
  SEEDED_DEMO_AUDIT_EVENTS,
} from '../data/superAdminGovernanceUtils';
import type { DemoAdminAccountStatus } from '../data/superAdminModel';

export interface SuperAdminDemoStoreValue {
  readonly statusOverrides: Readonly<Record<string, DemoAdminAccountStatus>>;
  readonly setAdminDemoStatus: (adminId: string, nextStatus: DemoAdminAccountStatus) => boolean;
  readonly assignmentOverrides: Readonly<Record<string, AdminAssignmentOverride>>;
  readonly addAdminDistrict: (params: AddDistrictParams) => AssignmentMutationResult;
  readonly removeAdminDistrict: (params: RemoveDistrictParams) => AssignmentMutationResult;
  readonly addAdminScheme: (params: AddSchemeParams) => AssignmentMutationResult;
  readonly removeAdminScheme: (params: RemoveSchemeParams) => AssignmentMutationResult;
  readonly auditEvents: readonly DemoAuditLogEvent[];
  readonly platformSettings: DemoPlatformSettings;
  readonly updatePlatformSettings: (
    input: DemoPlatformSettingsInput,
  ) => PlatformSettingsValidationResult;
  readonly resetPlatformSettings: () => void;
  readonly superAdminProfile: DemoSuperAdminProfile;
  readonly updateSuperAdminProfile: (input: SafeProfileEditInput) => SafeProfileValidationResult;
  readonly resetSuperAdminProfile: () => void;
}

export const SuperAdminDemoStoreContext = createContext<SuperAdminDemoStoreValue | null>(null);

export function useSuperAdminDemoStore(): SuperAdminDemoStoreValue {
  const ctx = useContext(SuperAdminDemoStoreContext);
  if (!ctx) {
    return {
      statusOverrides: {},
      setAdminDemoStatus: () => false,
      assignmentOverrides: {},
      addAdminDistrict: () => ({ ok: false, error: 'admin_not_found' }),
      removeAdminDistrict: () => ({ ok: false, error: 'admin_not_found' }),
      addAdminScheme: () => ({ ok: false, error: 'admin_not_found' }),
      removeAdminScheme: () => ({ ok: false, error: 'admin_not_found' }),
      auditEvents: SEEDED_DEMO_AUDIT_EVENTS,
      platformSettings: DEFAULT_DEMO_PLATFORM_SETTINGS,
      updatePlatformSettings: () => ({ valid: false, errors: ['display_name_invalid'] }),
      resetPlatformSettings: () => undefined,
      superAdminProfile: DEFAULT_DEMO_SUPER_ADMIN_PROFILE,
      updateSuperAdminProfile: () => ({ valid: false, errors: ['display_name_invalid'] }),
      resetSuperAdminProfile: () => undefined,
    };
  }
  return ctx;
}
