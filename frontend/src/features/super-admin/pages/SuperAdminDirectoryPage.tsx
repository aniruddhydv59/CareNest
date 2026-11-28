import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { superAdminApi } from '@/services/api';
import {
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  Eye,
  FilterX,
  Search,
  X,
} from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Pagination,
  Section,
  Select,
} from '@/components';
import type { SelectOption } from '@/components';
import { useLanguage } from '@/context';
import type { SupportedLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { useSuperAdminDemoStore } from '../context/superAdminDemoStoreContext';
import { MOCK_SUPER_ADMIN_DIRECTORY } from '../data/mockSuperAdminDirectory';
import { resolveAllEffectiveAdminAssignments } from '../data/superAdminAssignmentUtils';
import { SUPER_ADMIN_COPY } from '../data/superAdminCopy';
import type { DemoAdminDirectoryRecord } from '../data/superAdminModel';
import {
  DEFAULT_ADMIN_DIRECTORY_QUERY,
  queryAdminDirectory,
  type AdminDirectoryQuery,
  type AdminDirectorySortField,
  type AdminDirectoryStatusFilter,
} from '../data/superAdminUtils';

export interface SuperAdminDirectoryPageProps {
  readonly admins?: readonly DemoAdminDirectoryRecord[];
}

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
 * Phase 5.5 Admin Management Listing Page (`/super-admin/admins`).
 * Supports trimmed case-insensitive search (Admin ID & display name), status filter,
 * stable sorting, responsive mobile cards / desktop table, and pagination.
 */
export function SuperAdminDirectoryPage({
  admins = MOCK_SUPER_ADMIN_DIRECTORY,
}: SuperAdminDirectoryPageProps) {
  const { language } = useLanguage();
  const copy = SUPER_ADMIN_COPY[language];
  const { statusOverrides, assignmentOverrides } = useSuperAdminDemoStore();

  useDocumentTitle(copy.directoryPageTitle);

  const [query, setQuery] = useState<AdminDirectoryQuery>(DEFAULT_ADMIN_DIRECTORY_QUERY);
  const [liveAdmins, setLiveAdmins] = useState<readonly DemoAdminDirectoryRecord[] | null>(null);

  useEffect(() => {
    let active = true;
    superAdminApi
      .getAdmins()
      .then((res) => {
        if (active && res.success && res.data && Array.isArray(res.data.items) && res.data.items.length > 0) {
          const mapped: DemoAdminDirectoryRecord[] = res.data.items.map((item) => ({
            id: item._id || item.adminCode || 'ADM-01',
            adminCode: item.adminCode || 'ADM-01',
            displayName: item.displayName || 'Administrator',
            demoEmail: item.email || `${item.adminCode}@carenest.invalid`,
            demoContactNumber: '+91 90000 00000',
            status: item.status === 'active' ? 'active' : 'inactive',
            createdAt: item.createdAt || new Date().toISOString(),
            assignedState: 'Delhi',
            assignedDistrict: (Array.isArray(item.assignedDistricts) ? item.assignedDistricts[0] : typeof item.assignedDistricts === 'string' ? item.assignedDistricts.split(' ')[0] : null) || 'Central Delhi',
            assignedSchemeIds: Array.isArray(item.assignedSchemes) ? item.assignedSchemes : typeof item.assignedSchemes === 'string' && item.assignedSchemes ? item.assignedSchemes.split(' ') : [],
            assignedSchemeLabels: {},
            isDemoRecord: true as const,
          }));
          setLiveAdmins(mapped);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const effectiveAdmins = liveAdmins ?? admins;

  const result = useMemo(
    () => queryAdminDirectory(effectiveAdmins, statusOverrides, query),
    [effectiveAdmins, statusOverrides, query],
  );

  const effectiveAssignmentMap = useMemo(() => {
    const resolved = resolveAllEffectiveAdminAssignments(
      effectiveAdmins,
      statusOverrides,
      assignmentOverrides,
    );
    return new Map(resolved.map((item) => [item.adminId, item]));
  }, [effectiveAdmins, statusOverrides, assignmentOverrides]);

  const statusOptions: readonly SelectOption[] = useMemo(
    () => [
      { value: 'all', label: copy.allStatusesOption },
      { value: 'active', label: copy.statusLabels.active },
      { value: 'inactive', label: copy.statusLabels.inactive },
    ],
    [copy.allStatusesOption, copy.statusLabels],
  );

  const sortOptions: readonly SelectOption[] = useMemo(
    () => [
      { value: 'displayName', label: copy.sortOptions.displayName },
      { value: 'createdAt', label: copy.sortOptions.createdAt },
      { value: 'status', label: copy.sortOptions.status },
    ],
    [copy.sortOptions],
  );

  const hasActiveFilters = query.search.trim().length > 0 || query.status !== 'all';

  function updateQuery(patch: Partial<AdminDirectoryQuery>, resetPage = true): void {
    setQuery((prev) => ({
      ...prev,
      ...patch,
      page: resetPage ? 1 : (patch.page ?? prev.page),
    }));
  }

  function handleClearFilters(): void {
    setQuery((prev) => ({
      ...DEFAULT_ADMIN_DIRECTORY_QUERY,
      sortBy: prev.sortBy,
      sortDir: prev.sortDir,
    }));
  }

  return (
    <div className="space-y-6">
      <Section
        eyebrow={copy.directoryEyebrow}
        title={copy.directoryHeading}
        headingLevel="h1"
        description={copy.directorySubtitle}
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="warning" size="sm">
            {copy.detailDemoBadge}
          </Badge>
        </div>
      </Section>

      <Alert variant="warning" title={copy.directoryDemoNoticeTitle}>
        {copy.directoryDemoNoticeBody}
      </Alert>

      {result.totalAdminsCount === 0 ? (
        <EmptyState
          title={copy.emptyDirectoryTitle}
          description={copy.emptyDirectoryDescription}
        />
      ) : (
        <>
          <Card padding="md" className="space-y-4 border-border-strong border-t-4 border-t-brand-700">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="md:col-span-5">
                <Input
                  id="super-admin-search"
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
                  id="super-admin-status-filter"
                  label={copy.statusFilterLabel}
                  value={query.status}
                  onChange={(event) =>
                    updateQuery({ status: event.target.value as AdminDirectoryStatusFilter })
                  }
                  options={statusOptions}
                />
              </div>

              <div className="md:col-span-2">
                <Select
                  id="super-admin-sort-by"
                  label={copy.sortByLabel}
                  value={query.sortBy}
                  onChange={(event) =>
                    updateQuery({ sortBy: event.target.value as AdminDirectorySortField })
                  }
                  options={sortOptions}
                />
              </div>

              <div className="flex flex-col justify-end md:col-span-2">
                <span className="mb-1.5 text-sm font-medium text-ink-primary">
                  {copy.sortOrderLabel}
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
                  {query.sortDir === 'asc' ? copy.sortAsc : copy.sortDesc}
                </Button>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex flex-wrap items-center justify-end border-t border-border-default pt-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleClearFilters}
                  leftIcon={<FilterX className="h-4 w-4" />}
                >
                  {copy.clearAllFilters}
                </Button>
              </div>
            )}
          </Card>

          <p role="status" aria-live="polite" className="text-sm text-ink-secondary">
            {result.totalFilteredCount > 0
              ? copy.resultsSummary(
                  result.startIndex,
                  result.endIndex,
                  result.totalFilteredCount,
                  result.totalAdminsCount,
                )
              : copy.zeroResultsSummary(result.totalAdminsCount)}
          </p>

          {result.items.length === 0 ? (
            <EmptyState
              title={copy.emptyMatchesTitle}
              description={copy.emptyMatchesDescription}
              action={
                hasActiveFilters ? (
                  <Button variant="outline" onClick={handleClearFilters}>
                    {copy.clearAllFilters}
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              {/* Mobile Cards (< md) */}
              <ul className="space-y-3 md:hidden">
                {result.items.map((admin) => (
                  <li key={admin.id}>
                    <Card padding="md" className="space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-sm font-semibold text-ink-primary">
                            {admin.adminCode}
                          </p>
                          <p className="mt-0.5 text-sm font-medium text-ink-secondary">
                            {admin.displayName}
                          </p>
                        </div>
                        <Badge
                          variant={admin.status === 'active' ? 'success' : 'neutral'}
                          size="sm"
                          dot
                        >
                          {copy.statusLabels[admin.status]}
                        </Badge>
                      </div>

                      <dl className="space-y-1 text-xs text-ink-secondary">
                        <div className="flex justify-between gap-2">
                          <dt className="text-ink-muted">{copy.columns.demoEmail}:</dt>
                          <dd className="truncate font-mono text-ink-primary">{admin.demoEmail}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-ink-muted">{copy.columns.assignmentSummary}:</dt>
                          <dd className="text-right text-ink-primary">
                            {(() => {
                              const eff = effectiveAssignmentMap.get(admin.id);
                              if (!eff || !eff.hasAssignments) {
                                return copy.unavailableValue;
                              }
                              const distSummary = eff.districts
                                .map((d) =>
                                  language === 'hi' ? d.districtLabelHi : d.districtLabelEn,
                                )
                                .join(', ');
                              return `${distSummary || '—'} (${eff.schemes.length})`;
                            })()}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-ink-muted">{copy.columns.createdAt}:</dt>
                          <dd>{formatDate(admin.createdAt, language)}</dd>
                        </div>
                      </dl>

                      <Link
                        to={`/super-admin/admins/${admin.id}`}
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-brand-700 bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800 hover:bg-brand-100"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                        <span>{copy.viewDetailsButton}</span>
                      </Link>
                    </Card>
                  </li>
                ))}
              </ul>

              {/* Desktop Table (md+) */}
              <Card padding="none" className="hidden overflow-hidden border-border-strong md:block">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="border-b-2 border-accent-saffron bg-brand-700 text-xs font-semibold uppercase tracking-wide text-ink-inverse">
                      <tr>
                        <th scope="col" className="px-4 py-3">
                          {copy.columns.adminCode}
                        </th>
                        <th scope="col" className="px-4 py-3">
                          {copy.columns.displayName}
                        </th>
                        <th scope="col" className="px-4 py-3">
                          {copy.columns.demoEmail}
                        </th>
                        <th scope="col" className="px-4 py-3">
                          {copy.columns.status}
                        </th>
                        <th scope="col" className="px-4 py-3">
                          {copy.columns.assignmentSummary}
                        </th>
                        <th scope="col" className="px-4 py-3">
                          {copy.columns.createdAt}
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                          {copy.columns.action}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-default bg-surface-card">
                      {result.items.map((admin) => (
                        <tr key={admin.id} className="hover:bg-surface-subtle/60">
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-ink-primary whitespace-nowrap">
                            {admin.adminCode}
                          </td>
                          <td className="px-4 py-3 font-medium text-ink-primary whitespace-nowrap">
                            {admin.displayName}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-ink-secondary whitespace-nowrap">
                            {admin.demoEmail}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <Badge
                              variant={admin.status === 'active' ? 'success' : 'neutral'}
                              size="sm"
                              dot
                            >
                              {copy.statusLabels[admin.status]}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-xs text-ink-secondary">
                            {(() => {
                              const eff = effectiveAssignmentMap.get(admin.id);
                              if (!eff || !eff.hasAssignments) {
                                return copy.unavailableValue;
                              }
                              const distSummary = eff.districts
                                .map((d) =>
                                  language === 'hi' ? d.districtLabelHi : d.districtLabelEn,
                                )
                                .join(', ');
                              const schemeSummary = eff.schemes.map((s) => s.schemeId).join(', ');
                              return `${distSummary || '—'} · ${schemeSummary || '—'}`;
                            })()}
                          </td>
                          <td className="px-4 py-3 text-xs text-ink-secondary whitespace-nowrap">
                            {formatDate(admin.createdAt, language)}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <Link
                              to={`/super-admin/admins/${admin.id}`}
                              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-card px-3 py-1.5 text-xs font-semibold text-brand-800 hover:bg-brand-50"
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
    </div>
  );
}
