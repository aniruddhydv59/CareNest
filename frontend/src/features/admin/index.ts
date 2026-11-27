import { PLATFORM_DISCLOSURES } from '@/constants';
import type { FeatureModuleManifest } from '@/types';

export const adminFeatureManifest: FeatureModuleManifest = {
  id: 'admin',
  label: 'Admin Portal',
  routePrefix: '/admin',
  layoutScope: 'admin',
  approvedPages: [
    'Separate Admin Login',
    'Admin Dashboard',
    'Assigned Applications',
    'Application Details',
    'Member Verification Queue',
    'Member Verification Details',
    'Document Review',
    'Request Additional Documents',
    'Approve / Reject / Correction UI',
    'Application History',
    'Support Ticket Management',
    'Admin Profile and Settings',
  ],
  complianceNotes: [
    'Completely separated from Citizen and Super Admin route groups and layouts.',
    'Admin assignment scope supports District + Scheme filtering and access boundaries.',
    PLATFORM_DISCLOSURES.noOutcomeGuarantee,
  ],
  plannedPhase: 'Phase 5 — Admin Portal',
};

export { AdminDashboardPage } from './pages/AdminDashboardPage';
export type { AdminDashboardPageProps } from './pages/AdminDashboardPage';
export { AdminApplicationsPage } from './pages/AdminApplicationsPage';
export type { AdminApplicationsPageProps } from './pages/AdminApplicationsPage';
export { AdminApplicationDetailsPage } from './pages/AdminApplicationDetailsPage';
export type { AdminApplicationDetailsPageProps } from './pages/AdminApplicationDetailsPage';
export { AdminProfilePage } from './pages/AdminProfilePage';
export { AdminDemoProfileProvider } from './context/AdminDemoProfileProvider';
export { useAdminDemoProfile } from './context/adminDemoProfileContext';
export { ADMIN_PROFILE_COPY } from './data/adminProfileCopy';
export {
  applyAdminProfileEdit,
  DEFAULT_DEMO_ADMIN_PROFILE,
  validateAdminProfileEdit,
} from './data/adminProfileUtils';
export type {
  AdminProfileEditInput,
  AdminProfileValidationError,
  AdminProfileValidationResult,
  DemoAdminOwnProfile,
} from './data/adminProfileUtils';
export {
  createInternalDemoNote,
  DEFAULT_ADMIN_APPLICATIONS_PAGE_SIZE,
  DEFAULT_ADMIN_APPLICATIONS_QUERY,
  getAssignedSchemeOptions,
  MAX_INTERNAL_NOTE_LENGTH,
  queryScopedAdminApplications,
  resolveScopedAdminApplicationById,
  validateDateRange,
  validateInternalDemoNote,
} from './data/adminApplicationsUtils';
export type {
  AdminApplicationDetailResolution,
  AdminApplicationSortField,
  AdminApplicationsQuery,
  AdminApplicationsQueryResult,
  AdminApplicationStatusFilter,
  AdminAssignedSchemeOption,
  AdminDateRangeValidation,
  AdminSortDirection,
  InternalNoteValidationResult,
} from './data/adminApplicationsUtils';
export { ADMIN_APPLICATIONS_COPY } from './data/adminApplicationsCopy';
export { AdminDocumentReviewSection } from './components/AdminDocumentReviewSection';
export type { AdminDocumentReviewSectionProps } from './components/AdminDocumentReviewSection';
export { AdminStatusWorkflowSection } from './components/AdminStatusWorkflowSection';
export type { AdminStatusWorkflowSectionProps } from './components/AdminStatusWorkflowSection';
export {
  ALLOWED_STATUS_TRANSITIONS,
  applyApplicationStatusTransition,
  applyDocumentReviewAction,
  createAdditionalDocumentRequest,
  EMPTY_WORKFLOW_OVERLAY,
  getAllowedStatusTransitions,
  isStatusTransitionAllowed,
  MAX_DOC_NAME_LENGTH,
  MAX_WORKFLOW_REASON_LENGTH,
  MIN_DOC_NAME_LENGTH,
  MIN_WORKFLOW_REASON_LENGTH,
  validateAdditionalDocumentRequest,
  validateWorkflowReason,
} from './data/adminWorkflowUtils';
export type {
  AdditionalDocRequestActionResult,
  AdditionalDocRequestValidationResult,
  AdminAdditionalDocumentRequest,
  AdminApplicationWorkflowOverlay,
  AdminDocumentReviewDecision,
  AdminDocumentReviewHistoryEntry,
  AdminDocumentReviewStatus,
  AdminStatusHistoryEntry,
  DocumentReviewActionResult,
  ReasonValidationResult,
  StatusTransitionActionResult,
} from './data/adminWorkflowUtils';
export { ADMIN_WORKFLOW_COPY } from './data/adminWorkflowCopy';
export {
  computeAdminDashboardData,
  filterScopedAdminApplications,
  isValidAdminScope,
} from './data/adminDashboardMetrics';
export type {
  AdminDashboardComputedData,
  AdminDashboardOverviewCounts,
  AdminDashboardStatusBreakdownItem,
  AdminDashboardStatusBucketKey,
  AdminDashboardWorkloadSummary,
} from './data/adminDashboardMetrics';
export type {
  AdminActivityEventType,
  AdminApplicationStatus,
  AdminAssignmentScope,
  AdminDemoActivityEvent,
  AdminDemoApplication,
} from './data/adminDashboardModel';
export {
  DEMO_ADMIN_ASSIGNMENT_SCOPE,
  MOCK_ADMIN_ACTIVITY_EVENTS,
  MOCK_ADMIN_APPLICATIONS,
} from './data/mockAdminApplications';
export { ADMIN_DASHBOARD_COPY } from './data/adminDashboardCopy';
