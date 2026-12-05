import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Download,
  FilePlus2,
  FileText,
  FileWarning,
  History,
  Lock,
} from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Section,
  Textarea,
} from '@/components';
import type { BadgeVariant } from '@/components';
import { useLanguage } from '@/context';
import type { SupportedLanguage } from '@/context';
import { ADMIN_APPLICATIONS_COPY } from '../data/adminApplicationsCopy';
import type {
  AdminAssignmentScope,
  AdminDemoApplication,
  AdminDemoDocumentMetadata,
} from '../data/adminDashboardModel';
import { ADMIN_WORKFLOW_COPY } from '../data/adminWorkflowCopy';
import {
  applyDocumentReviewAction,
  createAdditionalDocumentRequest,
  MAX_DOC_NAME_LENGTH,
  MAX_WORKFLOW_REASON_LENGTH,
  type AdminApplicationWorkflowOverlay,
  type AdminDocumentReviewDecision,
  type AdminDocumentReviewStatus,
} from '../data/adminWorkflowUtils';
import { adminApi } from '@/services/api';

export interface AdminDocumentReviewSectionProps {
  readonly application: AdminDemoApplication;
  readonly allApplications: readonly AdminDemoApplication[];
  readonly scope: AdminAssignmentScope | null;
  readonly overlay: AdminApplicationWorkflowOverlay;
  readonly actorLabel: string;
  readonly onOverlayChange: (next: AdminApplicationWorkflowOverlay) => void;
}

