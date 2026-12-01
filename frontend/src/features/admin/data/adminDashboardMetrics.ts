import type {
  AdminAssignmentScope,
  AdminDemoActivityEvent,
  AdminDemoApplication,
} from './adminDashboardModel';

export type AdminDashboardStatusBucketKey =
  | 'pending'
  | 'under_review'
  | 'additional_documents_required'
  | 'approved'
  | 'rejected';

export interface AdminDashboardOverviewCounts {
  readonly totalAssigned: number;
  readonly pending: number;
  readonly underReview: number;
  readonly additionalDocumentsRequired: number;
  readonly approved: number;
  readonly rejected: number;
}

export interface AdminDashboardStatusBreakdownItem {
  readonly key: AdminDashboardStatusBucketKey;
  readonly count: number;
  readonly percentage: number;
}

export interface AdminDashboardWorkloadSummary {
  readonly assigned: number;
  readonly awaitingReview: number;
  readonly requiringFollowUp: number;
  readonly completedDecisions: number;
}

export interface AdminDashboardComputedData {
  readonly isScopeValid: boolean;
  readonly scopedApplications: readonly AdminDemoApplication[];
  readonly overview: AdminDashboardOverviewCounts;
  readonly statusBreakdown: readonly AdminDashboardStatusBreakdownItem[];
  readonly additionalDocumentsList: readonly AdminDemoApplication[];
  readonly workload: AdminDashboardWorkloadSummary;
  readonly recentActivity: readonly AdminDemoActivityEvent[];
}

/**
 * Validates that an Admin assignment scope contains a non-empty District and at least one Scheme ID.
 */
export function isValidAdminScope(scope: AdminAssignmentScope | null | undefined): boolean {
  if (!scope) {
    return false;
  }
  const hasDistrict = typeof scope.assignedDistrict === 'string' && scope.assignedDistrict.trim().length > 0;
  const hasSchemes =
    Array.isArray(scope.assignedSchemeIds) &&
    scope.assignedSchemeIds.some((id) => typeof id === 'string' && id.trim().length > 0);
  return hasDistrict && hasSchemes;
}

/**
 * Filters demo applications strictly to the Admin's assigned District + Scheme scope.
 * Never returns records from another District or an unassigned Scheme.
 */
export function filterScopedAdminApplications(
  applications: readonly AdminDemoApplication[],
  scope: AdminAssignmentScope | null | undefined,
): readonly AdminDemoApplication[] {
  if (!isValidAdminScope(scope) || !scope) {
    return [];
  }
  const rawDistrict = scope.assignedDistrict.trim().toLowerCase();
  const isWildcardDistrict = rawDistrict === '*';
  const allowedDistricts = new Set(
    rawDistrict
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean),
  );
  const allowedSchemes = new Set(
    scope.assignedSchemeIds.map((id) => id.trim().toLowerCase()).filter(Boolean),
  );
  const isWildcardScheme = allowedSchemes.has('*');

  return applications.filter(
    (app) =>
      (isWildcardDistrict || allowedDistricts.has(app.district.trim().toLowerCase())) &&
      (isWildcardScheme || allowedSchemes.has(app.schemeId.trim().toLowerCase())),
  );
}

/**
 * Derives all Phase 5.2 Admin Dashboard metrics, status breakdown, additional-document list,
 * workload indicators, and recent activity chronologically from the single scoped dataset.
 * Guarantees 100% arithmetic reconciliation across overview, status breakdown, and workload.
 */
export function computeAdminDashboardData(
  applications: readonly AdminDemoApplication[],
  activityEvents: readonly AdminDemoActivityEvent[],
  scope: AdminAssignmentScope | null | undefined,
  maxRecentActivity = 6,
): AdminDashboardComputedData {
  const scopeValid = isValidAdminScope(scope);
  const scopedApplications = filterScopedAdminApplications(applications, scope);

  let pending = 0;
  let underReview = 0;
  let additionalDocumentsRequired = 0;
  let approved = 0;
  let rejected = 0;

  for (const app of scopedApplications) {
    switch (app.status) {
      case 'submitted':
      case 'documents_resubmitted':
        pending += 1;
        break;
      case 'under_review':
        underReview += 1;
        break;
      case 'additional_documents_required':
        additionalDocumentsRequired += 1;
        break;
      case 'approved':
        approved += 1;
        break;
      case 'rejected':
        rejected += 1;
        break;
    }
  }

  const totalAssigned = scopedApplications.length;
  const toPercent = (count: number) =>
    totalAssigned > 0 ? Math.round((count / totalAssigned) * 100) : 0;

  const overview: AdminDashboardOverviewCounts = {
    totalAssigned,
    pending,
    underReview,
    additionalDocumentsRequired,
    approved,
    rejected,
  };

  const statusBreakdown: readonly AdminDashboardStatusBreakdownItem[] = [
    { key: 'pending', count: pending, percentage: toPercent(pending) },
    { key: 'under_review', count: underReview, percentage: toPercent(underReview) },
    {
      key: 'additional_documents_required',
      count: additionalDocumentsRequired,
      percentage: toPercent(additionalDocumentsRequired),
    },
    { key: 'approved', count: approved, percentage: toPercent(approved) },
    { key: 'rejected', count: rejected, percentage: toPercent(rejected) },
  ];

  const additionalDocumentsList = scopedApplications
    .filter((app) => app.status === 'additional_documents_required')
    .slice()
    .sort((a, b) => Date.parse(b.lastUpdatedAt) - Date.parse(a.lastUpdatedAt));

  const workload: AdminDashboardWorkloadSummary = {
    assigned: totalAssigned,
    awaitingReview: pending + underReview,
    requiringFollowUp: additionalDocumentsRequired,
    completedDecisions: approved + rejected,
  };

  const scopedAppIds = new Set(scopedApplications.map((app) => app.id));
  const recentActivity = activityEvents
    .filter((event) => scopedAppIds.has(event.applicationId))
    .slice()
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
    .slice(0, maxRecentActivity);

  return {
    isScopeValid: scopeValid,
    scopedApplications,
    overview,
    statusBreakdown,
    additionalDocumentsList,
    workload,
    recentActivity,
  };
}
