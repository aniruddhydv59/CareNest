import {
  filterScopedAdminApplications,
  isValidAdminScope,
} from './adminDashboardMetrics';
import type {
  AdminApplicationStatus,
  AdminAssignmentScope,
  AdminDemoActivityEvent,
  AdminDemoApplication,
  AdminInternalDemoNote,
  BilingualLabel,
} from './adminDashboardModel';

export type AdminApplicationSortField =
  | 'submittedAt'
  | 'lastUpdatedAt'
  | 'referenceId'
  | 'applicantAlias';

export type AdminSortDirection = 'asc' | 'desc';

export type AdminApplicationStatusFilter = 'all' | AdminApplicationStatus;

export interface AdminApplicationsQuery {
  readonly search: string;
  readonly status: AdminApplicationStatusFilter;
  readonly schemeId: string; // 'all' or assigned scheme ID
  readonly submittedFrom: string; // YYYY-MM-DD or ''
  readonly submittedTo: string; // YYYY-MM-DD or ''
  readonly sortBy: AdminApplicationSortField;
  readonly sortDir: AdminSortDirection;
  readonly page: number;
  readonly pageSize: number;
}

export interface AdminAssignedSchemeOption {
  readonly id: string;
  readonly label: BilingualLabel;
}

export interface AdminDateRangeValidation {
  readonly isValid: boolean;
  readonly error: 'invalid_order' | null;
}

export interface AdminApplicationsQueryResult {
  readonly isScopeValid: boolean;
  readonly dateRangeValidation: AdminDateRangeValidation;
  readonly totalScopedCount: number;
  readonly totalFilteredCount: number;
  readonly totalPages: number;
  readonly currentPage: number;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly items: readonly AdminDemoApplication[];
}

export type AdminApplicationDetailResolution =
  | {
      readonly found: true;
      readonly application: AdminDemoApplication;
      readonly timeline: readonly AdminDemoActivityEvent[];
      readonly initialNotes: readonly AdminInternalDemoNote[];
    }
  | {
      readonly found: false;
    };

export type InternalNoteValidationResult =
  | {
      readonly valid: true;
      readonly trimmedContent: string;
    }
  | {
      readonly valid: false;
      readonly error: 'empty' | 'too_long';
    };

export const DEFAULT_ADMIN_APPLICATIONS_PAGE_SIZE = 5;
export const MAX_INTERNAL_NOTE_LENGTH = 500;

export const DEFAULT_ADMIN_APPLICATIONS_QUERY: AdminApplicationsQuery = {
  search: '',
  status: 'all',
  schemeId: 'all',
  submittedFrom: '',
  submittedTo: '',
  sortBy: 'lastUpdatedAt',
  sortDir: 'desc',
  page: 1,
  pageSize: DEFAULT_ADMIN_APPLICATIONS_PAGE_SIZE,
};

/**
 * Returns ONLY the schemes assigned in the Admin's read-only scope.
 * Never exposes unassigned schemes or cross-district options.
 */
export function getAssignedSchemeOptions(
  scope: AdminAssignmentScope | null | undefined,
): readonly AdminAssignedSchemeOption[] {
  if (!isValidAdminScope(scope) || !scope) {
    return [];
  }
  return scope.assignedSchemeIds
    .map((id) => id.trim())
    .filter(Boolean)
    .map((id) => ({
      id,
      label: scope.assignedSchemeLabels[id] ?? { en: id, hi: id },
    }));
}

/**
 * Validates optional YYYY-MM-DD submission date range inputs.
 */
export function validateDateRange(
  submittedFrom: string,
  submittedTo: string,
): AdminDateRangeValidation {
  const from = submittedFrom.trim();
  const to = submittedTo.trim();
  if (from && to && from > to) {
    return { isValid: false, error: 'invalid_order' };
  }
  return { isValid: true, error: null };
}

function toIsoDateKey(isoTimestamp: string): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  return parsed.toISOString().slice(0, 10);
}

/**
 * Runs scoped search, filtering, stable sorting, and pagination over the Admin's assigned records.
 * Out-of-scope applications are removed FIRST and can never be surfaced by search or filters.
 */
