import type {
  AdminDemoActivityEvent,
  AdminDemoApplication,
} from '../../admin/data/adminDashboardModel';
import type {
  DemoAdminAccountStatus,
  DemoAdminDirectoryRecord,
} from './superAdminModel';

export type AdminDirectorySortField = 'displayName' | 'createdAt' | 'status';
export type AdminDirectorySortDirection = 'asc' | 'desc';
export type AdminDirectoryStatusFilter = 'all' | DemoAdminAccountStatus;

export interface AdminDirectoryQuery {
  readonly search: string;
  readonly status: AdminDirectoryStatusFilter;
  readonly sortBy: AdminDirectorySortField;
  readonly sortDir: AdminDirectorySortDirection;
  readonly page: number;
  readonly pageSize: number;
}

export interface AdminDirectoryQueryResult {
  readonly totalAdminsCount: number;
  readonly totalFilteredCount: number;
  readonly totalPages: number;
  readonly currentPage: number;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly items: readonly DemoAdminDirectoryRecord[];
}

export type SuperAdminAppMetricBucketKey =
  | 'awaiting_review'
  | 'additional_documents_required'
  | 'approved'
  | 'rejected';

export interface SuperAdminAppStatusBreakdownItem {
  readonly key: SuperAdminAppMetricBucketKey;
  readonly count: number;
  readonly percentage: number;
}

export interface SuperAdminDashboardComputedData {
  readonly totalAdmins: number;
  readonly activeAdmins: number;
  readonly inactiveAdmins: number;
  readonly totalApplications: number;
  readonly awaitingReviewApplications: number;
  readonly additionalDocumentsApplications: number;
  readonly approvedDemoApplications: number;
  readonly rejectedDemoApplications: number;
  readonly applicationBreakdown: readonly SuperAdminAppStatusBreakdownItem[];
  readonly recentPlatformActivity: readonly AdminDemoActivityEvent[];
}

export type AdminDetailResolution =
  | { readonly found: true; readonly admin: DemoAdminDirectoryRecord }
  | { readonly found: false };

export type ToggleAdminStatusResult =
  | {
      readonly ok: true;
      readonly nextOverrides: Readonly<Record<string, DemoAdminAccountStatus>>;
      readonly updatedAdmin: DemoAdminDirectoryRecord;
    }
  | {
      readonly ok: false;
      readonly error: 'not_found' | 'unchanged_status';
    };

export const DEFAULT_ADMIN_DIRECTORY_PAGE_SIZE = 5;

export const DEFAULT_ADMIN_DIRECTORY_QUERY: AdminDirectoryQuery = {
  search: '',
  status: 'all',
  sortBy: 'displayName',
  sortDir: 'asc',
  page: 1,
  pageSize: DEFAULT_ADMIN_DIRECTORY_PAGE_SIZE,
};

/**
 * Returns a new array of Admin records with in-memory demo status overrides applied.
 * Never mutates the source mock dataset or any District/Scheme assignments.
 */
export function applyAdminStatusOverrides(
  admins: readonly DemoAdminDirectoryRecord[],
  statusOverrides: Readonly<Record<string, DemoAdminAccountStatus>>,
): readonly DemoAdminDirectoryRecord[] {
  return admins.map((admin) => {
    const overridden = statusOverrides[admin.id];
    if (!overridden || overridden === admin.status) {
      return admin;
    }
    return {
      ...admin,
      status: overridden,
    };
  });
}

/**
 * Derives platform-wide Super Admin Dashboard metrics strictly from underlying demo datasets.
 * Guarantees 100% arithmetic reconciliation for both Admin counts and Application counts.
 */
export function computeSuperAdminDashboardData(
  admins: readonly DemoAdminDirectoryRecord[],
  statusOverrides: Readonly<Record<string, DemoAdminAccountStatus>>,
  applications: readonly AdminDemoApplication[],
  activityEvents: readonly AdminDemoActivityEvent[],
  maxRecentActivity = 6,
): SuperAdminDashboardComputedData {
  const effectiveAdmins = applyAdminStatusOverrides(admins, statusOverrides);
  const totalAdmins = effectiveAdmins.length;
  let activeAdmins = 0;
  let inactiveAdmins = 0;

  for (const admin of effectiveAdmins) {
    if (admin.status === 'active') {
      activeAdmins += 1;
    } else {
      inactiveAdmins += 1;
    }
  }

  let awaitingReviewApplications = 0;
  let additionalDocumentsApplications = 0;
  let approvedDemoApplications = 0;
  let rejectedDemoApplications = 0;

  for (const app of applications) {
    switch (app.status) {
      case 'submitted':
      case 'documents_resubmitted':
      case 'under_review':
        awaitingReviewApplications += 1;
        break;
      case 'additional_documents_required':
        additionalDocumentsApplications += 1;
        break;
      case 'approved':
        approvedDemoApplications += 1;
        break;
      case 'rejected':
        rejectedDemoApplications += 1;
        break;
    }
  }

  const totalApplications = applications.length;
  const toPercent = (count: number) =>
    totalApplications > 0 ? Math.round((count / totalApplications) * 100) : 0;

  const applicationBreakdown: readonly SuperAdminAppStatusBreakdownItem[] = [
    {
      key: 'awaiting_review',
      count: awaitingReviewApplications,
      percentage: toPercent(awaitingReviewApplications),
    },
    {
      key: 'additional_documents_required',
      count: additionalDocumentsApplications,
      percentage: toPercent(additionalDocumentsApplications),
    },
    {
      key: 'approved',
      count: approvedDemoApplications,
      percentage: toPercent(approvedDemoApplications),
    },
    {
      key: 'rejected',
      count: rejectedDemoApplications,
      percentage: toPercent(rejectedDemoApplications),
    },
  ];

  const recentPlatformActivity = activityEvents
    .slice()
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
    .slice(0, maxRecentActivity);

  return {
    totalAdmins,
    activeAdmins,
    inactiveAdmins,
    totalApplications,
    awaitingReviewApplications,
    additionalDocumentsApplications,
    approvedDemoApplications,
    rejectedDemoApplications,
    applicationBreakdown,
    recentPlatformActivity,
  };
}

