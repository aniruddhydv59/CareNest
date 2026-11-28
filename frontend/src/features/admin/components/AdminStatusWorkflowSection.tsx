import { useState } from 'react';
import { ArrowRight, GitBranch, History, ShieldAlert } from 'lucide-react';
import { Alert, Badge, Button, Modal, Section, Textarea } from '@/components';
import type { BadgeVariant } from '@/components';
import { useLanguage } from '@/context';
import type { SupportedLanguage } from '@/context';
import { ADMIN_APPLICATIONS_COPY } from '../data/adminApplicationsCopy';
import type {
  AdminApplicationStatus,
  AdminAssignmentScope,
  AdminDemoApplication,
} from '../data/adminDashboardModel';
import { ADMIN_WORKFLOW_COPY } from '../data/adminWorkflowCopy';
import {
  applyApplicationStatusTransition,
  getAllowedStatusTransitions,
  MAX_WORKFLOW_REASON_LENGTH,
  type AdminApplicationWorkflowOverlay,
} from '../data/adminWorkflowUtils';
import { adminApi } from '@/services/api';

export interface AdminStatusWorkflowSectionProps {
  readonly application: AdminDemoApplication;
  readonly allApplications: readonly AdminDemoApplication[];
  readonly scope: AdminAssignmentScope | null;
  readonly overlay: AdminApplicationWorkflowOverlay;
  readonly actorLabel: string;
  readonly onOverlayChange: (next: AdminApplicationWorkflowOverlay) => void;
}

