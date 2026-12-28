import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  Download,
  Eye,
  FilterX,
  Lock,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  Pagination,
  Section,
  Select,
} from '@/components';
import type { BadgeVariant, SelectOption } from '@/components';
import { useLanguage } from '@/context';
import type { SupportedLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { ADMIN_APPLICATIONS_COPY } from '../data/adminApplicationsCopy';
import {
  DEFAULT_ADMIN_APPLICATIONS_QUERY,
  getAssignedSchemeOptions,
  queryScopedAdminApplications,
  type AdminApplicationSortField,
  type AdminApplicationsQuery,
  type AdminApplicationStatusFilter,
} from '../data/adminApplicationsUtils';
import type {
  AdminApplicationStatus,
  AdminAssignmentScope,
  AdminDemoApplication,
} from '../data/adminDashboardModel';
import {
  ADMIN_ASSIGNMENT_SCOPE,
} from '../data/mockAdminApplications';
import {
  buildEffectiveLiveScope,
  mapApiApplicationToDemo,
} from '../data/adminLiveMapper';
import { adminApi } from '@/services/api';

export interface AdminApplicationsPageProps {
  readonly scope?: AdminAssignmentScope | null;
  readonly applications?: readonly AdminDemoApplication[];
}

const STATUS_BADGE_VARIANTS: Record<AdminApplicationStatus, BadgeVariant> = {
  submitted: 'brand',
  documents_resubmitted: 'brand',
  under_review: 'info',
  additional_documents_required: 'warning',
  approved: 'success',
  rejected: 'danger',
};

function formatDate(isoTimestamp: string, language: SupportedLanguage): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return isoTimestamp;
  }
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(parsed);
}

/**
 * Phase 5.3 Assigned Applications Listing Page (`/admin/applications`).
 * Operates strictly on the logged-in Admin's assigned District + Scheme scope with
 * search, status/scheme/date-range filters, stable sorting, and pagination.
 */