/**
 * Queries the Admin directory with trimmed case-insensitive search (Admin ID or Display Name),
 * status filtering, stable sorting, and pagination.
 */
export function queryAdminDirectory(
  admins: readonly DemoAdminDirectoryRecord[],
  statusOverrides: Readonly<Record<string, DemoAdminAccountStatus>>,
  query: AdminDirectoryQuery,
): AdminDirectoryQueryResult {
  const effectiveAdmins = applyAdminStatusOverrides(admins, statusOverrides);
  const normalizedSearch = query.search.trim().toLowerCase();

  const filtered = effectiveAdmins.filter((admin) => {
    if (normalizedSearch) {
      const matchesCode = admin.adminCode.toLowerCase().includes(normalizedSearch);
      const matchesId = admin.id.toLowerCase().includes(normalizedSearch);
      const matchesName = admin.displayName.toLowerCase().includes(normalizedSearch);
      if (!matchesCode && !matchesId && !matchesName) {
        return false;
      }
    }

    if (query.status !== 'all' && admin.status !== query.status) {
      return false;
    }

    return true;
  });

  const directionFactor = query.sortDir === 'asc' ? 1 : -1;
  const sorted = filtered
    .map((admin, index) => ({ admin, index }))
    .sort((a, b) => {
      let comparison = 0;
      switch (query.sortBy) {
        case 'displayName':
          comparison = a.admin.displayName.localeCompare(b.admin.displayName, 'en', {
            sensitivity: 'base',
          });
          break;
        case 'createdAt':
          comparison = Date.parse(a.admin.createdAt) - Date.parse(b.admin.createdAt);
          break;
        case 'status':
          comparison = a.admin.status.localeCompare(b.admin.status, 'en', {
            sensitivity: 'base',
          });
          break;
      }
      if (comparison !== 0) {
        return comparison * directionFactor;
      }
      return a.index - b.index;
    })
    .map((entry) => entry.admin);

  const safePageSize = Math.max(1, Math.floor(query.pageSize));
  const totalFilteredCount = sorted.length;
  const totalPages = totalFilteredCount > 0 ? Math.ceil(totalFilteredCount / safePageSize) : 0;
  const currentPage =
    totalPages > 0 ? Math.min(Math.max(1, Math.floor(query.page)), totalPages) : 1;

  if (totalFilteredCount === 0) {
    return {
      totalAdminsCount: effectiveAdmins.length,
      totalFilteredCount: 0,
      totalPages: 0,
      currentPage: 1,
      startIndex: 0,
      endIndex: 0,
      items: [],
    };
  }

  const sliceStart = (currentPage - 1) * safePageSize;
  const items = sorted.slice(sliceStart, sliceStart + safePageSize);

  return {
    totalAdminsCount: effectiveAdmins.length,
    totalFilteredCount,
    totalPages,
    currentPage,
    startIndex: sliceStart + 1,
    endIndex: sliceStart + items.length,
    items,
  };
}

/**
 * Resolves a single Admin record by ID or Admin Code with current in-memory status applied.
 */
export function resolveAdminById(
  admins: readonly DemoAdminDirectoryRecord[],
  statusOverrides: Readonly<Record<string, DemoAdminAccountStatus>>,
  adminId: string | undefined,
): AdminDetailResolution {
  const normalizedTarget = adminId?.trim().toLowerCase() ?? '';
  if (!normalizedTarget) {
    return { found: false };
  }

  const effectiveAdmins = applyAdminStatusOverrides(admins, statusOverrides);
  const matched = effectiveAdmins.find(
    (admin) =>
      admin.id.toLowerCase() === normalizedTarget ||
      admin.adminCode.toLowerCase() === normalizedTarget,
  );

  if (!matched) {
    return { found: false };
  }

  return { found: true, admin: matched };
}

/**
 * Immutably updates an Admin's temporary in-memory Active/Inactive demo status.
 * Never mutates the source dataset or District/Scheme assignments.
 */
export function toggleDemoAdminStatus(
  admins: readonly DemoAdminDirectoryRecord[],
  statusOverrides: Readonly<Record<string, DemoAdminAccountStatus>>,
  adminId: string,
  nextStatus: DemoAdminAccountStatus,
): ToggleAdminStatusResult {
  const resolved = resolveAdminById(admins, statusOverrides, adminId);
  if (!resolved.found) {
    return { ok: false, error: 'not_found' };
  }

  if (resolved.admin.status === nextStatus) {
    return { ok: false, error: 'unchanged_status' };
  }

  const nextOverrides: Readonly<Record<string, DemoAdminAccountStatus>> = {
    ...statusOverrides,
    [resolved.admin.id]: nextStatus,
  };

  return {
    ok: true,
    nextOverrides,
    updatedAdmin: {
      ...resolved.admin,
      status: nextStatus,
    },
  };
}
