import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import { adminApi } from '@/services/api';
import {
  Activity,
  ArrowLeft,
  Lock,
  MessageSquarePlus,
  StickyNote,
} from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  Section,
  Textarea,
} from '@/components';
import type { BadgeVariant } from '@/components';
import { useLanguage } from '@/context';
import type { SupportedLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { AdminDocumentReviewSection } from '../components/AdminDocumentReviewSection';
import { AdminStatusWorkflowSection } from '../components/AdminStatusWorkflowSection';
import { ADMIN_APPLICATIONS_COPY } from '../data/adminApplicationsCopy';
import {
  createInternalDemoNote,
  MAX_INTERNAL_NOTE_LENGTH,
  resolveScopedAdminApplicationById,
  validateInternalDemoNote,
} from '../data/adminApplicationsUtils';
import { ADMIN_DASHBOARD_COPY } from '../data/adminDashboardCopy';
import {
  EMPTY_WORKFLOW_OVERLAY,
  type AdminApplicationWorkflowOverlay,
} from '../data/adminWorkflowUtils';
import type {
  AdminActivityEventType,
  AdminApplicationStatus,
  AdminAssignmentScope,
  AdminDemoActivityEvent,
  AdminDemoApplication,
  AdminInternalDemoNote,
} from '../data/adminDashboardModel';
import {
  DEMO_ADMIN_ASSIGNMENT_SCOPE,
  MOCK_ADMIN_ACTIVITY_EVENTS,
  MOCK_ADMIN_APPLICATIONS,
  MOCK_ADMIN_INTERNAL_NOTES,
} from '../data/mockAdminApplications';

export interface AdminApplicationDetailsPageProps {
  readonly scope?: AdminAssignmentScope | null;
  readonly applications?: readonly AdminDemoApplication[];
  readonly activityEvents?: readonly AdminDemoActivityEvent[];
  readonly initialNotes?: readonly AdminInternalDemoNote[];
}

const STATUS_BADGE_VARIANTS: Record<AdminApplicationStatus, BadgeVariant> = {
  submitted: 'brand',
  documents_resubmitted: 'brand',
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
 * Phase 5.3 Admin Application Details Page (`/admin/applications/:applicationId`).
 * Read-only application inspection, document metadata preview, chronological timeline,
 * and local in-memory internal administrative demo notes (never citizen-visible or persisted).
 */
export function AdminApplicationDetailsPage({
  scope = DEMO_ADMIN_ASSIGNMENT_SCOPE,
  applications = MOCK_ADMIN_APPLICATIONS,
  activityEvents = MOCK_ADMIN_ACTIVITY_EVENTS,
  initialNotes = MOCK_ADMIN_INTERNAL_NOTES,
}: AdminApplicationDetailsPageProps) {
  const { applicationId } = useParams<{ applicationId: string }>();
  const { language } = useLanguage();
  const copy = ADMIN_APPLICATIONS_COPY[language];
  const dashboardCopy = ADMIN_DASHBOARD_COPY[language];

  const [liveApp, setLiveApp] = useState<AdminDemoApplication | null>(null);

  useEffect(() => {
    if (!applicationId) return;
    let active = true;
    adminApi
      .getApplicationById(applicationId)
      .then((res) => {
        const item = res.data;
        if (active && item && item.referenceId) {
          setLiveApp({
            id: item._id || item.referenceId,
            referenceId: item.referenceId,
            applicantAlias: item.citizenName || 'Applicant',
            state: item.state,
            district: item.district,
            schemeId: item.schemeId,
            schemeNameEn: item.schemeName,
            schemeNameHi: item.schemeName,
            status: item.status,
            submittedAt: item.submittedAt || new Date().toISOString(),
            lastUpdatedAt: item.submittedAt || new Date().toISOString(),
            applicantAgeGroup: '25-45',
            familyMemberCount: 1,
            submissionChannelEn: 'CareNest Web Portal',
            submissionChannelHi: 'केयरनेस्ट वेब पोर्टल',
            submittedSummaryEn: `Application submitted under ${item.schemeName}`,
            submittedSummaryHi: `${item.schemeName} के तहत आवेदन प्रस्तुत किया गया`,
            isDemoRecord: true as const,
            documents: (item.documentReviews || []).map((doc, idx: number) => ({
              id: doc.documentId || `doc-${idx}`,
              categoryEn: doc.category || 'Identity Document',
              categoryHi: doc.category || 'पहचान दस्तावेज़',
              fileName: doc.documentName || 'document.pdf',
              mimeType: 'application/pdf',
              uploadedAt: item.submittedAt || new Date().toISOString(),
              demoStatusLabelEn: doc.status,
              demoStatusLabelHi: doc.status,
              isDemoRecord: true as const,
            })),
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [applicationId]);

  const effectiveApplications = useMemo(() => {
    if (liveApp) {
      return [
        liveApp,
        ...applications.filter(
          (a) => a.id !== liveApp.id && a.referenceId !== liveApp.referenceId,
        ),
      ];
    }
    return applications;
  }, [liveApp, applications]);

  const resolved = useMemo(
    () =>
      resolveScopedAdminApplicationById(
        effectiveApplications,
        activityEvents,
        initialNotes,
        scope,
        applicationId,
      ),
    [effectiveApplications, activityEvents, initialNotes, scope, applicationId],
  );

  useDocumentTitle(
    resolved.found ? `${resolved.application.referenceId} — ${copy.detailPageTitle}` : copy.detailNotFoundTitle,
  );

  // Local in-memory notes and Phase 5.4 workflow overlays keyed by application ID (zero browser storage).
  const [addedNotesByAppId, setAddedNotesByAppId] = useState<
    Readonly<Record<string, readonly AdminInternalDemoNote[]>>
  >({});
  const [workflowByAppId, setWorkflowByAppId] = useState<
    Readonly<Record<string, AdminApplicationWorkflowOverlay>>
  >({});
  const [noteInput, setNoteInput] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);
  const [noteConfirmation, setNoteConfirmation] = useState<string | null>(null);

  if (!resolved.found) {
    return (
      <div className="space-y-6">
        <div>
          <Link
            to="/admin/applications"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-medium text-brand-700 hover:text-brand-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{copy.detailBackToList}</span>
          </Link>
        </div>

        <h1 className="sr-only">{copy.detailNotFoundTitle}</h1>

        <EmptyState
          title={copy.detailNotFoundTitle}
          description={copy.detailNotFoundDescription}
          action={
            <Link
              to="/admin/applications"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-ink-inverse hover:bg-brand-800"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{copy.detailBackToList}</span>
            </Link>
          }
        />
      </div>
    );
  }

  const { application, timeline, initialNotes: scopedInitialNotes } = resolved;
  const workflowOverlay = workflowByAppId[application.id] ?? EMPTY_WORKFLOW_OVERLAY;
  const effectiveStatus = workflowOverlay.currentStatus ?? application.status;
  const mergedTimeline = [...workflowOverlay.addedTimelineEvents, ...timeline].sort(
    (a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp),
  );
  const localAddedNotes = addedNotesByAppId[application.id] ?? [];
  const allNotes = [...localAddedNotes, ...scopedInitialNotes];
  const adminAuthorLabel = scope ? `Admin (${scope.adminId})` : 'Admin';

  function handleOverlayChange(nextOverlay: AdminApplicationWorkflowOverlay): void {
    setWorkflowByAppId((prev) => ({
      ...prev,
      [application.id]: nextOverlay,
    }));
  }

  function handleAddNote(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setNoteConfirmation(null);

    const validation = validateInternalDemoNote(noteInput);
    if (!validation.valid) {
      setNoteError(validation.error === 'too_long' ? copy.noteErrorTooLong : copy.noteErrorEmpty);
      return;
    }

    const created = createInternalDemoNote(application.id, noteInput, adminAuthorLabel);
    if (!created) {
      setNoteError(copy.noteErrorEmpty);
      return;
    }

    setAddedNotesByAppId((prev) => ({
      ...prev,
      [application.id]: [created, ...(prev[application.id] ?? [])],
    }));
    setNoteInput('');
    setNoteError(null);
    setNoteConfirmation(copy.noteAddedConfirmation);
  }

  const schemeName = language === 'hi' ? application.schemeNameHi : application.schemeNameEn;
  const submissionChannel =
    language === 'hi' ? application.submissionChannelHi : application.submissionChannelEn;
  const submittedSummary =
    language === 'hi' ? application.submittedSummaryHi : application.submittedSummaryEn;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/applications"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-medium text-brand-700 hover:text-brand-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{copy.detailBackToList}</span>
        </Link>
      </div>

      {/* Application Header */}
      <Section
        eyebrow={copy.detailEyebrow}
        title={application.referenceId}
        headingLevel="h1"
        description={`${application.applicantAlias} · ${schemeName}`}
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={STATUS_BADGE_VARIANTS[effectiveStatus]} size="md" dot>
            {copy.statusLabels[effectiveStatus]}
          </Badge>
          <Badge variant="neutral" size="sm" icon={<Lock className="h-3 w-3" />}>
            {copy.detailDemoBadge}
          </Badge>
        </div>
      </Section>

      {/* Read-Only Workflow Disclosure */}
      <Alert variant="warning" title={copy.demoDisclosureTitle}>
        {copy.detailReadOnlyWorkflowNotice}
      </Alert>

      {/* Application & Demo Profile Information */}
      <Section
        title={copy.infoSectionTitle}
        description={copy.infoSectionDescription}
        headingLevel="h2"
        surface="card"
        spacing="md"
      >
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-border-default bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.referenceId}</dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-ink-primary">
              {application.referenceId}
            </dd>
          </div>
          <div className="rounded-lg border border-border-default bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.citizenName}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink-primary">
              {application.applicantAlias}
            </dd>
          </div>
          <div className="rounded-lg border border-border-default bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.scheme}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink-primary">{schemeName}</dd>
          </div>
          <div className="rounded-lg border border-border-default bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.location}</dt>
            <dd className="mt-1 text-sm font-medium text-ink-primary">
              {application.district}, {application.state}
            </dd>
          </div>
          <div className="rounded-lg border border-border-default bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.submittedAt}</dt>
            <dd className="mt-1 text-sm text-ink-primary">
              {formatDateTime(application.submittedAt, language)}
            </dd>
          </div>
          <div className="rounded-lg border border-border-default bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.lastUpdatedAt}</dt>
            <dd className="mt-1 text-sm text-ink-primary">
              {formatDateTime(application.lastUpdatedAt, language)}
            </dd>
          </div>
          <div className="rounded-lg border border-border-default bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.ageGroup}</dt>
            <dd className="mt-1 text-sm text-ink-secondary">
              {application.applicantAgeGroup ?? copy.unavailableValue}
            </dd>
          </div>
          <div className="rounded-lg border border-border-default bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.familyMembers}</dt>
            <dd className="mt-1 text-sm text-ink-secondary">
              {typeof application.familyMemberCount === 'number'
                ? String(application.familyMemberCount)
                : copy.unavailableValue}
            </dd>
          </div>
          <div className="rounded-lg border border-border-default bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.submissionChannel}</dt>
            <dd className="mt-1 text-sm text-ink-secondary">
              {submissionChannel ?? copy.unavailableValue}
            </dd>
          </div>
          <div className="rounded-lg border border-border-default bg-surface-subtle p-3.5 sm:col-span-2 lg:col-span-3">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.submittedSummary}</dt>
            <dd className="mt-1 text-sm text-ink-secondary">
              {submittedSummary ?? copy.unavailableValue}
            </dd>
          </div>
        </dl>
      </Section>

      {/* Phase 5.4: Document Review & Additional Document Requests */}
      <AdminDocumentReviewSection
        application={application}
        allApplications={applications}
        scope={scope}
        overlay={workflowOverlay}
        actorLabel={adminAuthorLabel}
        onOverlayChange={handleOverlayChange}
      />

      {/* Phase 5.4: Controlled Application Status Workflow */}
      <AdminStatusWorkflowSection
        application={application}
        allApplications={applications}
        scope={scope}
        overlay={workflowOverlay}
        actorLabel={adminAuthorLabel}
        onOverlayChange={handleOverlayChange}
      />

      {/* Application Timeline */}
      <Section
        title={copy.timelineSectionTitle}
        description={copy.timelineSectionDescription}
        headingLevel="h2"
        surface="card"
        spacing="md"
      >
        <p className="mb-4 text-xs text-ink-muted">{copy.timelineDemoNote}</p>

        {mergedTimeline.length === 0 ? (
          <p className="rounded-lg border border-border-default bg-surface-subtle p-4 text-sm text-ink-secondary">
            {copy.timelineEmpty}
          </p>
        ) : (
          <ol className="space-y-3">
            {mergedTimeline.map((event) => (
              <li
                key={event.id}
                className="flex flex-col gap-2 rounded-lg border border-border-strong border-l-4 border-l-brand-700 bg-surface-subtle p-3.5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={ACTIVITY_BADGE_VARIANTS[event.eventType]}
                      size="sm"
                      icon={<Activity className="h-3 w-3" />}
                    >
                      {dashboardCopy.activityEventLabels[event.eventType]}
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

      {/* Internal Administrative Demo Notes */}
      <Section
        title={copy.notesSectionTitle}
        description={copy.notesSectionDescription}
        headingLevel="h2"
        surface="card"
        spacing="md"
      >
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge variant="warning" size="sm" icon={<Lock className="h-3 w-3" />}>
            {copy.notesInternalOnlyBadge}
          </Badge>
        </div>
        <p className="mb-4 text-xs text-ink-muted">{copy.notesNonPersistenceNotice}</p>

        <form onSubmit={handleAddNote} noValidate className="space-y-3">
          <Textarea
            id="admin-internal-note"
            label={copy.noteInputLabel}
            hint={copy.noteInputHint}
            error={noteError ?? undefined}
            value={noteInput}
            onChange={(event) => {
              setNoteInput(event.target.value);
              if (noteError) {
                setNoteError(null);
              }
              if (noteConfirmation) {
                setNoteConfirmation(null);
              }
            }}
            placeholder={copy.noteInputPlaceholder}
            rows={3}
            maxLength={MAX_INTERNAL_NOTE_LENGTH + 20}
            showCharCount
            currentLength={noteInput.trim().length}
          />

          <div className="flex flex-wrap items-center justify-end gap-3">
            <Button
              type="submit"
              variant="primary"
              leftIcon={<MessageSquarePlus className="h-4 w-4" />}
            >
              {copy.noteSubmitButton}
            </Button>
          </div>
        </form>

        {noteConfirmation && (
          <div className="mt-3">
            <Alert variant="success">{noteConfirmation}</Alert>
          </div>
        )}

        <div className="mt-6">
          {allNotes.length === 0 ? (
            <p className="rounded-lg border border-border-default bg-surface-subtle p-4 text-sm text-ink-secondary">
              {copy.notesEmpty}
            </p>
          ) : (
            <ol className="space-y-3">
              {allNotes.map((note) => (
                <li
                  key={note.id}
                  className="rounded-xl border border-border-default bg-surface-subtle p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-primary">
                      <StickyNote className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                      {note.authorLabel}
                    </span>
                    <time dateTime={note.createdAt} className="text-xs text-ink-muted">
                      {formatDateTime(note.createdAt, language)}
                    </time>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary whitespace-pre-wrap break-words">
                    {note.content}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </Section>
    </div>
  );
}
