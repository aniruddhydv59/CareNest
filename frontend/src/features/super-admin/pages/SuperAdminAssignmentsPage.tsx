import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { superAdminApi } from '@/services/api';
import {
  AlertTriangle,
  CheckCircle2,
  FilterX,
  Layers,
  MapPin,
  Plus,
  Search,
  Settings2,
  UserCheck,
  UserMinus,
  Users,
  X,
} from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LoadingState,
  Section,
  Select,
} from '@/components';
import type { SelectOption } from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { AdminAssignmentManager } from '../components/AdminAssignmentManager';
import { useSuperAdminDemoStore } from '../context/superAdminDemoStoreContext';
import { SUPER_ADMIN_ASSIGNMENT_COPY } from '../data/superAdminAssignmentCopy';
import type {
  ApprovedAssignableScheme,
  AssignmentOverviewFilterQuery,
} from '../data/superAdminAssignmentModel';
import {
  computePlatformAssignmentOverview,
  DEFAULT_ASSIGNMENT_OVERVIEW_FILTER,
  filterResponsibilityMatrix,
} from '../data/superAdminAssignmentUtils';
import { SUPER_ADMIN_COPY } from '../data/superAdminCopy';
import type { DemoAdminDirectoryRecord } from '../data/superAdminModel';

export interface SuperAdminAssignmentsPageProps {
  readonly admins?: readonly DemoAdminDirectoryRecord[];
}

const DEFAULT_LIVE_SCHEMES: readonly ApprovedAssignableScheme[] = [
  {
    schemeId: 'SBY-FREE-5L',
    labelEn: '5 lakh free insurance plan for 2 years',
    labelHi: '5 लाख मुफ्त बीमा योजना (2 वर्ष के लिए)',
    source: 'owner_approved_registry',
    isDemoRecord: true,
  },
];

type SchemeCategory =
  | 'preventive_care'
  | 'maternal_child'
  | 'senior_support'
  | 'chronic_care'
  | 'rural_access';

/**
 * Phase 5.6 Platform-Wide Assignment Overview & Management Page (`/super-admin/assignments`).
 * Computes all totals, District/Scheme distributions, and District + Scheme responsibility matrix
 * dynamically from the in-memory Super Admin store without browser storage persistence.
 */
