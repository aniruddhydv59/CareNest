import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  superAdminApi,
  type PlatformMetrics,
  type SuperAdminUtrPaymentItem,
} from '@/services/api';
import {
  Activity,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  FileWarning,
  UserCheck,
  UserMinus,
  Users,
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
import { Badge, Button, Card, EmptyState, Section } from '@/components';
import type { BadgeVariant } from '@/components';
import { useLanguage } from '@/context';
import type { SupportedLanguage } from '@/context';
import {
  ADMIN_DASHBOARD_COPY,
  type AdminActivityEventType,
  type AdminDemoActivityEvent,
  type AdminDemoApplication,
} from '@/features/admin';
import { useDocumentTitle } from '@/hooks';
import type { SuperAdminAuditLogItem } from '@/services/api';
import { useSuperAdminDemoStore } from '../context/superAdminDemoStoreContext';
import { SUPER_ADMIN_COPY } from '../data/superAdminCopy';
import type { DemoAdminDirectoryRecord } from '../data/superAdminModel';
import {
  computeSuperAdminDashboardData,
  type SuperAdminAppMetricBucketKey,
} from '../data/superAdminUtils';

export interface SuperAdminDashboardPageProps {
  readonly admins?: readonly DemoAdminDirectoryRecord[];
  readonly applications?: readonly AdminDemoApplication[];
  readonly activityEvents?: readonly AdminDemoActivityEvent[];
}

const BUCKET_COLORS: Record<SuperAdminAppMetricBucketKey, string> = {
  awaiting_review: '#2563eb',
  additional_documents_required: '#d97706',
  approved: '#15803d',
  rejected: '#b91c1c',
};

const BUCKET_BADGE_VARIANTS: Record<SuperAdminAppMetricBucketKey, BadgeVariant> = {
  awaiting_review: 'brand',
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

function formatDateTime(isoTimestamp: string, language: SupportedLanguage): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return isoTimestamp;
  }
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(parsed);
}

/**
 * Phase 5.5 Super Admin Dashboard (`/super-admin/dashboard`).
 * Displays platform-wide fictional demonstration metrics reconciled from underlying datasets,
 * Recharts status distribution chart + accessible breakdown, and recent platform activity.
 */
