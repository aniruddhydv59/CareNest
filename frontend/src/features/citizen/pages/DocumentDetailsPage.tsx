import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { ArrowLeft, Download, Edit3, FileWarning, Trash2 } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  ErrorState,
  LoadingState,
  Modal,
  Section,
} from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { apiFetchBlob } from '@/services/api/client';
import { useCitizenDemoStore } from '../data/citizenDemoState';
import { formatDocumentFileSize } from '../data/citizenDocuments';
import { CITIZEN_DOCUMENTS_COPY } from '../data/citizenDocumentsCopy';

/**
 * Document Details & Safe Local Preview Page ("/dashboard/documents/:documentId").
 * Supports image and PDF local browser previews, safe fallback, download when local file exists,
 * edit/replace navigation, and Modal-confirmed deletion.
 */
export function DocumentDetailsPage() {
  const { documentId = '' } = useParams();
  const { language } = useLanguage();
  const copy = CITIZEN_DOCUMENTS_COPY[language];
  const det = copy.details;
  const { getDocumentById, isDocumentsLoading, removeDocument } = useCitizenDemoStore();
  const navigate = useNavigate();
  const location = useLocation();

  const doc = getDocumentById(documentId);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [previewState, setPreviewState] = useState<{
    sourceUrl: string;
    blobUrl: string | null;
    error: boolean;
  } | null>(null);
  const [imgRenderError, setImgRenderError] = useState(false);

  const rawObjectUrl = doc?.objectUrl ?? null;
  const isDirectLocalUrl = Boolean(
    rawObjectUrl && (rawObjectUrl.startsWith('blob:') || rawObjectUrl.startsWith('data:')),
  );
  const isRemoteUrl = Boolean(rawObjectUrl && !isDirectLocalUrl);

  useEffect(() => {
    if (!rawObjectUrl || isDirectLocalUrl) {
      return;
    }

    const controller = new AbortController();
    let createdUrl: string | null = null;

    void apiFetchBlob(rawObjectUrl, controller.signal).then((blob) => {
      if (controller.signal.aborted) {
        return;
      }
      if (!blob || blob.size === 0) {
        setPreviewState({ sourceUrl: rawObjectUrl, blobUrl: null, error: true });
        return;
      }
      createdUrl = URL.createObjectURL(blob);
      setPreviewState({ sourceUrl: rawObjectUrl, blobUrl: createdUrl, error: false });
    });

    return () => {
      controller.abort();
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [rawObjectUrl, isDirectLocalUrl]);

  const activeRemoteState =
    isRemoteUrl && previewState?.sourceUrl === rawObjectUrl ? previewState : null;
  const isLoadingPreview = isRemoteUrl && activeRemoteState === null;
  const resolvedPreviewUrl = isDirectLocalUrl
    ? rawObjectUrl
    : activeRemoteState?.blobUrl ?? null;
  const previewError = imgRenderError || Boolean(activeRemoteState?.error);

  useDocumentTitle(doc ? doc.name : det.notFoundTitle);

  const wasUpdated =
    Boolean(location.state) &&
    typeof location.state === 'object' &&
    (location.state as Record<string, unknown>).documentUpdated === true;

  if (!doc && isDocumentsLoading) {
    return (
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
            { label: copy.common.documents, to: '/dashboard/documents' },
            { label: language === 'hi' ? 'लोड हो रहा है...' : 'Loading...' },
          ]}
        />
        <LoadingState
          title={language === 'hi' ? 'दस्तावेज़ लोड हो रहा है...' : 'Loading document...'}
        />
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
            { label: copy.common.documents, to: '/dashboard/documents' },
            { label: det.notFoundTitle },
          ]}
        />
        <h1 className="sr-only">{det.notFoundTitle}</h1>
        <ErrorState
          title={det.notFoundTitle}
          description={det.notFoundDescription}
          details={`documentId: ${documentId || '(empty)'}`}
        />
        <div>
          <Link
            to="/dashboard/documents"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{det.backToDocuments}</span>
          </Link>
        </div>
      </div>
    );
  }

  function handleConfirmDelete(): void {
    if (!doc) {
      return;
    }
    setDeleteModalOpen(false);
    removeDocument(doc.id);
    void navigate('/dashboard/documents', { state: { documentDeleted: true } });
  }

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
          { label: copy.common.documents, to: '/dashboard/documents' },
          { label: doc.name },
        ]}
      />

      <Section
        eyebrow={det.eyebrow}
        title={doc.name}
        headingLevel="h1"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {resolvedPreviewUrl && (
              <a
                href={resolvedPreviewUrl}
                download={doc.fileName}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{det.downloadButton}</span>
              </a>
            )}
            <Link
              to={`/dashboard/documents/${doc.id}/edit`}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
            >
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              <span>{det.editReplaceButton}</span>
            </Link>
            <Button
              variant="danger"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={() => setDeleteModalOpen(true)}
            >
              {det.deleteButton}
            </Button>
          </div>
        }
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{copy.common.categories[doc.category]}</Badge>
          <Badge variant={doc.status === 'added_demo' ? 'info' : 'neutral'}>
            {copy.common.statuses[doc.status]}
          </Badge>
          <Badge variant="neutral">{copy.common.badge}</Badge>
        </div>
      </Section>

      {wasUpdated && (
        <Alert variant="success" role="status" title={det.updatedBannerTitle}>
          {det.updatedBannerBody}
        </Alert>
      )}

      <Alert variant="info" title={det.noticeTitle}>
        {det.noticeBody}
      </Alert>

      {/* Metadata Card */}
      <Card padding="md" className="space-y-4 border-border-strong border-t-4 border-t-brand-700">
        <h2 className="border-b border-border-subtle pb-3 text-base font-semibold text-ink-primary">
          {det.metadataHeading}
        </h2>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{det.categoryLabel}</dt>
            <dd className="mt-1 text-sm font-medium text-ink-primary">
              {copy.common.categories[doc.category]}
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{det.personLabel}</dt>
            <dd className="mt-1 text-sm font-medium text-ink-primary">
              {doc.associatedPersonLabel}
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{det.statusLabel}</dt>
            <dd className="mt-1 text-sm font-medium text-ink-primary">
              {copy.common.statuses[doc.status]}
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{det.fileNameLabel}</dt>
            <dd className="mt-1 font-mono text-xs font-medium text-ink-primary break-all sm:text-sm">
              {doc.fileName}
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{det.fileSizeLabel}</dt>
            <dd className="mt-1 font-mono text-sm font-medium text-ink-primary tabular-nums">
              {formatDocumentFileSize(doc.fileSizeBytes)}
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{det.uploadedAtLabel}</dt>
            <dd className="mt-1 font-mono text-sm font-medium text-ink-primary tabular-nums">
              {doc.uploadedAt}
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5 sm:col-span-2 lg:col-span-3">
            <dt className="text-xs font-medium text-ink-muted">{det.descriptionLabel}</dt>
            <dd className="mt-1 text-sm text-ink-primary break-words">
              {doc.description || det.noDescription}
            </dd>
          </div>
        </dl>
      </Card>

      {/* Safe Local File Preview */}
      <Card padding="md" className="space-y-4 border-border-strong border-t-4 border-t-brand-700">
        <h2 className="border-b border-border-subtle pb-3 text-base font-semibold text-ink-primary">
          {det.previewHeading}
        </h2>

        {isLoadingPreview ? (
          <LoadingState title={language === 'hi' ? 'फ़ाइल लोड हो रही है...' : 'Loading document preview...'} />
        ) : resolvedPreviewUrl && !previewError && doc.fileKind === 'image' ? (
          <div className="flex justify-center overflow-hidden rounded-lg border border-border-subtle bg-surface-subtle p-3">
            <img
              src={resolvedPreviewUrl}
              alt={det.imagePreviewAlt(doc.name)}
              onError={() => setImgRenderError(true)}
              className="max-h-[32rem] w-auto max-w-full rounded object-contain"
            />
          </div>
        ) : resolvedPreviewUrl && !previewError && doc.fileKind === 'pdf' ? (
          <div className="overflow-hidden rounded-lg border border-border-subtle bg-surface-subtle">
            <iframe
              src={resolvedPreviewUrl}
              title={det.pdfPreviewTitle(doc.name)}
              className="h-[28rem] w-full bg-surface-card"
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border-strong bg-surface-subtle p-6 text-center">
            <FileWarning className="mb-2 h-6 w-6 text-ink-muted" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-ink-primary">{det.previewFallbackTitle}</h3>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-ink-secondary">
              {det.previewFallbackBody}
            </p>
          </div>
        )}

        <div className="pt-1">
          <Link
            to="/dashboard/documents"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{det.backToDocuments}</span>
          </Link>
        </div>
      </Card>

      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title={copy.deleteModal.title}
        description={copy.deleteModal.description(doc.name)}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>
              {copy.deleteModal.cancelButton}
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              {copy.deleteModal.confirmButton}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-ink-secondary">{copy.deleteModal.body}</p>
      </Modal>
    </div>
  );
}
