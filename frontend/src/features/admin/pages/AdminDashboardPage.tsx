import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileWarning,
  FolderClock,
  Lock,
  MapPin,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Card, EmptyState, ErrorState, LoadingState, Section } from '@/components';
import type { BadgeVariant } from '@/components';
import { useLanguage } from '@/context';
import type { SupportedLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { ADMIN_DASHBOARD_COPY } from '../data/adminDashboardCopy';
import { adminApi } from '@/services/api';
import { PaymentLimitControlSection } from '../components/PaymentLimitControlSection';
import {
  buildEffectiveLiveScope,
  mapApiApplicationToDemo,
} from '../data/adminLiveMapper';
import {
  computeAdminDashboardData,
  type AdminDashboardStatusBucketKey,
} from '../data/adminDashboardMetrics';
import type {
  AdminActivityEventType,
  AdminAssignmentScope,
  AdminDemoActivityEvent,
  AdminDemoApplication,
} from '../data/adminDashboardModel';
import {
  ADMIN_ASSIGNMENT_SCOPE,
} from '../data/mockAdminApplications';

export interface AdminDashboardPageProps {
  readonly scope?: AdminAssignmentScope | null;
  readonly applications?: readonly AdminDemoApplication[];
  readonly activityEvents?: readonly AdminDemoActivityEvent[];
}

const STATUS_BAR_COLORS: Record<AdminDashboardStatusBucketKey, string> = {
  pending: '#2563eb',
  under_review: '#0284c7',
  additional_documents_required: '#d97706',
  approved: '#15803d',
  rejected: '#b91c1c',
};

const STATUS_BADGE_VARIANTS: Record<AdminDashboardStatusBucketKey, BadgeVariant> = {
  pending: 'brand',
  under_review: 'info',
  additional_documents_required: 'warning',
  approved: 'success',
  rejected: 'danger',
};

const ACTIVITY_BADGE_VARIANTS: Record<AdminActivityEventType, BadgeVariant> = {
  application_submitted: 'brand',
  review_started: 'info',
  additional_documents_requested: 'warning',
  demo_status_updated: 'neutral',
};

function formatLocalizedDateTime(isoTimestamp: string, language: SupportedLanguage): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return isoTimestamp;
  }
  const locale = language === 'hi' ? 'hi-IN' : 'en-IN';
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(parsed);
}

function formatLocalizedDate(isoTimestamp: string, language: SupportedLanguage): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return isoTimestamp;
  }
  const locale = language === 'hi' ? 'hi-IN' : 'en-IN';
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(parsed);
}

/**
 * Phase 5.2 Admin Dashboard (`/admin/dashboard`).
 * Displays operational overview, status chart + accessible breakdown, additional documents required,
 * workload indicators, and recent demo activity strictly scoped to the Admin's District + Scheme.
 */
