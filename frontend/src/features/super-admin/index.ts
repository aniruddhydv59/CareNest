import { PLATFORM_DISCLOSURES } from '@/constants';
import type { FeatureModuleManifest } from '@/types';

export const superAdminFeatureManifest: FeatureModuleManifest = {
  id: 'super-admin',
  label: 'Super Admin Portal',
  routePrefix: '/super-admin',
  layoutScope: 'super_admin',
  approvedPages: [
    'Separate Super Admin Login',
    'Super Admin Dashboard',
    'Admin Management',
    'Add Admin',
    'Admin Assignment',
    'Scheme Management',
    'Add / Edit Scheme',
    'Scheme Verification and Approval',
    'Hospital Management',
    'Hospital Verification',
    'Application Oversight',
    'Member Verification Oversight',
    'Payment Overview',
    'Audit Logs',
    'Platform Settings',
    'Profile and Security Settings',
  ],
  complianceNotes: [
    'Completely separated from Admin and Citizen route groups and layouts.',
    PLATFORM_DISCLOSURES.ownerApprovedSchemesOnly,
    PLATFORM_DISCLOSURES.verifiedHospitalsOnly,
    'Payment Overview reflects simulated ₹50 member verification fee records clearly labelled as non-premium.',
  ],
  plannedPhase: 'Phase 6 — Super Admin Portal',
};

export { SuperAdminDashboardPage } from './pages/SuperAdminDashboardPage';
export type { SuperAdminDashboardPageProps } from './pages/SuperAdminDashboardPage';
export { SuperAdminDirectoryPage } from './pages/SuperAdminDirectoryPage';
export type { SuperAdminDirectoryPageProps } from './pages/SuperAdminDirectoryPage';
export { SuperAdminAdminDetailsPage } from './pages/SuperAdminAdminDetailsPage';
export type { SuperAdminAdminDetailsPageProps } from './pages/SuperAdminAdminDetailsPage';
export { SuperAdminAssignmentsPage } from './pages/SuperAdminAssignmentsPage';
export type { SuperAdminAssignmentsPageProps } from './pages/SuperAdminAssignmentsPage';
export { SuperAdminAuditLogsPage } from './pages/SuperAdminAuditLogsPage';
export { SuperAdminSettingsPage } from './pages/SuperAdminSettingsPage';
export { SuperAdminProfilePage } from './pages/SuperAdminProfilePage';
export { SUPER_ADMIN_GOVERNANCE_COPY } from './data/superAdminGovernanceCopy';
export {
  containsForbiddenSensitiveData,
  createSessionAuditEvent,
  DEFAULT_AUDIT_LOG_PAGE_SIZE,
  DEFAULT_AUDIT_LOG_QUERY,
  DEFAULT_DEMO_PLATFORM_SETTINGS,
  DEFAULT_DEMO_SUPER_ADMIN_PROFILE,
  queryDemoAuditLogs,
  SEEDED_DEMO_AUDIT_EVENTS,
  validateAuditDateRange,
  validatePlatformSettings,
  validateSafeProfileEdit,
} from './data/superAdminGovernanceUtils';
export type {
  AuditDateRangeValidation,
  AuditLogQuery,
  AuditLogQueryResult,
  AuditLogSortDirection,
  DemoAuditActorRole,
  DemoAuditEventCategory,
  DemoAuditEventOrigin,
  DemoAuditEventStatus,
  DemoAuditLogEvent,
  DemoPlatformSettings,
  DemoPlatformSettingsInput,
  DemoSuperAdminProfile,
  PlatformSettingsFieldError,
  PlatformSettingsValidationResult,
  SafeProfileEditInput,
  SafeProfileValidationError,
  SafeProfileValidationResult,
} from './data/superAdminGovernanceModel';
export { AdminAssignmentManager } from './components/AdminAssignmentManager';
export type { AdminAssignmentManagerProps } from './components/AdminAssignmentManager';
export { SuperAdminDemoStoreProvider } from './context/SuperAdminDemoStoreProvider';
export { useSuperAdminDemoStore } from './context/superAdminDemoStoreContext';
export { MOCK_SUPER_ADMIN_DIRECTORY } from './data/mockSuperAdminDirectory';
export { SUPER_ADMIN_COPY } from './data/superAdminCopy';
export { SUPER_ADMIN_ASSIGNMENT_COPY } from './data/superAdminAssignmentCopy';
export {
  addDistrictToAdmin,
  addSchemeToAdmin,
  buildCombinationKey,
  computePlatformAssignmentOverview,
  DEFAULT_ASSIGNMENT_OVERVIEW_FILTER,
  detectPotentialAssignmentConflicts,
  filterResponsibilityMatrix,
  findApprovedDistrictByCode,
  findApprovedDistrictByNames,
  getAllApprovedDistricts,
  getApprovedAssignableSchemes,
  getApprovedStatesAndDistricts,
  removeDistrictFromAdmin,
  removeSchemeFromAdmin,
  resolveAllEffectiveAdminAssignments,
  resolveSingleAdminAssignment,
} from './data/superAdminAssignmentUtils';
export type {
  AdminAssignmentOverride,
  ApprovedAssignableScheme,
  ApprovedDistrictEntry,
  AssignmentConflictDetail,
  AssignmentMutationResult,
  AssignmentOverviewFilterQuery,
  AssignmentValidationErrorCode,
  ConflictingAdminRef,
  DistrictDistributionItem,
  DistrictSchemeCombination,
  EffectiveAdminAssignment,
  PlatformAssignmentOverviewData,
  ResponsibilityMatrixEntry,
  SchemeDistributionItem,
} from './data/superAdminAssignmentModel';
export {
  applyAdminStatusOverrides,
  computeSuperAdminDashboardData,
  DEFAULT_ADMIN_DIRECTORY_PAGE_SIZE,
  DEFAULT_ADMIN_DIRECTORY_QUERY,
  queryAdminDirectory,
  resolveAdminById,
  toggleDemoAdminStatus,
} from './data/superAdminUtils';
export type {
  DemoAdminAccountStatus,
  DemoAdminDirectoryRecord,
} from './data/superAdminModel';