export function SuperAdminDashboardPage({
  admins = [],
  applications = [],
  activityEvents = [],
}: SuperAdminDashboardPageProps) {
  const { language } = useLanguage();
  const copy = SUPER_ADMIN_COPY[language];
  const adminDashCopy = ADMIN_DASHBOARD_COPY[language];
  const { statusOverrides } = useSuperAdminDemoStore();

  useDocumentTitle(copy.dashboardPageTitle);

  const [isLoadingLive, setIsLoadingLive] = useState(true);
  const [liveDashboard, setLiveDashboard] = useState<PlatformMetrics | null>(null);
  const [liveRecentActivity, setLiveRecentActivity] = useState<
    readonly SuperAdminAuditLogItem[] | null
  >(null);
  const [utrPayments, setUtrPayments] = useState<readonly SuperAdminUtrPaymentItem[]>([]);
  const [verifyingUtrId, setVerifyingUtrId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    superAdminApi
      .getDashboard()
      .then((res) => {
        if (active && res && res.data) {
          setLiveDashboard(res.data.platformMetrics);
          if (Array.isArray(res.data.recentActivity)) {
            setLiveRecentActivity(res.data.recentActivity);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) {
          setIsLoadingLive(false);
        }
      });
    superAdminApi
      .getUtrPayments()
      .then((res) => {
        if (active && res.success && res.data && Array.isArray(res.data.items)) {
          setUtrPayments(res.data.items);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleVerifyUtr(
    citizenUserId: string,
    decision: 'approved' | 'rejected',
  ): Promise<void> {
    setVerifyingUtrId(citizenUserId);
    try {
      const res = await superAdminApi.verifyUtrPayment(citizenUserId, decision);
      if (res.success) {
        const refreshed = await superAdminApi.getUtrPayments();
        if (refreshed.success && refreshed.data && Array.isArray(refreshed.data.items)) {
          setUtrPayments(refreshed.data.items);
        }
      }
    } finally {
      setVerifyingUtrId(null);
    }
  }

  const computed = useMemo(() => {
    const base = computeSuperAdminDashboardData(
      admins,
      statusOverrides,
      applications,
      activityEvents,
    );
    if (!liveDashboard) return base;
    const totalApps = liveDashboard.totalApplications ?? base.totalApplications;
    const awaiting =
      (liveDashboard.statusCounts?.submitted ?? 0) +
      (liveDashboard.statusCounts?.underReview ?? 0);
    const addDocs = liveDashboard.statusCounts?.additionalDocsRequired ?? 0;
    const approved = liveDashboard.statusCounts?.approved ?? 0;
    const rejected = liveDashboard.statusCounts?.rejected ?? 0;

    const calcPct = (cnt: number) => (totalApps > 0 ? Math.round((cnt / totalApps) * 100) : 0);

    return {
      ...base,
      totalAdmins: liveDashboard.totalAdmins ?? base.totalAdmins,
      activeAdmins: liveDashboard.activeAdmins ?? base.activeAdmins,
      inactiveAdmins:
        (liveDashboard.totalAdmins ?? base.totalAdmins) -
        (liveDashboard.activeAdmins ?? base.activeAdmins),
      totalApplications: totalApps,
      awaitingReviewApplications: awaiting,
      additionalDocumentsApplications: addDocs,
      approvedDemoApplications: approved,
      rejectedDemoApplications: rejected,
      applicationBreakdown: [
        { key: 'awaiting_review' as const, count: awaiting, percentage: calcPct(awaiting) },
        {
          key: 'additional_documents_required' as const,
          count: addDocs,
          percentage: calcPct(addDocs),
        },
        { key: 'approved' as const, count: approved, percentage: calcPct(approved) },
        { key: 'rejected' as const, count: rejected, percentage: calcPct(rejected) },
      ],
    };
  }, [admins, statusOverrides, applications, activityEvents, liveDashboard]);

  const chartData = useMemo(
    () =>
      computed.applicationBreakdown.map((item) => ({
        key: item.key,
        label: copy.appBucketLabels[item.key],
        count: item.count,
        percentage: item.percentage,
        fill: BUCKET_COLORS[item.key],
      })),
    [computed.applicationBreakdown, copy.appBucketLabels],
  );

  const isCompletelyEmpty = computed.totalAdmins === 0 && computed.totalApplications === 0;

  function handleExportSummaryCsv(): void {
    const rows = [
      ['Metric', 'Value'],
      ['Total Admins', String(computed.totalAdmins)],
      ['Active Admins', String(computed.activeAdmins)],
      ['Inactive Admins', String(computed.inactiveAdmins)],
      ['Total Applications', String(computed.totalApplications)],
      ['Awaiting Review', String(computed.awaitingReviewApplications)],
      ['Additional Docs Required', String(computed.additionalDocumentsApplications)],
      ['Approved Applications', String(computed.approvedDemoApplications)],
      ['Rejected Applications', String(computed.rejectedDemoApplications)],
    ];
    const csv = `\uFEFF${rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SwasthBharat-Platform-Summary-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <Section
        eyebrow={copy.dashboardEyebrow}
        title={copy.dashboardHeading}
        headingLevel="h1"
        description={copy.dashboardSubtitle}
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/super-admin/admins"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-ink-inverse transition-colors hover:bg-brand-800"
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>{copy.manageAdminsLink}</span>
          </Link>
        </div>
      </Section>

      {isLoadingLive && !liveDashboard ? (
        <Card padding="lg" className="border-border-strong">
          <p className="text-sm text-ink-secondary">
            {language === 'hi'
              ? 'डैशबोर्ड डेटा लोड हो रहा है...'
              : 'Loading live platform metrics...'}
          </p>
        </Card>
      ) : isCompletelyEmpty ? (
        <EmptyState
          title={copy.emptyDashboardTitle}
          description={copy.emptyDashboardDescription}
        />
      ) : (
        <>
          {/* Admin Directory Metrics */}
          <Section
            title={copy.adminOverviewHeading}
            description={copy.adminOverviewDescription}
            headingLevel="h2"
            surface="card"
            spacing="md"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Card padding="md" className="border-border-strong border-t-4 border-t-brand-700">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-ink-muted">{copy.metrics.totalAdmins}</p>
                    <p className="mt-2 font-mono text-2xl font-bold text-ink-primary tabular-nums">
                      {computed.totalAdmins}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-200 bg-brand-50 text-brand-700">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
              </Card>

              <Card padding="md" className="border-border-strong border-t-4 border-t-brand-700">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-ink-muted">{copy.metrics.activeAdmins}</p>
                    <p className="mt-2 font-mono text-2xl font-bold text-status-success-text tabular-nums">
                      {computed.activeAdmins}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-status-success-border bg-status-success-bg text-status-success-text">
                    <UserCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
              </Card>

              <Card padding="md" className="border-border-strong border-t-4 border-t-brand-700">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-ink-muted">
                      {copy.metrics.inactiveAdmins}
                    </p>
                    <p className="mt-2 font-mono text-2xl font-bold text-ink-secondary tabular-nums">
                      {computed.inactiveAdmins}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-default bg-surface-subtle text-ink-muted">
                    <UserMinus className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
              </Card>
            </div>
          </Section>

          {/* Platform-Wide Applications Metrics */}
          <Section
            title={copy.appOverviewHeading}
            description={copy.appOverviewDescription}
            headingLevel="h2"
            surface="card"
            spacing="md"
            actions={
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={<Download className="h-4 w-4" />}
                onClick={handleExportSummaryCsv}
              >
                {language === 'hi' ? 'रिपोर्ट निर्यात (CSV)' : 'Export Report (CSV)'}
              </Button>
            }
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Card padding="md" className="border-border-strong border-t-4 border-t-brand-700">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-ink-muted">
                      {copy.metrics.totalApplications}
                    </p>
                    <p className="mt-2 font-mono text-2xl font-bold text-ink-primary tabular-nums">
                      {computed.totalApplications}
                    </p>
                  </div>
                  <ClipboardList className="h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                </div>
              </Card>

              <Card padding="md" className="border-border-strong border-t-4 border-t-brand-700">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-ink-muted">
                      {copy.metrics.awaitingReview}
                    </p>
                    <p className="mt-2 font-mono text-2xl font-bold text-brand-700 tabular-nums">
                      {computed.awaitingReviewApplications}
                    </p>
                  </div>
                  <Clock className="h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                </div>
              </Card>

              <Card padding="md" className="border-border-strong border-t-4 border-t-brand-700">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-ink-muted">
                      {copy.metrics.additionalDocsRequired}
                    </p>
                    <p className="mt-2 font-mono text-2xl font-bold text-status-warning-text tabular-nums">
                      {computed.additionalDocumentsApplications}
                    </p>
                  </div>
                  <FileWarning
                    className="h-5 w-5 shrink-0 text-status-warning-text"
                    aria-hidden="true"
                  />
                </div>
              </Card>

              <Card padding="md" className="border-border-strong border-t-4 border-t-brand-700">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-ink-muted">{copy.metrics.approvedDemo}</p>
                    <p className="mt-2 font-mono text-2xl font-bold text-status-success-text tabular-nums">
                      {computed.approvedDemoApplications}
                    </p>
                  </div>
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 text-status-success-text"
                    aria-hidden="true"
                  />
                </div>
              </Card>

              <Card padding="md" className="border-border-strong border-t-4 border-t-brand-700">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-ink-muted">{copy.metrics.rejectedDemo}</p>
                    <p className="mt-2 font-mono text-2xl font-bold text-status-danger-text tabular-nums">
                      {computed.rejectedDemoApplications}
                    </p>
                  </div>
                  <XCircle
                    className="h-5 w-5 shrink-0 text-status-danger-text"
                    aria-hidden="true"
                  />
                </div>
              </Card>
            </div>
          </Section>

          {/* Chart & Accessible Status Breakdown */}
          <Section
            title={copy.chartSectionTitle}
            description={copy.chartSectionDescription}
            headingLevel="h2"
            surface="card"
            spacing="md"
          >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div
                className="min-w-0 lg:col-span-7"
                role="img"
                aria-label={copy.chartAriaLabel}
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
                      <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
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
                  {copy.chartBreakdownHeading}
                </h3>
                <ul className="mt-3 space-y-2.5" aria-label={copy.chartBreakdownHeading}>
                  {computed.applicationBreakdown.map((item) => (
                    <li
                      key={item.key}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border-default bg-surface-base px-3 py-2"
                    >
                      <Badge variant={BUCKET_BADGE_VARIANTS[item.key]} size="sm" dot>
                        {copy.appBucketLabels[item.key]}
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

          {utrPayments.length > 0 && (
            <Section
              title={
                language === 'hi'
                  ? 'UPI QR (UTR) भुगतान सत्यापन'
                  : 'UPI QR (UTR) Payment Verifications'
              }
              description={
                language === 'hi'
                  ? 'नागरिकों द्वारा सबमिट किए गए ₹50 UPI UTR नंबर को Razorpay सेटलमेंट से मिलाकर स्वीकृत या अस्वीकृत करें।'
                  : 'Match citizen-submitted ₹50 UPI UTR numbers against Razorpay settlements and approve or reject.'
              }
              headingLevel="h2"
              surface="card"
              spacing="md"
            >
              <div className="space-y-3">
                {utrPayments.map((item) => (
                  <div
                    key={item.citizenUserId}
                    className="flex flex-col gap-3 rounded-xl border border-border-default bg-surface-subtle p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-ink-primary">
                          {item.displayName}
                        </span>
                        {item.mobileNumber && (
                          <span className="font-mono text-xs text-ink-muted">
                            {item.mobileNumber}
                          </span>
                        )}
                        <Badge
                          variant={
                            item.paymentStatus === 'payment_successful'
                              ? 'success'
                              : item.paymentStatus === 'payment_failed'
                                ? 'danger'
                                : 'warning'
                          }
                          size="sm"
                        >
                          {item.paymentStatus}
                        </Badge>
                      </div>
                      <p className="text-xs text-ink-secondary">
                        UTR:{' '}
                        <span className="font-mono font-semibold text-ink-primary">
                          {item.manualUtrNumber}
                        </span>
                        {item.receiptReference ? ` · Receipt: ${item.receiptReference}` : ''}
                      </p>
                    </div>

                    {item.paymentStatus === 'payment_pending' && (
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="primary"
                          isLoading={verifyingUtrId === item.citizenUserId}
                          onClick={() => void handleVerifyUtr(item.citizenUserId, 'approved')}
                        >
                          {language === 'hi' ? 'स्वीकृत करें' : 'Approve'}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          isLoading={verifyingUtrId === item.citizenUserId}
                          onClick={() => void handleVerifyUtr(item.citizenUserId, 'rejected')}
                        >
                          {language === 'hi' ? 'अस्वीकृत करें' : 'Reject'}
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Recent Platform Activity */}
          <Section
            title={copy.recentActivityTitle}
            description={copy.recentActivityDescription}
            headingLevel="h2"
            surface="card"
            spacing="md"
          >
            {liveRecentActivity !== null ? (
              liveRecentActivity.length === 0 ? (
                <p className="rounded-lg border border-border-default bg-surface-subtle p-4 text-sm text-ink-secondary">
                  {copy.recentActivityEmpty}
                </p>
              ) : (
                <ol className="space-y-3">
                  {liveRecentActivity.map((item, idx) => {
                    const itemTs = item.timestamp || item.createdAt || '';
                    const titleText =
                      (language === 'hi' ? item.eventTypeHi : item.eventTypeEn) ||
                      item.action ||
                      item.category ||
                      'Platform Activity';
                    const detailText =
                      (language === 'hi'
                        ? item.detailsHi || item.descriptionHi
                        : item.detailsEn || item.descriptionEn) ||
                      item.actorLabel ||
                      '';
                    const refLabel = item.affectedEntityId || item.targetId || item.affectedEntity;
                    return (
                      <li
                        key={item._id || `${itemTs}-${idx}`}
                        className="flex flex-col gap-2 rounded-xl border border-border-default bg-surface-subtle p-3.5 sm:flex-row sm:items-start sm:justify-between"
                      >
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="brand" size="sm" icon={<Activity className="h-3 w-3" />}>
                              {titleText}
                            </Badge>
                            {refLabel && (
                              <span className="font-mono text-xs font-semibold text-ink-primary">
                                {refLabel}
                              </span>
                            )}
                          </div>
                          {detailText && <p className="text-sm text-ink-secondary">{detailText}</p>}
                        </div>
                        {itemTs && (
                          <time
                            dateTime={itemTs}
                            className="shrink-0 text-xs text-ink-muted whitespace-nowrap"
                          >
                            {formatDateTime(itemTs, language)}
                          </time>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )
            ) : computed.recentPlatformActivity.length === 0 ? (
              <p className="rounded-lg border border-border-default bg-surface-subtle p-4 text-sm text-ink-secondary">
                {copy.recentActivityEmpty}
              </p>
            ) : (
              <ol className="space-y-3">
                {computed.recentPlatformActivity.map((event) => (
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
                          {adminDashCopy.activityEventLabels[event.eventType]}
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
                      {formatDateTime(event.timestamp, language)}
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
