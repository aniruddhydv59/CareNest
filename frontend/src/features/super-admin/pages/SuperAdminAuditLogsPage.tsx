import { useEffect, useMemo, useState } from 'react';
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
  LoadingState,
  Modal,
  Pagination,
  Section,
  Select,
} from '@/components';
import type { BadgeVariant, SelectOption } from '@/components';
import { useLanguage } from '@/context';
import type { SupportedLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { useSuperAdminDemoStore } from '../context/superAdminDemoStoreContext';
import { SUPER_ADMIN_GOVERNANCE_COPY } from '../data/superAdminGovernanceCopy';
import type {
  AuditLogQuery,
  DemoAuditActorRole,
  DemoAuditEventCategory,
  DemoAuditEventStatus,
  DemoAuditLogEvent,
} from '../data/superAdminGovernanceModel';
import { DEFAULT_AUDIT_LOG_QUERY, queryDemoAuditLogs } from '../data/superAdminGovernanceUtils';

const STATUS_BADGE_VARIANTS: Record<DemoAuditEventStatus, BadgeVariant> = {
  completed: 'success',
  conflict_confirmed: 'warning',
  correction_requested: 'warning',
  info: 'info',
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
 * Phase 5.7 Super Admin Audit Logs Page (`/super-admin/audit-logs`).
 * Combines seeded demo history with session-scoped in-memory events from Phases 5.5–5.7.
 */
export function SuperAdminAuditLogsPage() {
  const { language } = useLanguage();
  const copy = SUPER_ADMIN_GOVERNANCE_COPY[language].audit;
  const { auditEvents } = useSuperAdminDemoStore();

  useDocumentTitle(copy.pageTitle);

  const [isLoadingLive, setIsLoadingLive] = useState(true);
  const [liveEvents, setLiveEvents] = useState<readonly DemoAuditLogEvent[]>([]);
  const [query, setQuery] = useState<AuditLogQuery>(DEFAULT_AUDIT_LOG_QUERY);
  const [selectedEvent, setSelectedEvent] = useState<DemoAuditLogEvent | null>(null);

  useEffect(() => {
    let active = true;
    superAdminApi
      .getAuditLogs({ pageSize: 100 })
      .then((res) => {
        if (!active || !res.success || !res.data || !Array.isArray(res.data.items)) {
          return;
        }
        const validCategories = new Set<DemoAuditEventCategory>([
          'admin_status',
          'assignment',
          'application_workflow',
          'document_review',
          'settings',
          'profile',
        ]);
        const validRoles = new Set<DemoAuditActorRole>(['super_admin', 'admin', 'system_demo']);
        const validStatuses = new Set<DemoAuditEventStatus>([
          'completed',
          'conflict_confirmed',
          'correction_requested',
          'info',
        ]);
        const mapped: DemoAuditLogEvent[] = res.data.items.map((item, idx) => {
          const cat = validCategories.has(item.category as DemoAuditEventCategory)
            ? (item.category as DemoAuditEventCategory)
            : 'settings';
          const role = validRoles.has(item.actorRole as DemoAuditActorRole)
            ? (item.actorRole as DemoAuditActorRole)
            : 'system_demo';
          const status = validStatuses.has(item.status as DemoAuditEventStatus)
            ? (item.status as DemoAuditEventStatus)
            : 'completed';
          return {
            id: item._id || `live-audit-${idx}`,
            eventTypeEn: item.eventTypeEn || item.action || 'Platform Event',
            eventTypeHi: item.eventTypeHi || item.eventTypeEn || item.action || 'प्लेटफ़ॉर्म घटना',
            category: cat,
            actorLabel: item.actorLabel || item.actorUserId || 'System',
            actorRole: role,
            affectedEntity: item.affectedEntity || 'Platform',
            affectedEntityId: item.affectedEntityId || item.targetId || '—',
            timestamp: item.timestamp || item.createdAt || new Date().toISOString(),
            status,
            descriptionEn: item.descriptionEn || item.detailsEn || 'Audit event recorded.',
            descriptionHi:
              item.descriptionHi || item.descriptionEn || item.detailsHi || 'ऑडिट घटना दर्ज की गई।',
            detailsEn: item.detailsEn || item.descriptionEn || 'Live backend audit record.',
            detailsHi: item.detailsHi || item.descriptionHi || 'लाइव बैकएंड ऑडिट रिकॉर्ड।',
            origin: 'seeded_demo',
            isDemoRecord: true,
          };
        });
        setLiveEvents(mapped);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoadingLive(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const combinedEvents = useMemo(() => {
    const merged = [...auditEvents];
    for (const ev of liveEvents) {
      if (!merged.some((existing) => existing.id === ev.id)) {
        merged.push(ev);
      }
    }
    return merged;
  }, [auditEvents, liveEvents]);

  const result = useMemo(() => queryDemoAuditLogs(combinedEvents, query), [combinedEvents, query]);

  const roleOptions: readonly SelectOption[] = useMemo(
    () => [
      { value: 'all', label: copy.allRolesOption },
      { value: 'super_admin', label: copy.roleLabels.super_admin },
      { value: 'admin', label: copy.roleLabels.admin },
      { value: 'system_demo', label: copy.roleLabels.system_demo },
    ],
    [copy.allRolesOption, copy.roleLabels],
  );

  const categoryOptions: readonly SelectOption[] = useMemo(
    () => [
      { value: 'all', label: copy.allCategoriesOption },
      { value: 'admin_status', label: copy.categoryLabels.admin_status },
      { value: 'assignment', label: copy.categoryLabels.assignment },
      { value: 'application_workflow', label: copy.categoryLabels.application_workflow },
      { value: 'document_review', label: copy.categoryLabels.document_review },
      { value: 'settings', label: copy.categoryLabels.settings },
      { value: 'profile', label: copy.categoryLabels.profile },
    ],
    [copy.allCategoriesOption, copy.categoryLabels],
  );

  const statusOptions: readonly SelectOption[] = useMemo(
    () => [
      { value: 'all', label: copy.allStatusesOption },
      { value: 'completed', label: copy.statusLabels.completed },
      { value: 'conflict_confirmed', label: copy.statusLabels.conflict_confirmed },
      { value: 'correction_requested', label: copy.statusLabels.correction_requested },
      { value: 'info', label: copy.statusLabels.info },
    ],
    [copy.allStatusesOption, copy.statusLabels],
  );

  const hasActiveFilters =
    query.search.trim().length > 0 ||
    query.actorRole !== 'all' ||
    query.category !== 'all' ||
    query.status !== 'all' ||
    query.dateFrom.trim().length > 0 ||
    query.dateTo.trim().length > 0;

  function updateQuery(patch: Partial<AuditLogQuery>, resetPage = true): void {
    setQuery((prev) => ({
      ...prev,
      ...patch,
      page: resetPage ? 1 : (patch.page ?? prev.page),
    }));
  }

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
        {null}
      </Section>

      <Card padding="md" className="space-y-4 border-border-strong border-t-4 border-t-brand-700">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-6">
            <Input
              id="audit-log-search"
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
              id="audit-filter-role"
              label={copy.roleFilterLabel}
              value={query.actorRole}
              onChange={(event) =>
                updateQuery({ actorRole: event.target.value as 'all' | DemoAuditActorRole })
              }
              options={roleOptions}
            />
          </div>

          <div className="md:col-span-3">
            <Select
              id="audit-filter-category"
              label={copy.categoryFilterLabel}
              value={query.category}
              onChange={(event) =>
                updateQuery({ category: event.target.value as 'all' | DemoAuditEventCategory })
              }
              options={categoryOptions}
            />
          </div>

          <div className="md:col-span-3">
            <Select
              id="audit-filter-status"
              label={copy.statusFilterLabel}
              value={query.status}
              onChange={(event) =>
                updateQuery({ status: event.target.value as 'all' | DemoAuditEventStatus })
              }
              options={statusOptions}
            />
          </div>

          <div className="md:col-span-3">
            <Input
              id="audit-date-from"
              label={copy.dateFromLabel}
              type="date"
              value={query.dateFrom}
              onChange={(event) => updateQuery({ dateFrom: event.target.value })}
            />
          </div>

          <div className="md:col-span-3">
            <Input
              id="audit-date-to"
              label={copy.dateToLabel}
              type="date"
              value={query.dateTo}
              onChange={(event) => updateQuery({ dateTo: event.target.value })}
            />
          </div>

          <div className="flex flex-col justify-end md:col-span-3">
            <span className="mb-1.5 text-sm font-medium text-ink-primary">
              {copy.sortOrderLabel}
            </span>
            <Button
              type="button"
              variant="outline"
              onClick={() => updateQuery({ sortDir: query.sortDir === 'desc' ? 'asc' : 'desc' })}
              leftIcon={
                query.sortDir === 'desc' ? (
                  <ArrowDownWideNarrow className="h-4 w-4" />
                ) : (
                  <ArrowUpNarrowWide className="h-4 w-4" />
                )
              }
              className="w-full justify-center"
            >
              {query.sortDir === 'desc' ? copy.sortNewest : copy.sortOldest}
            </Button>
          </div>
        </div>

        {!result.dateRangeValidation.valid && (
          <Alert variant="danger">
            {result.dateRangeValidation.error === 'start_after_end'
              ? copy.invalidDateOrderError
              : copy.invalidDateFormatError}
          </Alert>
        )}

        {hasActiveFilters && (
          <div className="flex justify-end border-t border-border-default pt-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setQuery({ ...DEFAULT_AUDIT_LOG_QUERY, sortDir: query.sortDir })}
              leftIcon={<FilterX className="h-4 w-4" />}
            >
              {copy.clearFiltersButton}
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
              result.totalEventsCount,
            )
          : copy.zeroResultsSummary(result.totalEventsCount)}
      </p>

      {isLoadingLive && result.items.length === 0 ? (
        <LoadingState />
      ) : result.items.length === 0 ? (
        <EmptyState
          title={copy.emptyTitle}
          description={copy.emptyDescription}
          action={
            hasActiveFilters ? (
              <Button
                variant="outline"
                onClick={() => setQuery({ ...DEFAULT_AUDIT_LOG_QUERY, sortDir: query.sortDir })}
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
            {result.items.map((event) => (
              <li key={event.id}>
                <Card padding="md" className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-ink-muted">{event.id}</p>
                      <p className="mt-0.5 text-sm font-semibold text-ink-primary">
                        {language === 'hi' ? event.eventTypeHi : event.eventTypeEn}
                      </p>
                    </div>
                    <Badge variant={STATUS_BADGE_VARIANTS[event.status] ?? 'neutral'} size="sm">
                      {copy.statusLabels[event.status] ?? event.status}
                    </Badge>
                  </div>

                  <p className="text-xs leading-relaxed text-ink-secondary">
                    {language === 'hi' ? event.descriptionHi : event.descriptionEn}
                  </p>

                  <dl className="space-y-1 text-xs text-ink-secondary">
                    <div className="flex justify-between gap-2">
                      <dt className="text-ink-muted">{copy.columns.actor}:</dt>
                      <dd className="text-right font-medium text-ink-primary">
                        {event.actorLabel} ({copy.roleLabels[event.actorRole] ?? event.actorRole})
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-ink-muted">{copy.columns.affectedEntity}:</dt>
                      <dd className="text-right text-ink-primary">{event.affectedEntity}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-ink-muted">{copy.columns.timestamp}:</dt>
                      <dd>{formatDateTime(event.timestamp, language)}</dd>
                    </div>
                  </dl>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedEvent(event)}
                    leftIcon={<Eye className="h-4 w-4" />}
                    className="w-full justify-center"
                  >
                    {copy.inspectButton}
                  </Button>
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
                      {copy.columns.eventId}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {copy.columns.eventType}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {copy.columns.actor}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {copy.columns.affectedEntity}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {copy.columns.timestamp}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {copy.columns.status}
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      {copy.columns.action}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default bg-surface-card">
                  {result.items.map((event) => (
                    <tr key={event.id} className="hover:bg-surface-subtle/60">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-ink-primary whitespace-nowrap">
                        <div>{event.id}</div>
                        <Badge
                          variant={event.origin === 'session_demo' ? 'brand' : 'neutral'}
                          size="sm"
                        >
                          {copy.originLabels[event.origin]}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-ink-primary">
                          {language === 'hi' ? event.eventTypeHi : event.eventTypeEn}
                        </div>
                        <div className="mt-0.5 text-xs text-ink-secondary">
                          {language === 'hi' ? event.descriptionHi : event.descriptionEn}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap">
                        <div className="font-mono font-semibold text-ink-primary">
                          {event.actorLabel}
                        </div>
                        <div className="text-ink-muted">
                          {copy.roleLabels[event.actorRole] ?? event.actorRole}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-secondary">
                        <div className="font-medium text-ink-primary">{event.affectedEntity}</div>
                        <div className="font-mono text-ink-muted">{event.affectedEntityId}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-secondary whitespace-nowrap">
                        {formatDateTime(event.timestamp, language)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Badge variant={STATUS_BADGE_VARIANTS[event.status] ?? 'neutral'} size="sm">
                          {copy.statusLabels[event.status] ?? event.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedEvent(event)}
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                        >
                          {copy.inspectButton}
                        </Button>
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

      {/* Safe Event Detail Modal */}
      <Modal
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={copy.detailModalTitle}
        description={
          selectedEvent
            ? language === 'hi'
              ? selectedEvent.eventTypeHi
              : selectedEvent.eventTypeEn
            : undefined
        }
        size="md"
        footer={
          <Button variant="primary" onClick={() => setSelectedEvent(null)}>
            {copy.detailCloseButton}
          </Button>
        }
      >
        {selectedEvent && (
          <dl className="space-y-3 text-sm">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-border-default bg-surface-subtle p-3">
                <dt className="text-xs font-medium text-ink-muted">{copy.detailFields.eventId}</dt>
                <dd className="mt-1 font-mono text-xs font-semibold text-ink-primary">
                  {selectedEvent.id}
                </dd>
              </div>
              <div className="rounded-lg border border-border-default bg-surface-subtle p-3">
                <dt className="text-xs font-medium text-ink-muted">{copy.detailFields.origin}</dt>
                <dd className="mt-1 text-xs font-semibold text-ink-primary">
                  {copy.originLabels[selectedEvent.origin]}
                </dd>
              </div>
              <div className="rounded-lg border border-border-default bg-surface-subtle p-3">
                <dt className="text-xs font-medium text-ink-muted">{copy.detailFields.actor}</dt>
                <dd className="mt-1 text-xs font-semibold text-ink-primary">
                  {selectedEvent.actorLabel} ({copy.roleLabels[selectedEvent.actorRole] ?? selectedEvent.actorRole})
                </dd>
              </div>
              <div className="rounded-lg border border-border-default bg-surface-subtle p-3">
                <dt className="text-xs font-medium text-ink-muted">
                  {copy.detailFields.category}
                </dt>
                <dd className="mt-1 text-xs font-semibold text-ink-primary">
                  {copy.categoryLabels[selectedEvent.category] ?? selectedEvent.category}
                </dd>
              </div>
              <div className="rounded-lg border border-border-default bg-surface-subtle p-3">
                <dt className="text-xs font-medium text-ink-muted">
                  {copy.detailFields.affectedEntity}
                </dt>
                <dd className="mt-1 text-xs font-semibold text-ink-primary">
                  {selectedEvent.affectedEntity} ({selectedEvent.affectedEntityId})
                </dd>
              </div>
              <div className="rounded-lg border border-border-default bg-surface-subtle p-3">
                <dt className="text-xs font-medium text-ink-muted">
                  {copy.detailFields.timestamp}
                </dt>
                <dd className="mt-1 text-xs font-semibold text-ink-primary">
                  {formatDateTime(selectedEvent.timestamp, language)}
                </dd>
              </div>
            </div>

            <div className="rounded-lg border border-border-default bg-surface-subtle p-3">
              <dt className="text-xs font-medium text-ink-muted">
                {copy.detailFields.description}
              </dt>
              <dd className="mt-1 text-sm text-ink-primary">
                {language === 'hi' ? selectedEvent.descriptionHi : selectedEvent.descriptionEn}
              </dd>
            </div>

            <div className="rounded-lg border border-border-default bg-surface-subtle p-3">
              <dt className="text-xs font-medium text-ink-muted">{copy.detailFields.notes}</dt>
              <dd className="mt-1 text-xs leading-relaxed text-ink-secondary">
                {language === 'hi' ? selectedEvent.detailsHi : selectedEvent.detailsEn}
              </dd>
            </div>
          </dl>
        )}
      </Modal>
    </div>
  );
}