const STATUS_BADGE_VARIANTS: Record<AdminApplicationStatus, BadgeVariant> = {
  submitted: 'brand',
  documents_resubmitted: 'brand',
  under_review: 'info',
  additional_documents_required: 'warning',
  approved: 'success',
  rejected: 'danger',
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
 * Phase 5.4 Controlled Application Status Workflow Section.
 * Displays only allowed next transitions from the explicit matrix, confirms actions in a Modal,
 * requires a mandatory reason for rejection, and records chronological status history.
 */
export function AdminStatusWorkflowSection({
  application,
  allApplications,
  scope,
  overlay,
  actorLabel,
  onOverlayChange,
}: AdminStatusWorkflowSectionProps) {
  const { language } = useLanguage();
  const appCopy = ADMIN_APPLICATIONS_COPY[language];
  const copy = ADMIN_WORKFLOW_COPY[language];

  const [targetStatus, setTargetStatus] = useState<AdminApplicationStatus | null>(null);
  const [reasonInput, setReasonInput] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const currentStatus = overlay.currentStatus ?? application.status;
  const allowedNext = getAllowedStatusTransitions(currentStatus);

  function openTransitionModal(next: AdminApplicationStatus) {
    setTargetStatus(next);
    setReasonInput('');
    setModalError(null);
    setStatusFeedback(null);
  }

  function closeTransitionModal() {
    setTargetStatus(null);
    setReasonInput('');
    setModalError(null);
  }

  function handleConfirmTransition() {
    if (!targetStatus) {
      return;
    }

    const res = applyApplicationStatusTransition(
      overlay,
      allApplications,
      scope,
      application.id,
      targetStatus,
      reasonInput,
      actorLabel,
    );

    if (!res.ok) {
      switch (res.error) {
        case 'reason_empty':
          setModalError(copy.errors.reasonEmpty);
          break;
        case 'reason_too_short':
          setModalError(copy.errors.reasonTooShort);
          break;
        case 'reason_too_long':
          setModalError(copy.errors.reasonTooLong);
          break;
        case 'invalid_transition':
          setModalError(copy.errors.invalidTransition);
          break;
        default:
          setModalError(copy.errors.genericError);
          break;
      }
      return;
    }

    onOverlayChange(res.nextOverlay);
    void adminApi
      .transitionStatus(application.id, targetStatus, reasonInput.trim() || undefined)
      .catch(() => {});
    setStatusFeedback(copy.statusChangeSuccess(appCopy.statusLabels[targetStatus]));
    closeTransitionModal();
  }

  return (
    <Section
      title={copy.statusWorkflowTitle}
      description={copy.statusWorkflowDescription}
      headingLevel="h2"
      surface="card"
      spacing="md"
    >
      <div className="space-y-5">
        <p className="text-xs text-ink-muted">{copy.localInMemoryNotice}</p>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-strong border-l-4 border-l-brand-700 bg-surface-subtle p-4">
          <div>
            <p className="text-xs font-medium text-ink-muted">{copy.currentStatusLabel}</p>
            <div className="mt-1.5">
              <Badge variant={STATUS_BADGE_VARIANTS[currentStatus]} size="md" dot>
                {appCopy.statusLabels[currentStatus]}
              </Badge>
            </div>
          </div>

          {allowedNext.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-ink-muted">{copy.allowedActionsLabel}</p>
              <div className="flex flex-wrap gap-2">
                {allowedNext.map((next) => (
                  <Button
                    key={next}
                    type="button"
                    variant={next === 'rejected' ? 'danger' : next === 'approved' ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => openTransitionModal(next)}
                    leftIcon={<GitBranch className="h-4 w-4" />}
                  >
                    {copy.transitionButtonPrefix} {appCopy.statusLabels[next]}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>

        {allowedNext.length === 0 && (
          <Alert variant="info">{copy.terminalStatusNote}</Alert>
        )}

        {statusFeedback && <Alert variant="success">{statusFeedback}</Alert>}

        {/* Chronological Status Transition History */}
        <div className="space-y-2.5 border-t border-border-default pt-4">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
            <History className="h-4 w-4 text-brand-700" aria-hidden="true" />
            <span>{copy.statusHistoryHeading}</span>
          </h3>
          {overlay.statusHistory.length === 0 ? (
            <p className="text-xs text-ink-muted">{copy.statusHistoryEmpty}</p>
          ) : (
            <ol className="space-y-2">
              {overlay.statusHistory.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-lg border border-border-default bg-surface-subtle p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={STATUS_BADGE_VARIANTS[entry.fromStatus]} size="sm">
                        {appCopy.statusLabels[entry.fromStatus]}
                      </Badge>
                      <ArrowRight className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                      <Badge variant={STATUS_BADGE_VARIANTS[entry.toStatus]} size="sm" dot>
                        {appCopy.statusLabels[entry.toStatus]}
                      </Badge>
                    </div>
                    <time dateTime={entry.timestamp} className="text-ink-muted">
                      {formatDateTime(entry.timestamp, language)}
                    </time>
                  </div>
                  <p className="mt-1.5 text-ink-muted">{entry.actorLabel}</p>
                  {entry.reason && (
                    <p className="mt-1 text-ink-secondary">{entry.reason}</p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={Boolean(targetStatus)}
        onClose={closeTransitionModal}
        title={copy.statusModalTitle}
        description={
          targetStatus
            ? copy.statusModalTransitionSummary(
                appCopy.statusLabels[currentStatus],
                appCopy.statusLabels[targetStatus],
              )
            : undefined
        }
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={closeTransitionModal}>
              {copy.cancelButton}
            </Button>
            <Button
              variant={targetStatus === 'rejected' ? 'danger' : 'primary'}
              onClick={handleConfirmTransition}
            >
              {copy.confirmActionButton}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          {targetStatus === 'approved' && (
            <Alert variant="warning" title={copy.statusModalTitle}>
              <span className="inline-flex items-start gap-1.5">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{copy.statusModalApprovalDisclaimer}</span>
              </span>
            </Alert>
          )}

          <Textarea
            id="admin-status-transition-reason"
            label={
              targetStatus === 'rejected'
                ? copy.rejectionReasonLabel
                : copy.optionalNoteLabel
            }
            value={reasonInput}
            onChange={(event) => {
              setReasonInput(event.target.value);
              if (modalError) setModalError(null);
            }}
            placeholder={
              targetStatus === 'rejected'
                ? copy.rejectionReasonPlaceholder
                : copy.optionalNotePlaceholder
            }
            rows={3}
            maxLength={MAX_WORKFLOW_REASON_LENGTH + 10}
            showCharCount
            currentLength={reasonInput.trim().length}
            error={modalError ?? undefined}
          />
        </div>
      </Modal>
    </Section>
  );
}