const DOC_STATUS_BADGE_VARIANTS: Record<AdminDocumentReviewStatus, BadgeVariant> = {
  pending_review: 'neutral',
  accepted_demo: 'success',
  correction_required_demo: 'warning',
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

interface PendingDocAction {
  readonly doc: AdminDemoDocumentMetadata;
  readonly decision: AdminDocumentReviewDecision;
}

/**
 * Phase 5.4 Document Review & Additional Document Request Section.
 * Supports simulated Accept / Correction Required actions with confirmation modal,
 * mandatory correction reason validation, duplicate prevention, and simulated additional-doc requests.
 */
export function AdminDocumentReviewSection({
  application,
  allApplications,
  scope,
  overlay,
  actorLabel,
  onOverlayChange,
}: AdminDocumentReviewSectionProps) {
  const { language } = useLanguage();
  const appCopy = ADMIN_APPLICATIONS_COPY[language];
  const copy = ADMIN_WORKFLOW_COPY[language];

  const [pendingAction, setPendingAction] = useState<PendingDocAction | null>(null);
  const [correctionReason, setCorrectionReason] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);
  const [docFeedback, setDocFeedback] = useState<{
    readonly variant: 'success' | 'danger';
    readonly message: string;
  } | null>(null);
  const [downloadingDocId, setDownloadingDocId] = useState<string | null>(null);

  // Additional Document Request Form State
  const [reqDocName, setReqDocName] = useState('');
  const [reqInstruction, setReqInstruction] = useState('');
  const [reqDocNameError, setReqDocNameError] = useState<string | null>(null);
  const [reqInstructionError, setReqInstructionError] = useState<string | null>(null);
  const [reqFeedback, setReqFeedback] = useState<string | null>(null);

  const documents = application.documents ?? [];

  async function handleDownloadDocument(doc: AdminDemoDocumentMetadata): Promise<void> {
    if (!/^[a-f0-9]{24}$/i.test(doc.id)) {
      setDocFeedback({
        variant: 'danger',
        message:
          language === 'hi'
            ? 'यह डेमो दस्तावेज़ मेटाडेटा है; केवल अपलोड की गई वास्तविक फ़ाइल डाउनलोड की जा सकती है।'
            : 'This is a demo metadata record; only uploaded live documents can be downloaded.',
      });
      return;
    }

    setDownloadingDocId(doc.id);
    setDocFeedback(null);
    const result = await adminApi.downloadApplicationDocument(
      application.id,
      doc.id,
      doc.fileName,
    );
    setDownloadingDocId(null);

    if (!result.success) {
      setDocFeedback({
        variant: 'danger',
        message:
          result.error ||
          (language === 'hi'
            ? 'दस्तावेज़ डाउनलोड करने में त्रुटि हुई।'
            : 'Unable to download document.'),
      });
    }
  }

  function openActionModal(doc: AdminDemoDocumentMetadata, decision: AdminDocumentReviewDecision) {
    setPendingAction({ doc, decision });
    setCorrectionReason('');
    setModalError(null);
    setDocFeedback(null);
  }

  function closeActionModal() {
    setPendingAction(null);
    setCorrectionReason('');
    setModalError(null);
  }

  function handleConfirmDocAction() {
    if (!pendingAction) {
      return;
    }

    const res = applyDocumentReviewAction(
      overlay,
      allApplications,
      scope,
      application.id,
      pendingAction.doc.id,
      pendingAction.decision,
      correctionReason,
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
        case 'duplicate_action':
          setModalError(copy.docDuplicateError);
          break;
        default:
          setModalError(copy.errors.genericError);
          break;
      }
      return;
    }

    onOverlayChange(res.nextOverlay);
    const backendDecision = pendingAction.decision === 'accepted_demo' ? 'accepted' : 'correction_required';
    void adminApi
      .reviewDocument(
        application.id,
        pendingAction.doc.id,
        backendDecision,
        correctionReason.trim() || undefined,
      )
      .catch(() => {});
    setDocFeedback({
      variant: 'success',
      message:
        pendingAction.decision === 'accepted_demo'
          ? copy.docAcceptedSuccess(pendingAction.doc.fileName)
          : copy.docCorrectionSuccess(pendingAction.doc.fileName),
    });
    closeActionModal();
  }

  function handleAddDocRequestSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setReqDocNameError(null);
    setReqInstructionError(null);
    setReqFeedback(null);

    const res = createAdditionalDocumentRequest(
      overlay,
      allApplications,
      scope,
      application.id,
      reqDocName,
      reqInstruction,
      actorLabel,
    );

    if (!res.ok) {
      switch (res.error) {
        case 'doc_name_empty':
          setReqDocNameError(copy.errors.docNameEmpty);
          break;
        case 'doc_name_too_short':
          setReqDocNameError(copy.errors.docNameTooShort);
          break;
        case 'doc_name_too_long':
          setReqDocNameError(copy.errors.docNameTooLong);
          break;
        case 'instruction_empty':
          setReqInstructionError(copy.errors.reasonEmpty);
          break;
        case 'instruction_too_short':
          setReqInstructionError(copy.errors.reasonTooShort);
          break;
        case 'instruction_too_long':
          setReqInstructionError(copy.errors.reasonTooLong);
          break;
        default:
          setReqInstructionError(copy.errors.genericError);
          break;
      }
      return;
    }

    onOverlayChange(res.nextOverlay);
    void adminApi
      .requestAdditionalDoc(application.id, reqDocName.trim(), reqInstruction.trim())
      .catch(() => {});
    setReqDocName('');
    setReqInstruction('');
    setReqFeedback(copy.addDocReqSuccess(res.request.documentName));
  }

  return (
    <Section
      title={copy.docReviewSectionTitle}
      description={copy.docReviewSectionDescription}
      headingLevel="h2"
      surface="card"
      spacing="md"
    >
      <div className="space-y-6">
        <p className="text-xs text-ink-muted">{copy.docReviewDemoBanner}</p>

        {docFeedback && (
          <Alert variant={docFeedback.variant}>{docFeedback.message}</Alert>
        )}

        {/* Submitted Documents Review List */}
        {documents.length === 0 ? (
          <p className="rounded-lg border border-border-default bg-surface-subtle p-4 text-sm text-ink-secondary">
            {copy.docReviewEmpty}
          </p>
        ) : (
          <ul className="space-y-3">
            {documents.map((doc) => {
              const currentReviewStatus: AdminDocumentReviewStatus =
                overlay.documentStatusByDocId[doc.id] ?? 'pending_review';
              const isAccepted = currentReviewStatus === 'accepted_demo';
              const isCorrection = currentReviewStatus === 'correction_required_demo';

              return (
                <li
                  key={doc.id}
                  className="rounded-lg border border-border-strong border-l-4 border-l-brand-700 bg-surface-subtle p-4"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
                          <FileText className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                          {language === 'hi' ? doc.categoryHi : doc.categoryEn}
                        </span>
                        <Badge
                          variant={DOC_STATUS_BADGE_VARIANTS[currentReviewStatus]}
                          size="sm"
                          dot
                        >
                          {copy.docReviewStatusLabels[currentReviewStatus]}
                        </Badge>
                      </div>
                      <p className="font-mono text-xs text-ink-secondary break-all">
                        {doc.fileName} · {doc.mimeType}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {appCopy.documentColumns.uploadedAt}:{' '}
                        {formatDateTime(doc.uploadedAt, language)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/^[a-f0-9]{24}$/i.test(doc.id) && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={downloadingDocId === doc.id}
                          onClick={() => {
                            void handleDownloadDocument(doc);
                          }}
                          leftIcon={<Download className="h-4 w-4 text-brand-700" />}
                        >
                          {downloadingDocId === doc.id
                            ? language === 'hi'
                              ? 'डाउनलोड...'
                              : 'Downloading...'
                            : language === 'hi'
                              ? 'डाउनलोड'
                              : 'Download'}
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isAccepted}
                        onClick={() => openActionModal(doc, 'accepted_demo')}
                        leftIcon={<CheckCircle2 className="h-4 w-4 text-status-success-text" />}
                      >
                        {copy.acceptDocButton}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isCorrection}
                        onClick={() => openActionModal(doc, 'correction_required_demo')}
                        leftIcon={<FileWarning className="h-4 w-4 text-status-warning-text" />}
                      >
                        {copy.correctionDocButton}
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {/* Document Review History */}
        <div className="space-y-2.5 border-t border-border-default pt-4">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
            <History className="h-4 w-4 text-brand-700" aria-hidden="true" />
            <span>{copy.docReviewHistoryHeading}</span>
          </h3>
          {overlay.documentHistory.length === 0 ? (
            <p className="text-xs text-ink-muted">{copy.docReviewHistoryEmpty}</p>
          ) : (
            <ol className="space-y-2">
              {overlay.documentHistory.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-lg border border-border-default bg-surface-base p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={DOC_STATUS_BADGE_VARIANTS[entry.decision]}
                        size="sm"
                        dot
                      >
                        {copy.docReviewStatusLabels[entry.decision]}
                      </Badge>
                      <span className="font-mono font-semibold text-ink-primary">
                        {entry.documentFileName}
                      </span>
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

        {/* Additional Document Request Workflow */}
        <Card padding="md" className="space-y-4 border-border-default bg-surface-subtle">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
                <FilePlus2 className="h-4 w-4 text-brand-700" aria-hidden="true" />
                <span>{copy.addDocReqHeading}</span>
              </h3>
              <Badge variant="warning" size="sm" icon={<Lock className="h-3 w-3" />}>
                {copy.addDocReqStatusBadge}
              </Badge>
            </div>
            <p className="text-xs text-ink-secondary">{copy.addDocReqDescription}</p>
            <p className="text-xs text-ink-muted">{copy.addDocReqNoNotificationNote}</p>
          </div>

          <form onSubmit={handleAddDocRequestSubmit} noValidate className="space-y-3">
            <Input
              id="admin-add-doc-name"
              label={copy.addDocReqNameLabel}
              value={reqDocName}
              onChange={(event) => {
                setReqDocName(event.target.value);
                if (reqDocNameError) setReqDocNameError(null);
                if (reqFeedback) setReqFeedback(null);
              }}
              placeholder={copy.addDocReqNamePlaceholder}
              maxLength={MAX_DOC_NAME_LENGTH + 10}
              error={reqDocNameError ?? undefined}
            />

            <Textarea
              id="admin-add-doc-instruction"
              label={copy.addDocReqInstructionLabel}
              value={reqInstruction}
              onChange={(event) => {
                setReqInstruction(event.target.value);
                if (reqInstructionError) setReqInstructionError(null);
                if (reqFeedback) setReqFeedback(null);
              }}
              placeholder={copy.addDocReqInstructionPlaceholder}
              rows={2}
              maxLength={MAX_WORKFLOW_REASON_LENGTH + 10}
              showCharCount
              currentLength={reqInstruction.trim().length}
              error={reqInstructionError ?? undefined}
            />

            <div className="flex justify-end">
              <Button
                type="submit"
                variant="secondary"
                leftIcon={<FilePlus2 className="h-4 w-4" />}
              >
                {copy.addDocReqSubmitButton}
              </Button>
            </div>
          </form>

          {reqFeedback && <Alert variant="success">{reqFeedback}</Alert>}

          {/* Additional Document Request History */}
          <div className="space-y-2 border-t border-border-default pt-3">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
              {copy.addDocReqHistoryHeading}
            </h4>
            {overlay.additionalDocRequests.length === 0 ? (
              <p className="text-xs text-ink-muted">{copy.addDocReqHistoryEmpty}</p>
            ) : (
              <ol className="space-y-2">
                {overlay.additionalDocRequests.map((req) => (
                  <li
                    key={req.id}
                    className="rounded-lg border border-border-default bg-surface-card p-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-ink-primary">{req.documentName}</span>
                      <time dateTime={req.timestamp} className="text-ink-muted">
                        {formatDateTime(req.timestamp, language)}
                      </time>
                    </div>
                    <p className="mt-1 text-ink-secondary">{req.instruction}</p>
                    <p className="mt-1 text-ink-muted">{req.actorLabel}</p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </Card>
      </div>

      {/* Confirmation Modal for Document Accept / Correction Required */}
      <Modal
        isOpen={Boolean(pendingAction)}
        onClose={closeActionModal}
        title={
          pendingAction?.decision === 'accepted_demo'
            ? copy.docReviewModalAcceptTitle
            : copy.docReviewModalCorrectionTitle
        }
        description={
          pendingAction
            ? pendingAction.decision === 'accepted_demo'
              ? copy.docReviewModalAcceptBody(pendingAction.doc.fileName)
              : copy.docReviewModalCorrectionBody(pendingAction.doc.fileName)
            : undefined
        }
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={closeActionModal}>
              {copy.cancelButton}
            </Button>
            <Button
              variant={pendingAction?.decision === 'accepted_demo' ? 'primary' : 'danger'}
              onClick={handleConfirmDocAction}
            >
              {copy.confirmActionButton}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          {pendingAction?.decision === 'correction_required_demo' && (
            <Textarea
              id="admin-doc-correction-reason"
              label={copy.correctionReasonLabel}
              hint={copy.correctionReasonHint}
              value={correctionReason}
              onChange={(event) => {
                setCorrectionReason(event.target.value);
                if (modalError) setModalError(null);
              }}
              placeholder={copy.correctionReasonPlaceholder}
              rows={3}
              maxLength={MAX_WORKFLOW_REASON_LENGTH + 10}
              showCharCount
              currentLength={correctionReason.trim().length}
              error={modalError ?? undefined}
            />
          )}
          {pendingAction?.decision === 'accepted_demo' && modalError && (
            <Alert variant="danger">{modalError}</Alert>
          )}
        </div>
      </Modal>
    </Section>
  );
}