export function SuperAdminAssignmentsPage({
  admins = [],
}: SuperAdminAssignmentsPageProps) {
  const { language } = useLanguage();
  const copy = SUPER_ADMIN_ASSIGNMENT_COPY[language];
  const superAdminCopy = SUPER_ADMIN_COPY[language];
  const { statusOverrides, assignmentOverrides } = useSuperAdminDemoStore();

  useDocumentTitle(copy.pageTitle);

  const [isLoadingLive, setIsLoadingLive] = useState(true);
  const [liveAdmins, setLiveAdmins] = useState<readonly DemoAdminDirectoryRecord[] | null>(null);
  const [liveSchemes, setLiveSchemes] =
    useState<readonly ApprovedAssignableScheme[]>(DEFAULT_LIVE_SCHEMES);
  const [showAddScheme, setShowAddScheme] = useState(false);
  const [schemeCode, setSchemeCode] = useState('');
  const [schemeName, setSchemeName] = useState('');
  const [schemeCategory, setSchemeCategory] = useState<SchemeCategory>('preventive_care');
  const [schemeCap, setSchemeCap] = useState('500000');
  const [schemeSummary, setSchemeSummary] = useState('');
  const [schemeSubmitting, setSchemeSubmitting] = useState(false);
  const [schemeFeedback, setSchemeFeedback] = useState<{
    variant: 'success' | 'danger';
    message: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    superAdminApi
      .getSchemes()
      .then((res) => {
        if (active && res.success && res.data && Array.isArray(res.data.items)) {
          const mapped: ApprovedAssignableScheme[] = res.data.items.map((item) => ({
            schemeId: item.schemeId,
            labelEn: item.schemeName,
            labelHi: item.schemeName,
            source: 'owner_approved_registry',
            isDemoRecord: true,
          }));
          const merged = [...DEFAULT_LIVE_SCHEMES];
          for (const item of mapped) {
            if (!merged.some((existing) => existing.schemeId === item.schemeId)) {
              merged.push(item);
            }
          }
          setLiveSchemes(merged);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoadingLive(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreateScheme(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    const trimmedCode = schemeCode.trim().toUpperCase();
    const trimmedName = schemeName.trim();
    if (!trimmedCode || !trimmedName) {
      setSchemeFeedback({
        variant: 'danger',
        message:
          language === 'hi'
            ? 'कृपया स्कीम कोड और स्कीम का नाम दोनों दर्ज करें।'
            : 'Please enter both a Scheme Code and a Scheme Name.',
      });
      return;
    }

    setSchemeSubmitting(true);
    setSchemeFeedback(null);
    const numericCap = Number(schemeCap);
    const res = await superAdminApi.createScheme({
      code: trimmedCode,
      name: trimmedName,
      category: schemeCategory,
      ...(schemeSummary.trim() ? { summary: schemeSummary.trim() } : {}),
      ...(Number.isFinite(numericCap) && numericCap >= 0
        ? { indicativeBenefitCapInr: numericCap }
        : {}),
    });
    setSchemeSubmitting(false);

    if (!res.success || !res.data) {
      setSchemeFeedback({
        variant: 'danger',
        message:
          res.error ||
          (language === 'hi'
            ? 'स्कीम सहेजने में त्रुटि हुई।'
            : 'Failed to create scheme.'),
      });
      return;
    }

    const created: ApprovedAssignableScheme = {
      schemeId: res.data.schemeId,
      labelEn: res.data.schemeName,
      labelHi: res.data.schemeName,
      source: 'owner_approved_registry',
      isDemoRecord: true,
    };
    setLiveSchemes((prev) =>
      prev.some((s) => s.schemeId === created.schemeId) ? prev : [...prev, created],
    );
    setSchemeCode('');
    setSchemeName('');
    setSchemeSummary('');
    setSchemeCap('500000');
    setShowAddScheme(false);
    setSchemeFeedback({
      variant: 'success',
      message:
        language === 'hi'
          ? `नई स्कीम "${created.labelHi}" (${created.schemeId}) जोड़ दी गई है।`
          : `Added scheme "${created.labelEn}" (${created.schemeId}) to Approved Schemes.`,
    });
  }

  useEffect(() => {
    let active = true;
    superAdminApi
      .getAdmins()
      .then((res) => {
        if (active && res.success && res.data && Array.isArray(res.data.items) && res.data.items.length > 0) {
          const mapped: DemoAdminDirectoryRecord[] = res.data.items.map((item) => {
            const rawDistrict =
              (Array.isArray(item.assignedDistricts)
                ? item.assignedDistricts[0]
                : typeof item.assignedDistricts === 'string'
                  ? item.assignedDistricts.split(' ')[0]
                  : null) || 'Central Delhi';
            const normalizedDistrict = rawDistrict
              .replace(/_/g, ' ')
              .replace(/\b\w/g, (c) => c.toUpperCase());
            return {
              id: item._id || item.adminCode || 'ADM-01',
              adminCode: item.adminCode || 'ADM-01',
              displayName: item.displayName || 'Administrator',
              email: item.email || `${item.adminCode}@swasthbharatyojna.com`,
              contactNumber: '+91 90000 00000',
              status: item.status === 'active' ? 'active' : 'inactive',
              createdAt: item.createdAt || new Date().toISOString(),
              assignedState: 'Delhi',
              assignedDistrict: normalizedDistrict,
              assignedSchemeIds: Array.isArray(item.assignedSchemes)
                ? item.assignedSchemes
                : typeof item.assignedSchemes === 'string' && item.assignedSchemes
                  ? item.assignedSchemes.split(' ')
                  : [],
              assignedSchemeLabels: {},
              isDemoRecord: true as const,
            };
          });
          setLiveAdmins(mapped);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoadingLive(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const effectiveAdmins = liveAdmins ?? admins;

  const overview = useMemo(
    () => computePlatformAssignmentOverview(effectiveAdmins, statusOverrides, assignmentOverrides),
    [effectiveAdmins, statusOverrides, assignmentOverrides],
  );

  const [filterQuery, setFilterQuery] = useState<AssignmentOverviewFilterQuery>(
    DEFAULT_ASSIGNMENT_OVERVIEW_FILTER,
  );
  const [selectedQuickAdminId, setSelectedQuickAdminId] = useState<string>(
    effectiveAdmins[0]?.id ?? '',
  );

  const filteredMatrix = useMemo(
    () => filterResponsibilityMatrix(overview.responsibilityMatrix, filterQuery),
    [overview.responsibilityMatrix, filterQuery],
  );

  const adminFilterOptions: readonly SelectOption[] = useMemo(
    () => [
      { value: 'all', label: copy.allAdminsOption },
      ...overview.effectiveAssignments.map((entry) => ({
        value: entry.adminId,
        label: `${entry.adminCode} — ${entry.displayName}`,
      })),
    ],
    [overview.effectiveAssignments, copy.allAdminsOption],
  );

  const districtFilterOptions: readonly SelectOption[] = useMemo(
    () => [
      { value: 'all', label: copy.allDistrictsOption },
      ...overview.districtDistribution.map((item) => ({
        value: item.districtCode,
        label:
          language === 'hi'
            ? `${item.districtLabelHi}, ${item.stateLabelHi}`
            : `${item.districtLabelEn}, ${item.stateLabelEn}`,
      })),
    ],
    [overview.districtDistribution, copy.allDistrictsOption, language],
  );

  const schemeFilterOptions: readonly SelectOption[] = useMemo(
    () => [
      { value: 'all', label: copy.allSchemesOption },
      ...overview.schemeDistribution.map((item) => ({
        value: item.schemeId,
        label: `${item.schemeId} — ${language === 'hi' ? item.labelHi : item.labelEn}`,
      })),
    ],
    [overview.schemeDistribution, copy.allSchemesOption, language],
  );

  const quickAdminOptions: readonly SelectOption[] = useMemo(
    () => [
      { value: '', label: copy.selectAdminPlaceholder },
      ...overview.effectiveAssignments.map((entry) => ({
        value: entry.adminId,
        label: `${entry.adminCode} — ${entry.displayName} (${superAdminCopy.statusLabels[entry.status]})`,
      })),
    ],
    [overview.effectiveAssignments, copy.selectAdminPlaceholder, superAdminCopy.statusLabels],
  );

  const hasActiveFilters =
    filterQuery.search.trim().length > 0 ||
    filterQuery.adminId !== 'all' ||
    filterQuery.districtCode !== 'all' ||
    filterQuery.schemeId !== 'all' ||
    filterQuery.conflictsOnly;

  return (
    <div className="space-y-6">
      <Section
        eyebrow={copy.eyebrow}
        title={copy.heading}
        headingLevel="h1"
        description={copy.subtitle}
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/super-admin/admins"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong bg-surface-subtle px-4 py-2 text-sm font-semibold text-brand-800 hover:bg-brand-50"
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>{superAdminCopy.manageAdminsLink}</span>
          </Link>
        </div>
      </Section>

      {isLoadingLive && overview.totalAdmins === 0 ? (
        <LoadingState />
      ) : overview.totalAdmins === 0 ? (
        <EmptyState
          title={copy.emptyOverviewTitle}
          description={copy.emptyOverviewDescription}
        />
      ) : (
        <>
          {/* Platform-Wide Assignment Summary Metrics */}
          <Section
            title={copy.metricsHeading}
            description={copy.metricsDescription}
            headingLevel="h2"
            surface="card"
            spacing="md"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-border-strong border-t-4 border-t-brand-700 bg-surface-subtle p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <Users className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                  <span>{copy.metrics.totalAdmins}</span>
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-ink-primary tabular-nums">{overview.totalAdmins}</p>
              </div>

              <div className="rounded-lg border border-border-strong border-t-4 border-t-brand-700 bg-surface-subtle p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <UserCheck className="h-3.5 w-3.5 text-status-success-text" aria-hidden="true" />
                  <span>{copy.metrics.activeAdmins}</span>
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-ink-primary tabular-nums">{overview.activeAdmins}</p>
              </div>

              <div className="rounded-lg border border-border-strong border-t-4 border-t-brand-700 bg-surface-subtle p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <UserMinus className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                  <span>{copy.metrics.inactiveAdmins}</span>
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-ink-primary tabular-nums">
                  {overview.inactiveAdmins}
                </p>
              </div>

              <div className="rounded-lg border border-border-strong border-t-4 border-t-brand-700 bg-surface-subtle p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <MapPin className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                  <span>{copy.metrics.totalAssignedDistricts}</span>
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-ink-primary tabular-nums">
                  {overview.totalAssignedDistricts}
                </p>
              </div>

              <div className="rounded-lg border border-border-strong border-t-4 border-t-brand-700 bg-surface-subtle p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <Layers className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                  <span>{copy.metrics.totalAssignedSchemes}</span>
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-ink-primary tabular-nums">
                  {overview.totalAssignedSchemes}
                </p>
              </div>

              <div className="rounded-lg border border-border-strong border-t-4 border-t-brand-700 bg-surface-subtle p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-status-success-text"
                    aria-hidden="true"
                  />
                  <span>{copy.metrics.adminsWithAssignments}</span>
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-ink-primary tabular-nums">
                  {overview.adminsWithAssignments}
                </p>
              </div>

              <div className="rounded-lg border border-border-strong border-t-4 border-t-brand-700 bg-surface-subtle p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <Users className="h-3.5 w-3.5 text-status-warning-text" aria-hidden="true" />
                  <span>{copy.metrics.adminsWithoutAssignments}</span>
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-ink-primary tabular-nums">
                  {overview.adminsWithoutAssignments}
                </p>
              </div>

              <div className="rounded-lg border border-border-strong border-t-4 border-t-brand-700 bg-surface-subtle p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <AlertTriangle
                    className="h-3.5 w-3.5 text-status-warning-text"
                    aria-hidden="true"
                  />
                  <span>{copy.metrics.overlappingCombinations}</span>
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-ink-primary tabular-nums">
                  {overview.overlappingCombinationsCount}
                </p>
              </div>
            </div>
          </Section>

          {/* Distribution by District & Distribution by Scheme */}
          <Section
            title={copy.distributionHeading}
            description={copy.distributionDescription}
            headingLevel="h2"
            surface="card"
            spacing="md"
          >
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Card padding="md" className="space-y-3">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
                  <MapPin className="h-4 w-4 text-brand-700" aria-hidden="true" />
                  <span>{copy.districtDistributionTitle}</span>
                </h3>
                {overview.districtDistribution.length === 0 ? (
                  <p className="text-xs text-ink-muted">{copy.emptyDistribution}</p>
                ) : (
                  <ul className="space-y-2">
                    {overview.districtDistribution.map((item) => (
                      <li
                        key={item.districtCode}
                        className="rounded-lg border border-border-default bg-surface-subtle p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-medium text-ink-primary">
                            {language === 'hi'
                              ? `${item.districtLabelHi}, ${item.stateLabelHi}`
                              : `${item.districtLabelEn}, ${item.stateLabelEn}`}
                          </span>
                          <Badge variant="brand" size="sm">
                            {copy.countAdmins(item.adminCount)}
                          </Badge>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {item.admins.map((admin) => (
                            <Link
                              key={admin.adminId}
                              to={`/super-admin/admins/${admin.adminId}`}
                              className="inline-flex min-h-8 items-center rounded-md border border-border-strong bg-surface-card px-2 py-0.5 font-mono text-xs font-semibold text-brand-800 hover:bg-brand-50"
                            >
                              {admin.adminCode}
                            </Link>
                          ))}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card padding="md" className="space-y-3">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
                  <Layers className="h-4 w-4 text-brand-700" aria-hidden="true" />
                  <span>{copy.schemeDistributionTitle}</span>
                </h3>
                {overview.schemeDistribution.length === 0 ? (
                  <p className="text-xs text-ink-muted">{copy.emptyDistribution}</p>
                ) : (
                  <ul className="space-y-2">
                    {overview.schemeDistribution.map((item) => (
                      <li
                        key={item.schemeId}
                        className="rounded-lg border border-border-default bg-surface-subtle p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-ink-primary">
                              {language === 'hi' ? item.labelHi : item.labelEn}
                            </p>
                            <p className="font-mono text-xs text-ink-muted">{item.schemeId}</p>
                          </div>
                          <Badge variant="brand" size="sm">
                            {copy.countAdmins(item.adminCount)}
                          </Badge>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {item.admins.map((admin) => (
                            <Link
                              key={admin.adminId}
                              to={`/super-admin/admins/${admin.adminId}`}
                              className="inline-flex min-h-8 items-center rounded-md border border-border-strong bg-surface-card px-2 py-0.5 font-mono text-xs font-semibold text-brand-800 hover:bg-brand-50"
                            >
                              {admin.adminCode}
                            </Link>
                          ))}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </Section>

          {/* District + Scheme Responsibility Matrix */}
          <Section
            title={copy.matrixHeading}
            description={copy.matrixDescription}
            headingLevel="h2"
            surface="card"
            spacing="md"
          >
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                <div className="md:col-span-4">
                  <Input
                    id="assignment-matrix-search"
                    label={copy.searchLabel}
                    type="search"
                    value={filterQuery.search}
                    onChange={(event) =>
                      setFilterQuery((prev) => ({ ...prev, search: event.target.value }))
                    }
                    placeholder={copy.searchPlaceholder}
                    leftIcon={<Search className="h-4 w-4" />}
                    rightAddon={
                      filterQuery.search.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => setFilterQuery((prev) => ({ ...prev, search: '' }))}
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
                    id="assignment-filter-admin"
                    label={copy.adminFilterLabel}
                    value={filterQuery.adminId}
                    onChange={(event) =>
                      setFilterQuery((prev) => ({ ...prev, adminId: event.target.value }))
                    }
                    options={adminFilterOptions}
                  />
                </div>

                <div className="md:col-span-2">
                  <Select
                    id="assignment-filter-district"
                    label={copy.districtFilterLabel}
                    value={filterQuery.districtCode}
                    onChange={(event) =>
                      setFilterQuery((prev) => ({ ...prev, districtCode: event.target.value }))
                    }
                    options={districtFilterOptions}
                  />
                </div>

                <div className="md:col-span-3">
                  <Select
                    id="assignment-filter-scheme"
                    label={copy.schemeFilterLabel}
                    value={filterQuery.schemeId}
                    onChange={(event) =>
                      setFilterQuery((prev) => ({ ...prev, schemeId: event.target.value }))
                    }
                    options={schemeFilterOptions}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-default pt-3">
                <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm text-ink-primary">
                  <input
                    type="checkbox"
                    checked={filterQuery.conflictsOnly}
                    onChange={(event) =>
                      setFilterQuery((prev) => ({ ...prev, conflictsOnly: event.target.checked }))
                    }
                    className="h-4 w-4 rounded border-border-control text-brand-700 focus:ring-2 focus:ring-brand-600"
                  />
                  <span>{copy.conflictsOnlyLabel}</span>
                </label>

                {hasActiveFilters && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setFilterQuery(DEFAULT_ASSIGNMENT_OVERVIEW_FILTER)}
                    leftIcon={<FilterX className="h-4 w-4" />}
                  >
                    {copy.clearFiltersButton}
                  </Button>
                )}
              </div>

              <p role="status" aria-live="polite" className="text-xs text-ink-secondary">
                {copy.matrixSummary(filteredMatrix.length, overview.responsibilityMatrix.length)}
              </p>

              {filteredMatrix.length === 0 ? (
                <EmptyState
                  title={copy.emptyMatrixTitle}
                  description={copy.emptyMatrixDescription}
                  action={
                    hasActiveFilters ? (
                      <Button
                        variant="outline"
                        onClick={() => setFilterQuery(DEFAULT_ASSIGNMENT_OVERVIEW_FILTER)}
                      >
                        {copy.clearFiltersButton}
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                <>
                  {/* Mobile Cards (< md) */}
                  <ul className="space-y-3 md:hidden">
                    {filteredMatrix.map((row) => (
                      <li key={row.combinationKey}>
                        <Card padding="md" className="space-y-2.5">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-ink-primary">
                                {language === 'hi'
                                  ? `${row.districtLabelHi}, ${row.stateLabelHi}`
                                  : `${row.districtLabelEn}, ${row.stateLabelEn}`}
                              </p>
                              <p className="text-xs text-ink-secondary">
                                <span className="font-mono">{row.schemeId}</span> ·{' '}
                                {language === 'hi' ? row.schemeLabelHi : row.schemeLabelEn}
                              </p>
                            </div>
                            <Badge variant={row.hasConflict ? 'warning' : 'success'} size="sm">
                              {row.hasConflict ? copy.conflictBadge : copy.clearScopeBadge}
                            </Badge>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {row.assignedAdmins.map((admin) => (
                              <Link
                                key={admin.adminId}
                                to={`/super-admin/admins/${admin.adminId}`}
                                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-subtle px-2.5 py-1 text-xs font-semibold text-brand-800 hover:bg-brand-50"
                              >
                                <span className="font-mono">{admin.adminCode}</span>
                                <span>({superAdminCopy.statusLabels[admin.status]})</span>
                              </Link>
                            ))}
                          </div>
                        </Card>
                      </li>
                    ))}
                  </ul>

                  {/* Desktop Table (md+) */}
                  <div className="hidden overflow-x-auto rounded-lg border border-border-strong md:block">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead className="border-b-2 border-accent-saffron bg-brand-700 text-xs font-semibold uppercase tracking-wide text-ink-inverse">
                        <tr>
                          <th scope="col" className="px-4 py-3">
                            {copy.columns.district}
                          </th>
                          <th scope="col" className="px-4 py-3">
                            {copy.columns.scheme}
                          </th>
                          <th scope="col" className="px-4 py-3">
                            {copy.columns.responsibleAdmins}
                          </th>
                          <th scope="col" className="px-4 py-3">
                            {copy.columns.status}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-default bg-surface-card">
                        {filteredMatrix.map((row) => (
                          <tr key={row.combinationKey} className="hover:bg-surface-subtle/60">
                            <td className="px-4 py-3 font-medium text-ink-primary whitespace-nowrap">
                              {language === 'hi'
                                ? `${row.districtLabelHi}, ${row.stateLabelHi}`
                                : `${row.districtLabelEn}, ${row.stateLabelEn}`}
                              <div className="font-mono text-xs text-ink-muted">
                                {row.districtCode}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-xs text-ink-secondary">
                              <div className="font-medium text-ink-primary">
                                {language === 'hi' ? row.schemeLabelHi : row.schemeLabelEn}
                              </div>
                              <div className="font-mono text-ink-muted">{row.schemeId}</div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-1.5">
                                {row.assignedAdmins.map((admin) => (
                                  <Link
                                    key={admin.adminId}
                                    to={`/super-admin/admins/${admin.adminId}`}
                                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-subtle px-2.5 py-1 text-xs font-semibold text-brand-800 hover:bg-brand-50"
                                  >
                                    <span className="font-mono">{admin.adminCode}</span>
                                    <span className="text-ink-secondary">
                                      ({superAdminCopy.statusLabels[admin.status]})
                                    </span>
                                  </Link>
                                ))}
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <Badge
                                variant={row.hasConflict ? 'warning' : 'success'}
                                size="sm"
                                icon={
                                  row.hasConflict ? (
                                    <AlertTriangle className="h-3 w-3" />
                                  ) : undefined
                                }
                              >
                                {row.hasConflict ? copy.conflictBadge : copy.clearScopeBadge}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </Section>

          {/* Admin Assignment Roster */}
          <Section
            title={copy.adminRosterHeading}
            description={copy.adminRosterDescription}
            headingLevel="h2"
            surface="card"
            spacing="md"
          >
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {overview.effectiveAssignments.map((entry) => (
                <li
                  key={entry.adminId}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border-default bg-surface-subtle p-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-semibold text-ink-muted">
                          {entry.adminCode}
                        </p>
                        <p className="text-sm font-semibold text-ink-primary">
                          {entry.displayName}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge
                          variant={entry.status === 'active' ? 'success' : 'neutral'}
                          size="sm"
                          dot
                        >
                          {superAdminCopy.statusLabels[entry.status]}
                        </Badge>
                        {entry.hasAssignments && !entry.hasActiveScopeCoverage && (
                          <Badge variant="warning" size="sm">
                            {copy.incompleteScopeBadge}
                          </Badge>
                        )}
                      </div>
                    </div>

                    {!entry.hasAssignments ? (
                      <p className="text-xs italic text-ink-muted">{copy.noAssignmentsLabel}</p>
                    ) : (
                      <div className="space-y-1 text-xs text-ink-secondary">
                        <p>
                          <strong>{copy.currentDistrictsHeading}:</strong>{' '}
                          {entry.districts.length > 0
                            ? entry.districts
                                .map((d) =>
                                  language === 'hi' ? d.districtLabelHi : d.districtLabelEn,
                                )
                                .join(', ')
                            : copy.noDistrictsAssigned}
                        </p>
                        <p>
                          <strong>{copy.currentSchemesHeading}:</strong>{' '}
                          {entry.schemes.length > 0
                            ? entry.schemes.map((s) => s.schemeId).join(', ')
                            : copy.noSchemesAssigned}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Link
                      to={`/super-admin/admins/${entry.adminId}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-card px-3 py-1.5 text-xs font-semibold text-brand-800 hover:bg-brand-50"
                    >
                      <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.manageAssignmentLink}</span>
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </Section>

          {/* Quick Inline Admin Assignment Editor */}
          <Section
            title={copy.quickManageHeading}
            description={copy.quickManageDescription}
            headingLevel="h2"
            surface="card"
            spacing="md"
            actions={
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => setShowAddScheme((prev) => !prev)}
              >
                {language === 'hi' ? 'नई स्कीम / प्लान जोड़ें' : 'Add Scheme / Plan'}
              </Button>
            }
          >
            <div className="space-y-4">
              {schemeFeedback && (
                <Alert
                  variant={schemeFeedback.variant}
                  onDismiss={() => setSchemeFeedback(null)}
                >
                  {schemeFeedback.message}
                </Alert>
              )}

              {showAddScheme && (
                <form
                  onSubmit={handleCreateScheme}
                  className="space-y-3 rounded-xl border border-border-strong bg-surface-subtle p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-ink-primary">
                      {language === 'hi'
                        ? 'नई स्वीकृत स्कीम / बीमा प्लान जोड़ें'
                        : 'Add New Approved Scheme / Plan'}
                    </h3>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAddScheme(false)}
                    >
                      {language === 'hi' ? 'बंद करें' : 'Close'}
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <Input
                      id="new-scheme-code"
                      label={language === 'hi' ? 'स्कीम कोड' : 'Scheme Code'}
                      placeholder="e.g. SBY-MAT-02"
                      value={schemeCode}
                      onChange={(e) => setSchemeCode(e.target.value)}
                      required
                    />
                    <Input
                      id="new-scheme-name"
                      label={language === 'hi' ? 'स्कीम / प्लान नाम' : 'Scheme / Plan Name'}
                      placeholder="e.g. Maternal Care Plus"
                      value={schemeName}
                      onChange={(e) => setSchemeName(e.target.value)}
                      required
                    />
                    <Select
                      id="new-scheme-category"
                      label={language === 'hi' ? 'श्रेणी' : 'Category'}
                      value={schemeCategory}
                      onChange={(e) => setSchemeCategory(e.target.value as SchemeCategory)}
                      options={[
                        { value: 'preventive_care', label: 'Preventive Care' },
                        { value: 'maternal_child', label: 'Maternal & Child Care' },
                        { value: 'senior_support', label: 'Senior Citizen Support' },
                        { value: 'chronic_care', label: 'Chronic Care' },
                        { value: 'rural_access', label: 'Rural Access' },
                      ]}
                    />
                    <Input
                      id="new-scheme-cap"
                      type="number"
                      min={0}
                      label={language === 'hi' ? 'कवरेज राशि (₹)' : 'Benefit Cap (₹)'}
                      value={schemeCap}
                      onChange={(e) => setSchemeCap(e.target.value)}
                    />
                  </div>
                  <Input
                    id="new-scheme-summary"
                    label={language === 'hi' ? 'संक्षिप्त विवरण (वैकल्पिक)' : 'Summary (Optional)'}
                    placeholder="Short description of scheme benefits..."
                    value={schemeSummary}
                    onChange={(e) => setSchemeSummary(e.target.value)}
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      isLoading={schemeSubmitting}
                    >
                      {language === 'hi' ? 'स्कीम सहेजें' : 'Save Scheme'}
                    </Button>
                  </div>
                </form>
              )}

              <div className="max-w-md">
                <Select
                  id="quick-manage-admin-select"
                  label={copy.selectAdminToManageLabel}
                  value={selectedQuickAdminId}
                  onChange={(event) => setSelectedQuickAdminId(event.target.value)}
                  options={quickAdminOptions}
                />
              </div>

              {selectedQuickAdminId && (
                <AdminAssignmentManager
                  adminId={selectedQuickAdminId}
                  admins={effectiveAdmins}
                  availableSchemes={liveSchemes}
                />
              )}
            </div>
          </Section>
        </>
      )}
    </div>
  );
}