export function queryScopedAdminApplications(
  applications: readonly AdminDemoApplication[],
  scope: AdminAssignmentScope | null | undefined,
  query: AdminApplicationsQuery,
): AdminApplicationsQueryResult {
  const scopeValid = isValidAdminScope(scope);
  const scoped = filterScopedAdminApplications(applications, scope);
  const dateRangeValidation = validateDateRange(query.submittedFrom, query.submittedTo);

  if (!scopeValid || !dateRangeValidation.isValid) {
    return {
      isScopeValid: scopeValid,
      dateRangeValidation,
      totalScopedCount: scoped.length,
      totalFilteredCount: 0,
      totalPages: 0,
      currentPage: 1,
      startIndex: 0,
      endIndex: 0,
      items: [],
    };
  }

  const normalizedSearch = query.search.trim().toLowerCase();
  const normalizedScheme = query.schemeId.trim().toLowerCase();
  const assignedSchemeSet = new Set(
    (scope?.assignedSchemeIds ?? []).map((id) => id.trim().toLowerCase()).filter(Boolean),
  );
  const fromDate = query.submittedFrom.trim();
  const toDate = query.submittedTo.trim();

  const filtered = scoped.filter((app) => {
    if (normalizedSearch) {
      const matchesRef = app.referenceId.toLowerCase().includes(normalizedSearch);
      const matchesName = app.applicantAlias.toLowerCase().includes(normalizedSearch);
      if (!matchesRef && !matchesName) {
        return false;
      }
    }

    if (query.status !== 'all' && app.status !== query.status) {
      return false;
    }

    if (normalizedScheme !== 'all' && normalizedScheme !== '') {
      if (!assignedSchemeSet.has(normalizedScheme)) {
        return false;
      }
      if (app.schemeId.trim().toLowerCase() !== normalizedScheme) {
        return false;
      }
    }

    if (fromDate || toDate) {
      const submittedDay = toIsoDateKey(app.submittedAt);
      if (!submittedDay) {
        return false;
      }
      if (fromDate && submittedDay < fromDate) {
        return false;
      }
      if (toDate && submittedDay > toDate) {
        return false;
      }
    }

    return true;
  });

  // Stable sort using original filtered index as deterministic tie-breaker.
  const directionFactor = query.sortDir === 'asc' ? 1 : -1;
  const sorted = filtered
    .map((app, index) => ({ app, index }))
    .sort((a, b) => {
      let comparison = 0;
      switch (query.sortBy) {
        case 'submittedAt':
          comparison = Date.parse(a.app.submittedAt) - Date.parse(b.app.submittedAt);
          break;
        case 'lastUpdatedAt':
          comparison = Date.parse(a.app.lastUpdatedAt) - Date.parse(b.app.lastUpdatedAt);
          break;
        case 'referenceId':
          comparison = a.app.referenceId.localeCompare(b.app.referenceId, 'en', {
            sensitivity: 'base',
          });
          break;
        case 'applicantAlias':
          comparison = a.app.applicantAlias.localeCompare(b.app.applicantAlias, 'en', {
            sensitivity: 'base',
          });
          break;
      }
      if (comparison !== 0) {
        return comparison * directionFactor;
      }
      return a.index - b.index;
    })
    .map((entry) => entry.app);

  const safePageSize = Math.max(1, Math.floor(query.pageSize));
  const totalFilteredCount = sorted.length;
  const totalPages = totalFilteredCount > 0 ? Math.ceil(totalFilteredCount / safePageSize) : 0;
  const currentPage =
    totalPages > 0 ? Math.min(Math.max(1, Math.floor(query.page)), totalPages) : 1;

  if (totalFilteredCount === 0) {
    return {
      isScopeValid: true,
      dateRangeValidation,
      totalScopedCount: scoped.length,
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
    isScopeValid: true,
    dateRangeValidation,
    totalScopedCount: scoped.length,
    totalFilteredCount,
    totalPages,
    currentPage,
    startIndex: sliceStart + 1,
    endIndex: sliceStart + items.length,
    items,
  };
}

/**
 * Resolves an individual application strictly within the Admin's assigned District + Scheme scope.
 * Returns `{ found: false }` for unknown, malformed, or out-of-scope IDs without leaking internal reasons.
 */
export function resolveScopedAdminApplicationById(
  applications: readonly AdminDemoApplication[],
  activityEvents: readonly AdminDemoActivityEvent[],
  initialNotes: readonly AdminInternalDemoNote[],
  scope: AdminAssignmentScope | null | undefined,
  applicationId: string | undefined,
): AdminApplicationDetailResolution {
  const normalizedTarget = applicationId?.trim().toLowerCase() ?? '';
  if (!normalizedTarget || !isValidAdminScope(scope)) {
    return { found: false };
  }

  const scoped = filterScopedAdminApplications(applications, scope);
  const matched = scoped.find(
    (app) =>
      app.id.toLowerCase() === normalizedTarget ||
      app.referenceId.toLowerCase() === normalizedTarget,
  );

  if (!matched) {
    return { found: false };
  }

  // Chronological descending (newest first), matching Phase 5.2 Recent Activity convention.
  const timeline = activityEvents
    .filter((event) => event.applicationId === matched.id)
    .slice()
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));

  const notes = initialNotes
    .filter((note) => note.applicationId === matched.id)
    .slice()
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  return {
    found: true,
    application: matched,
    timeline,
    initialNotes: notes,
  };
}

/**
 * Validates internal demo note input (rejects empty/whitespace-only or overly long content).
 */
export function validateInternalDemoNote(rawContent: string): InternalNoteValidationResult {
  const trimmed = rawContent.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: 'empty' };
  }
  if (trimmed.length > MAX_INTERNAL_NOTE_LENGTH) {
    return { valid: false, error: 'too_long' };
  }
  return { valid: true, trimmedContent: trimmed };
}

/**
 * Creates a local in-memory internal administrative demo note (never persisted to browser storage).
 */
export function createInternalDemoNote(
  applicationId: string,
  rawContent: string,
  authorLabel: string,
  nowIso: string = new Date().toISOString(),
): AdminInternalDemoNote | null {
  const validation = validateInternalDemoNote(rawContent);
  if (!validation.valid) {
    return null;
  }
  return {
    id: `note-local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    applicationId,
    authorLabel,
    content: validation.trimmedContent,
    createdAt: nowIso,
    isDemoNote: true,
  };
}