export function AdminApplicationsPage({
  scope = ADMIN_ASSIGNMENT_SCOPE,
  applications = [],
}: AdminApplicationsPageProps) {
  const { language } = useLanguage();
  const location = useLocation();
  const copy = ADMIN_APPLICATIONS_COPY[language];
  const isSuperAdminView = location.pathname.startsWith('/super-admin');
  const detailsBasePath = isSuperAdminView
    ? '/super-admin/applications'
    : '/admin/applications';

  useDocumentTitle(
    isSuperAdminView
      ? language === 'hi'
        ? 'प्लेटफ़ॉर्म आवेदन (सुपर एडमिन)'
        : 'Platform Applications'
      : copy.listPageTitle,
  );

  const [query, setQuery] = useState<AdminApplicationsQuery>(DEFAULT_ADMIN_APPLICATIONS_QUERY);
  const [isLoadingLive, setIsLoadingLive] = useState(true);
  const [liveApplications, setLiveApplications] = useState<readonly AdminDemoApplication[] | null>(null);
  const [liveProfileScope, setLiveProfileScope] = useState<AdminAssignmentScope | null>(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      adminApi.getProfile().then((res) => {
        if (active && res.success && res.data && res.data.id) {
          const d = res.data;
          const districts = d.assignedDistricts?.length ? d.assignedDistricts.join(', ') : '';
          const schemes = d.assignedSchemes?.length ? d.assignedSchemes : ['*'];
          setLiveProfileScope({
            adminId: d.adminCode || d.id,
            assignedState: 'India',
            assignedDistrict: districts || 'All Districts',
            assignedSchemeIds: schemes,
            assignedSchemeLabels: {},
          });
        }
      }),
      adminApi.getApplications({ pageSize: 100 }).then((res) => {
        if (active && res.success && res.data && Array.isArray(res.data.items)) {
          setLiveApplications(res.data.items.map(mapApiApplicationToDemo));
        }
      }),
    ]).finally(() => {
      if (active) setIsLoadingLive(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const hasLiveData = liveApplications !== null && liveApplications.length > 0;
  const effectiveApplications = hasLiveData ? liveApplications : applications;
  const effectiveScope = useMemo(() => {
    if (hasLiveData) {
      return buildEffectiveLiveScope(liveApplications, liveProfileScope, scope);
    }
    return liveProfileScope ?? scope;
  }, [hasLiveData, liveApplications, liveProfileScope, scope]);

  const assignedSchemeOptions = useMemo(
    () => getAssignedSchemeOptions(effectiveScope),
    [effectiveScope],
  );

  const result = useMemo(
    () => queryScopedAdminApplications(effectiveApplications, effectiveScope, query),
    [effectiveApplications, effectiveScope, query],
  );

  const statusSelectOptions: readonly SelectOption[] = useMemo(
    () => [
      { value: 'all', label: copy.allStatusesOption },
      { value: 'submitted', label: copy.statusLabels.submitted },
      { value: 'documents_resubmitted', label: copy.statusLabels.documents_resubmitted },
      { value: 'under_review', label: copy.statusLabels.under_review },
      {
        value: 'additional_documents_required',
        label: copy.statusLabels.additional_documents_required,
      },
      { value: 'approved', label: copy.statusLabels.approved },
      { value: 'rejected', label: copy.statusLabels.rejected },
    ],
    [copy],
  );

  const schemeSelectOptions: readonly SelectOption[] = useMemo(
    () => [
      { value: 'all', label: copy.allAssignedSchemesOption },
      ...assignedSchemeOptions.map((opt) => ({
        value: opt.id,
        label: language === 'hi' ? opt.label.hi : opt.label.en,
      })),
    ],
    [assignedSchemeOptions, copy.allAssignedSchemesOption, language],
  );

  const sortSelectOptions: readonly SelectOption[] = useMemo(
    () => [
      { value: 'lastUpdatedAt', label: copy.sortOptions.lastUpdatedAt },
      { value: 'submittedAt', label: copy.sortOptions.submittedAt },
      { value: 'referenceId', label: copy.sortOptions.referenceId },
      { value: 'applicantAlias', label: copy.sortOptions.applicantAlias },
    ],
    [copy.sortOptions],
  );

  const hasActiveFilters =
    query.search.trim().length > 0 ||
    query.status !== 'all' ||
    query.schemeId !== 'all' ||
    query.submittedFrom.trim().length > 0 ||
    query.submittedTo.trim().length > 0;

  function updateQuery(patch: Partial<AdminApplicationsQuery>, resetPage = true): void {
    setQuery((prev) => ({
      ...prev,
      ...patch,
      page: resetPage ? 1 : (patch.page ?? prev.page),
    }));
  }

  function handleClearAllFilters(): void {
    setQuery((prev) => ({
      ...DEFAULT_ADMIN_APPLICATIONS_QUERY,
      sortBy: prev.sortBy,
      sortDir: prev.sortDir,
    }));
  }

  function handleExportCsv(): void {
    const headers = [
      'Reference ID',
      'Applicant',
      'Scheme ID',
      'Scheme Name',
      'District',
      'State',
      'Status',
      'Submitted At',
    ];
    const escapeCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = result.items.map((item) =>
      [
        item.referenceId,
        item.applicantAlias,
        item.schemeId,
        language === 'hi' ? item.schemeNameHi : item.schemeNameEn,
        item.district,
        item.state,
        item.status,
        item.submittedAt,
      ]
        .map(escapeCsv)
        .join(','),
    );
    const csv = `\uFEFF${[headers.map(escapeCsv).join(','), ...rows].join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SwasthBharat-Applications-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Header & Read-Only Scope */}
      <Section
        eyebrow={
          isSuperAdminView
            ? language === 'hi'
              ? 'सुपर एडमिन निगरानी'
              : 'Super Admin Oversight'
            : copy.listEyebrow
        }
        title={
          isSuperAdminView
            ? language === 'hi'
              ? 'प्लेटफ़ॉर्म आवेदन'
              : 'Platform Applications'
            : copy.listHeading
        }
        headingLevel="h1"
        description={
          isSuperAdminView
            ? language === 'hi'
              ? 'सभी जिलों और अनुमोदित योजनाओं के अंतर्गत नागरिकों के योजना आवेदन।'
              : 'Platform-wide citizen scheme applications across all districts and approved schemes.'
            : copy.listSubtitle
        }
        surface="card"
        spacing="lg"
      >
        {effectiveScope && result.isScopeValid && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-strong border-l-4 border-l-brand-700 bg-surface-subtle px-4 py-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
              <span className="font-semibold uppercase tracking-wide">
                {isSuperAdminView
                  ? language === 'hi'
                    ? 'निगरानी दायरा'
                    : 'Oversight Scope'
                  : copy.scopeSummaryPrefix}
                :
              </span>
              <span className="font-mono font-semibold text-ink-primary">
                {isSuperAdminView ? 'SUPER-ADMIN' : effectiveScope.adminId}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-ink-primary">
                <MapPin className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                {isSuperAdminView
                  ? language === 'hi'
                    ? 'अखिल भारत · सभी योजनाएँ'
                    : 'All Districts · All Schemes'
                  : `${effectiveScope.assignedDistrict}, ${effectiveScope.assignedState}`}
              </span>
            </div>
            <Badge variant="neutral" size="sm" icon={<Lock className="h-3 w-3" />}>
              {copy.readOnlyScopeBadge}
            </Badge>
          </div>
        )}
      </Section>

      {isLoadingLive && applications.length === 0 ? (
        <LoadingState />
      ) : !result.isScopeValid ? (
        <ErrorState title={copy.invalidScopeTitle} description={copy.invalidScopeDescription} />
      ) : result.totalScopedCount === 0 ? (
        <EmptyState
          title={copy.emptyScopeDatasetTitle}
          description={copy.emptyScopeDatasetDescription}
        />
      ) : (
        <>
          {/* Search, Filter & Sort Controls */}
          <Card padding="md" className="space-y-4 border-border-strong border-t-4 border-t-brand-700">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="md:col-span-6">
                <Input
                  id="admin-app-search"
                  label={copy.searchLabel}
                  type="search"
                  value={query.search}
                  onChange={(event) => updateQuery({ search: event.target.value })}
                  placeholder={copy.searchPlaceholder}
                  leftIcon={<Search className="h-4 w-4" />}
                  rightAddon={
                    query.search.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => updateQuery({ search: '' })}
                        aria-label={copy.clearSearchLabel}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-muted hover:bg-surface-subtle hover:text-ink-primary"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : undefined
                  }
                />
              </div>

              <div className="md:col-span-3">
                <Select
                  id="admin-app-status"
                  label={copy.statusFilterLabel}
                  value={query.status}
                  onChange={(event) =>
                    updateQuery({ status: event.target.value as AdminApplicationStatusFilter })
                  }
                  options={statusSelectOptions}
                />
              </div>

              <div className="md:col-span-3">
                <Select
                  id="admin-app-scheme"
                  label={copy.schemeFilterLabel}
                  value={query.schemeId}
                  onChange={(event) => updateQuery({ schemeId: event.target.value })}
                  options={schemeSelectOptions}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
              <div className="lg:col-span-3">
                <Input
                  id="admin-app-date-from"
                  label={copy.submittedFromLabel}
                  type="date"
                  value={query.submittedFrom}
                  onChange={(event) => updateQuery({ submittedFrom: event.target.value })}
                />
              </div>

              <div className="lg:col-span-3">
                <Input
                  id="admin-app-date-to"
                  label={copy.submittedToLabel}
                  type="date"
                  value={query.submittedTo}
                  onChange={(event) => updateQuery({ submittedTo: event.target.value })}
                />
              </div>

              <div className="lg:col-span-3">
                <Select
                  id="admin-app-sort-by"
                  label={copy.sortByLabel}
                  value={query.sortBy}
                  onChange={(event) =>
                    updateQuery({ sortBy: event.target.value as AdminApplicationSortField })
                  }
                  options={sortSelectOptions}
                />
              </div>

              <div className="flex flex-col justify-end lg:col-span-3">
                <span className="mb-1.5 text-sm font-medium text-ink-primary">
                  {copy.sortDirectionLabel}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    updateQuery({ sortDir: query.sortDir === 'asc' ? 'desc' : 'asc' })
                  }
                  leftIcon={
                    query.sortDir === 'asc' ? (
                      <ArrowUpNarrowWide className="h-4 w-4" />
                    ) : (
                      <ArrowDownWideNarrow className="h-4 w-4" />
                    )
                  }
                  className="w-full justify-center"
                >
                  {query.sortDir === 'asc' ? copy.sortAscending : copy.sortDescending}
                </Button>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-default pt-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-semibold text-ink-muted">
                    {copy.activeFiltersLabel}:
                  </span>
                  {query.search.trim() && (
                    <Badge variant="brand" size="sm">
                      &ldquo;{query.search.trim()}&rdquo;
                    </Badge>
                  )}
                  {query.status !== 'all' && (
                    <Badge variant="info" size="sm">
                      {copy.statusLabels[query.status]}
                    </Badge>
                  )}
                  {query.schemeId !== 'all' && (
                    <Badge variant="brand" size="sm">
                      {schemeSelectOptions.find((o) => o.value === query.schemeId)?.label ??
                        query.schemeId}
                    </Badge>
                  )}
                  {(query.submittedFrom || query.submittedTo) && (
                    <Badge variant="neutral" size="sm">
                      {query.submittedFrom || '…'} → {query.submittedTo || '…'}
                    </Badge>
                  )}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleClearAllFilters}
                  leftIcon={<FilterX className="h-4 w-4" />}
                >
                  {copy.clearAllFilters}
                </Button>
              </div>
            )}
          </Card>

          {/* Invalid Date Range Alert */}
          {!result.dateRangeValidation.isValid ? (
            <Alert variant="danger" title={copy.invalidDateRangeTitle}>
              {copy.invalidDateRangeBody}
            </Alert>
          ) : (
            <>
              {/* Result Count Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink-secondary">
                <p role="status" aria-live="polite">
                  {result.totalFilteredCount > 0
                    ? copy.resultsSummary(
                        result.startIndex,
                        result.endIndex,
                        result.totalFilteredCount,
                        result.totalScopedCount,
                      )
                    : copy.zeroResultsSummary(result.totalScopedCount)}
                </p>
                {result.items.length > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    leftIcon={<Download className="h-4 w-4" />}
                    onClick={handleExportCsv}
                  >
                    {language === 'hi' ? 'CSV निर्यात करें' : 'Export CSV'}
                  </Button>
                )}
              </div>

              {result.items.length === 0 ? (
                <EmptyState
                  title={copy.emptyMatchesTitle}
                  description={copy.emptyMatchesDescription}
                  action={
                    hasActiveFilters ? (
                      <Button variant="outline" onClick={handleClearAllFilters}>
                        {copy.clearAllFilters}
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                <>
                  {/* Mobile Card List (< md) */}
                  <ul className="space-y-3 md:hidden">
                    {result.items.map((app) => (
                      <li key={app.id}>
                        <Card padding="md" className="space-y-3 border-border-strong border-t-4 border-t-brand-700">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-mono text-sm font-semibold text-ink-primary">
                                {app.referenceId}
                              </p>
                              <p className="mt-0.5 text-sm font-medium text-ink-secondary">
                                {app.applicantAlias}
                              </p>
                            </div>
                            <Badge variant={STATUS_BADGE_VARIANTS[app.status]} size="sm" dot>
                              {copy.statusLabels[app.status]}
                            </Badge>
                          </div>

                          <dl className="grid grid-cols-1 gap-1.5 text-xs text-ink-secondary">
                            <div className="flex justify-between gap-2">
                              <dt className="text-ink-muted">{copy.columns.scheme}:</dt>
                              <dd className="text-right font-medium text-ink-primary">
                                {language === 'hi' ? app.schemeNameHi : app.schemeNameEn}
                              </dd>
                            </div>
                            <div className="flex justify-between gap-2">
                              <dt className="text-ink-muted">{copy.columns.district}:</dt>
                              <dd className="text-right text-ink-primary">{app.district}</dd>
                            </div>
                            <div className="flex justify-between gap-2">
                              <dt className="text-ink-muted">{copy.columns.submittedAt}:</dt>
                              <dd className="text-right">
                                {formatDate(app.submittedAt, language)}
                              </dd>
                            </div>
                            <div className="flex justify-between gap-2">
                              <dt className="text-ink-muted">{copy.columns.lastUpdatedAt}:</dt>
                              <dd className="text-right">
                                {formatDate(app.lastUpdatedAt, language)}
                              </dd>
                            </div>
                          </dl>

                          <div className="pt-1">
                            <Link
                              to={`${detailsBasePath}/${app.id}`}
                              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-brand-700 bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-100"
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                              <span>{copy.viewDetailsButton}</span>
                            </Link>
                          </div>
                        </Card>
                      </li>
                    ))}
                  </ul>

                  {/* Desktop & Tablet Table (md+) */}
                  <Card padding="none" className="hidden overflow-hidden border-border-strong md:block">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead className="border-b-2 border-accent-saffron bg-brand-700 text-xs font-semibold uppercase tracking-wide text-ink-inverse">
                          <tr>
                            <th scope="col" className="px-4 py-3">
                              {copy.columns.referenceId}
                            </th>
                            <th scope="col" className="px-4 py-3">
                              {copy.columns.citizenName}
                            </th>
                            <th scope="col" className="px-4 py-3">
                              {copy.columns.scheme}
                            </th>
                            <th scope="col" className="px-4 py-3">
                              {copy.columns.district}
                            </th>
                            <th scope="col" className="px-4 py-3">
                              {copy.columns.submittedAt}
                            </th>
                            <th scope="col" className="px-4 py-3">
                              {copy.columns.status}
                            </th>
                            <th scope="col" className="px-4 py-3">
                              {copy.columns.lastUpdatedAt}
                            </th>
                            <th scope="col" className="px-4 py-3 text-right">
                              {copy.columns.action}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-default bg-surface-card">
                          {result.items.map((app) => (
                            <tr key={app.id} className="hover:bg-surface-subtle/60">
                              <td className="px-4 py-3 font-mono text-xs font-semibold text-ink-primary whitespace-nowrap">
                                {app.referenceId}
                              </td>
                              <td className="px-4 py-3 font-medium text-ink-primary whitespace-nowrap">
                                {app.applicantAlias}
                              </td>
                              <td className="px-4 py-3 text-ink-secondary">
                                {language === 'hi' ? app.schemeNameHi : app.schemeNameEn}
                              </td>
                              <td className="px-4 py-3 text-ink-secondary whitespace-nowrap">
                                {app.district}
                              </td>
                              <td className="px-4 py-3 text-ink-secondary whitespace-nowrap">
                                {formatDate(app.submittedAt, language)}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <Badge variant={STATUS_BADGE_VARIANTS[app.status]} size="sm" dot>
                                  {copy.statusLabels[app.status]}
                                </Badge>
                              </td>
                              <td className="px-4 py-3 text-ink-secondary whitespace-nowrap">
                                {formatDate(app.lastUpdatedAt, language)}
                              </td>
                              <td className="px-4 py-3 text-right whitespace-nowrap">
                                <Link
                                  to={`${detailsBasePath}/${app.id}`}
                                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-card px-3 py-1.5 text-xs font-semibold text-brand-800 transition-colors hover:bg-brand-50"
                                >
                                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{copy.viewDetailsButton}</span>
                                </Link>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>

                  {/* Pagination */}
                  {result.totalPages > 1 && (
                    <Pagination
                      currentPage={result.currentPage}
                      totalPages={result.totalPages}
                      onPageChange={(nextPage) => updateQuery({ page: nextPage }, false)}
                    />
                  )}
                </>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