export function AdminDashboardPage({
  scope = ADMIN_ASSIGNMENT_SCOPE,
  applications = [],
  activityEvents = [],
}: AdminDashboardPageProps) {
  const { language } = useLanguage();
  const copy = ADMIN_DASHBOARD_COPY[language];

  useDocumentTitle(copy.pageTitle);

  const [isLoadingLive, setIsLoadingLive] = useState(true);
  const [liveApplications, setLiveApplications] = useState<AdminDemoApplication[] | null>(null);
  const [liveProfileScope, setLiveProfileScope] = useState<AdminAssignmentScope | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      adminApi.getProfile().then((res) => {
        if (!cancelled && res.success && res.data && res.data.id) {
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
        if (!cancelled && res.success && res.data?.items) {
          setLiveApplications(res.data.items.map(mapApiApplicationToDemo));
        }
      }),
    ]).finally(() => {
      if (!cancelled) setIsLoadingLive(false);
    });

    return () => {
      cancelled = true;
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

  const computed = useMemo(
    () => computeAdminDashboardData(effectiveApplications, activityEvents, effectiveScope),
    [effectiveApplications, activityEvents, effectiveScope],
  );

  const chartData = useMemo(
    () =>
      computed.statusBreakdown.map((item) => ({
        key: item.key,
        label: copy.statusLabels[item.key],
        count: item.count,
        percentage: item.percentage,
        fill: STATUS_BAR_COLORS[item.key],
      })),
    [computed.statusBreakdown, copy.statusLabels],
  );

  const assignedSchemeNames = useMemo(() => {
    if (!effectiveScope) {
      return [];
    }
    return effectiveScope.assignedSchemeIds.map((schemeId) => {
      const label = effectiveScope.assignedSchemeLabels[schemeId];
      if (!label) {
        return schemeId;
      }
      return language === 'hi' ? label.hi : label.en;
    });
  }, [language, effectiveScope]);

  return (
    <div className="space-y-6">
      {/* Page Header & Read-Only Assignment Scope */}
      <Section
        eyebrow={copy.eyebrow}
        title={copy.heading}
        headingLevel="h1"
        description={copy.subtitle}
        surface="card"
        spacing="lg"
      >
        {effectiveScope && computed.isScopeValid && (
          <div className="rounded-lg border border-border-strong border-l-4 border-l-brand-700 bg-surface-subtle p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                {copy.scopeLabel} · <span className="font-mono text-ink-primary">{effectiveScope.adminId}</span>
              </p>
              <Badge variant="neutral" size="sm" icon={<Lock className="h-3 w-3" />}>
                {copy.readOnlyScopeBadge}
              </Badge>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                <p className="text-xs text-ink-muted">{copy.assignedDistrictLabel}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
                  <MapPin className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                  <span className="truncate">
                    {effectiveScope.assignedDistrict}, {effectiveScope.assignedState}
                  </span>
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-xs text-ink-muted">{copy.assignedSchemesLabel}</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {assignedSchemeNames.map((schemeName) => (
                    <Badge key={schemeName} variant="brand" size="sm" className="max-w-full truncate">
                      {schemeName}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </Section>

      {/* Daily Payment Limit Control (always accessible when scope is valid) */}
      {computed.isScopeValid && <PaymentLimitControlSection />}

      {/* Invalid Scope or Empty Scoped Dataset States */}
      {isLoadingLive && applications.length === 0 ? (
        <LoadingState />
      ) : !computed.isScopeValid ? (
        <ErrorState title={copy.invalidScopeTitle} description={copy.invalidScopeDescription} />
      ) : computed.scopedApplications.length === 0 ? (
        <EmptyState title={copy.emptyDatasetTitle} description={copy.emptyDatasetDescription} />
      ) : (
        <>
          {/* Section A: Assigned Applications Overview */}
          <Section
            title={copy.overviewSectionTitle}
            description={copy.overviewSectionDescription}
            headingLevel="h2"
            surface="card"
            spacing="md"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Card padding="md" className="border-border-strong border-t-4 border-t-brand-700">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink-muted">{copy.metrics.totalAssigned}</p>
                    <p className="mt-2 font-mono text-2xl font-bold text-ink-primary tabular-nums">
                      {computed.overview.totalAssigned}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-200 bg-brand-50 text-brand-700">
                    <ClipboardList className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
              </Card>

              <Card padding="md" className="border-border-strong border-t-4 border-t-brand-700">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink-muted">{copy.metrics.pending}</p>
                    <p className="mt-2 font-mono text-2xl font-bold text-ink-primary tabular-nums">
                      {computed.overview.pending}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-200 bg-brand-50 text-brand-700">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
              </Card>

              <Card padding="md" className="border-border-strong border-t-4 border-t-brand-700">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink-muted">{copy.metrics.underReview}</p>
                    <p className="mt-2 font-mono text-2xl font-bold text-ink-primary tabular-nums">
                      {computed.overview.underReview}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-status-info-border bg-status-info-bg text-status-info-text">
                    <FolderClock className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
              </Card>

              <Card padding="md" className="border-border-strong border-t-4 border-t-brand-700">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink-muted">
                      {copy.metrics.additionalDocumentsRequired}
                    </p>
                    <p className="mt-2 font-mono text-2xl font-bold text-ink-primary tabular-nums">
                      {computed.overview.additionalDocumentsRequired}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-status-warning-border bg-status-warning-bg text-status-warning-text">
                    <FileWarning className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
              </Card>

              <Card padding="md" className="border-border-strong border-t-4 border-t-brand-700">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink-muted">{copy.metrics.approved}</p>
                    <p className="mt-2 font-mono text-2xl font-bold text-ink-primary tabular-nums">
                      {computed.overview.approved}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-status-success-border bg-status-success-bg text-status-success-text">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
              </Card>

              <Card padding="md" className="border-border-strong border-t-4 border-t-brand-700">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink-muted">{copy.metrics.rejected}</p>
                    <p className="mt-2 font-mono text-2xl font-bold text-ink-primary tabular-nums">
                      {computed.overview.rejected}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-status-danger-border bg-status-danger-bg text-status-danger-text">
                    <XCircle className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
              </Card>
            </div>
          </Section>

          {/* Section B: Application Status Summary (Chart + Accessible Text Breakdown) */}
          <Section
            title={copy.statusSummarySectionTitle}
            description={copy.statusSummarySectionDescription}
            headingLevel="h2"
            surface="card"
            spacing="md"
          >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div
                className="min-w-0 lg:col-span-7"
                role="img"
                aria-label={copy.statusChartAriaLabel}
              >
                <div className="h-[260px] w-full min-w-0 rounded-xl border border-border-default bg-surface-subtle p-3">
                  <ResponsiveContainer width="100%" height={232} minWidth={0}>
                    <BarChart
                      data={chartData}
                      margin={{ top: 12, right: 12, left: -16, bottom: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: '#475569' }}
                        interval={0}
                        tickLine={false}
                        axisLine={{ stroke: '#cbd5e1' }}
                        tickFormatter={(value: string) =>
                          value.length > 14 ? `${value.slice(0, 12)}…` : value
                        }
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 12, fill: '#475569' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        formatter={(value) => [copy.countUnit(Number(value ?? 0)), '']}
                        contentStyle={{
                          borderRadius: '0.75rem',
                          borderColor: '#cbd5e1',
                          fontSize: '0.875rem',
                        }}
                      />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={44}>
                        {chartData.map((entry) => (
                          <Cell key={entry.key} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="min-w-0 lg:col-span-5">
                <h3 className="text-sm font-semibold text-ink-primary">
                  {copy.statusBreakdownHeading}
                </h3>
                <ul className="mt-3 space-y-2.5" aria-label={copy.statusBreakdownHeading}>
                  {computed.statusBreakdown.map((item) => (
                    <li
                      key={item.key}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border-default bg-surface-base px-3 py-2"
                    >
                      <Badge variant={STATUS_BADGE_VARIANTS[item.key]} size="sm" dot>
                        {copy.statusLabels[item.key]}
                      </Badge>
                      <span className="text-sm font-semibold text-ink-primary whitespace-nowrap">
                        {item.count}{' '}
                        <span className="text-xs font-normal text-ink-muted">
                          ({item.percentage}%)
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Section>

          {/* Section C: Additional Documents Required (Read-Only Summary) */}
          <Section
            title={copy.additionalDocsSectionTitle}
            description={copy.additionalDocsSectionDescription}
            headingLevel="h2"
            surface="card"
            spacing="md"
          >
            <p className="mb-4 text-xs text-ink-muted">{copy.additionalDocsReadOnlyNote}</p>

            {computed.additionalDocumentsList.length === 0 ? (
              <p className="rounded-lg border border-border-default bg-surface-subtle p-4 text-sm text-ink-secondary">
                {copy.additionalDocsEmpty}
              </p>
            ) : (
              <>
                {/* Mobile Card List (prevents horizontal overflow at 320px–639px) */}
                <ul className="space-y-3 sm:hidden">
                  {computed.additionalDocumentsList.map((app) => (
                    <li
                      key={app.id}
                      className="rounded-xl border border-border-default bg-surface-subtle p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-sm font-semibold text-ink-primary">
                          {app.referenceId}
                        </span>
                        <Badge variant="warning" size="sm" dot>
                          {copy.additionalDocsBadge}
                        </Badge>
                      </div>
                      <p className="mt-2 text-sm text-ink-secondary">
                        {language === 'hi' ? app.schemeNameHi : app.schemeNameEn}
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">
                        {copy.columns.lastUpdated}: {formatLocalizedDate(app.lastUpdatedAt, language)}
                      </p>
                    </li>
                  ))}
                </ul>

                {/* Tablet & Desktop Table */}
                <div className="hidden overflow-x-auto rounded-md border border-border-strong sm:block">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="border-b-2 border-accent-saffron bg-brand-700 text-xs font-semibold uppercase tracking-wide text-ink-inverse">
                      <tr>
                        <th scope="col" className="px-4 py-3">
                          {copy.columns.referenceId}
                        </th>
                        <th scope="col" className="px-4 py-3">
                          {copy.columns.scheme}
                        </th>
                        <th scope="col" className="px-4 py-3">
                          {copy.columns.lastUpdated}
                        </th>
                        <th scope="col" className="px-4 py-3">
                          {copy.columns.status}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-default">
                      {computed.additionalDocumentsList.map((app) => (
                        <tr key={app.id}>
                          <td className="py-3 pr-4 font-mono font-semibold text-ink-primary whitespace-nowrap">
                            {app.referenceId}
                          </td>
                          <td className="px-4 py-3 text-ink-secondary">
                            {language === 'hi' ? app.schemeNameHi : app.schemeNameEn}
                          </td>
                          <td className="px-4 py-3 text-ink-secondary whitespace-nowrap">
                            {formatLocalizedDate(app.lastUpdatedAt, language)}
                          </td>
                          <td className="py-3 pl-4">
                            <Badge variant="warning" size="sm" dot>
                              {copy.additionalDocsBadge}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </Section>

          {/* Section D: Workload Summary */}
          <Section
            title={copy.workloadSectionTitle}
            description={copy.workloadSectionDescription}
            headingLevel="h2"
            surface="card"
            spacing="md"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card padding="md" className="border-border-default bg-surface-subtle">
                <p className="text-xs font-medium text-ink-muted">{copy.workloadLabels.assigned}</p>
                <p className="mt-2 text-2xl font-bold text-ink-primary">
                  {computed.workload.assigned}
                </p>
              </Card>

              <Card padding="md" className="border-border-default bg-surface-subtle">
                <p className="text-xs font-medium text-ink-muted">
                  {copy.workloadLabels.awaitingReview}
                </p>
                <p className="mt-2 text-2xl font-bold text-brand-700">
                  {computed.workload.awaitingReview}
                </p>
              </Card>

              <Card padding="md" className="border-border-default bg-surface-subtle">
                <p className="text-xs font-medium text-ink-muted">
                  {copy.workloadLabels.requiringFollowUp}
                </p>
                <p className="mt-2 text-2xl font-bold text-status-warning-text">
                  {computed.workload.requiringFollowUp}
                </p>
              </Card>

              <Card padding="md" className="border-border-default bg-surface-subtle">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-ink-muted">
                    {copy.workloadLabels.completedDecisions}
                  </p>
                  <ShieldCheck className="h-4 w-4 shrink-0 text-status-success-text" aria-hidden="true" />
                </div>
                <p className="mt-2 text-2xl font-bold text-status-success-text">
                  {computed.workload.completedDecisions}
                </p>
              </Card>
            </div>
          </Section>

          {/* Section E: Recent Application Activity */}
          <Section
            title={copy.recentActivitySectionTitle}
            description={copy.recentActivitySectionDescription}
            headingLevel="h2"
            surface="card"
            spacing="md"
          >
            {computed.recentActivity.length === 0 ? (
              <p className="rounded-lg border border-border-default bg-surface-subtle p-4 text-sm text-ink-secondary">
                {copy.recentActivityEmpty}
              </p>
            ) : (
              <ol className="space-y-3">
                {computed.recentActivity.map((event) => (
                  <li
                    key={event.id}
                    className="flex flex-col gap-2 rounded-xl border border-border-default bg-surface-subtle p-3.5 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={ACTIVITY_BADGE_VARIANTS[event.eventType]}
                          size="sm"
                          icon={<Activity className="h-3 w-3" />}
                        >
                          {copy.activityEventLabels[event.eventType]}
                        </Badge>
                        <span className="font-mono text-xs font-semibold text-ink-primary">
                          {event.applicationReferenceId}
                        </span>
                      </div>
                      <p className="text-sm text-ink-secondary">
                        {language === 'hi' ? event.summaryHi : event.summaryEn}
                      </p>
                    </div>
                    <time
                      dateTime={event.timestamp}
                      className="shrink-0 text-xs text-ink-muted whitespace-nowrap"
                    >
                      {formatLocalizedDateTime(event.timestamp, language)}
                    </time>
                  </li>
                ))}
              </ol>
            )}
          </Section>
        </>
      )}
    </div>
  );
}
