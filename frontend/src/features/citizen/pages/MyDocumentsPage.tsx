import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  Edit3,
  Eye,
  FileText,
  FilterX,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CardFooter,
  EmptyState,
  Grid,
  Input,
  Modal,
  Section,
  Select,
} from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { useCitizenDemoStore } from '../data/citizenDemoState';
import {
  DOCUMENT_CATEGORY_KEYS,
  DOCUMENT_STATUS_KEYS,
  formatDocumentFileSize,
  type CitizenDocument,
  type CitizenDocumentStatus,
  type DocumentCategory,
} from '../data/citizenDocuments';
import { CITIZEN_DOCUMENTS_COPY } from '../data/citizenDocumentsCopy';

/**
 * Module C7 — My Documents Overview ("/dashboard/documents").
 * Local browser-memory document manager with search, category/person/status filters, and delete modal.
 */
export function MyDocumentsPage() {
  const { language } = useLanguage();
  const copy = CITIZEN_DOCUMENTS_COPY[language];
  const ov = copy.overview;
  const { profile, familyMembers, documents, removeDocument } = useCitizenDemoStore();
  const location = useLocation();

  useDocumentTitle(ov.pageTitle);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | DocumentCategory>('all');
  const [selectedPersonId, setSelectedPersonId] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | CitizenDocumentStatus>('all');
  const [pendingDeleteDoc, setPendingDeleteDoc] = useState<CitizenDocument | null>(null);
  const [localDeletedNotice, setLocalDeletedNotice] = useState(false);

  const navState =
    location.state && typeof location.state === 'object'
      ? (location.state as Record<string, unknown>)
      : {};
  const wasAdded = navState.documentAdded === true;
  const wasDeletedFromDetails = navState.documentDeleted === true;

  const selfLabel = profile.isFallbackSession
    ? language === 'hi'
      ? 'स्वयं (डेमो नागरिक)'
      : 'Self (Demo Citizen)'
    : `${profile.fullName} (${language === 'hi' ? 'स्वयं' : 'Self'})`;

  const categoryOptions = useMemo(
    () => [
      { value: 'all', label: ov.filterCategoryAll },
      ...DOCUMENT_CATEGORY_KEYS.map((key) => ({
        value: key,
        label: copy.common.categories[key],
      })),
    ],
    [ov.filterCategoryAll, copy.common.categories],
  );

  const personOptions = useMemo(
    () => [
      { value: 'all', label: ov.filterPersonAll },
      { value: 'self', label: selfLabel },
      ...familyMembers.map((member) => ({
        value: member.id,
        label: member.fullName,
      })),
    ],
    [ov.filterPersonAll, selfLabel, familyMembers],
  );

  const statusOptions = useMemo(
    () => [
      { value: 'all', label: ov.filterStatusAll },
      ...DOCUMENT_STATUS_KEYS.map((key) => ({
        value: key,
        label: copy.common.statuses[key],
      })),
    ],
    [ov.filterStatusAll, copy.common.statuses],
  );

  const filteredDocuments = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      const matchesQuery =
        normalized.length === 0 ||
        doc.name.toLowerCase().includes(normalized) ||
        doc.fileName.toLowerCase().includes(normalized);
      const matchesCategory = selectedCategory === 'all' || doc.category === selectedCategory;
      const matchesPerson =
        selectedPersonId === 'all' || doc.associatedPersonId === selectedPersonId;
      const matchesStatus = selectedStatus === 'all' || doc.status === selectedStatus;
      return matchesQuery && matchesCategory && matchesPerson && matchesStatus;
    });
  }, [documents, searchQuery, selectedCategory, selectedPersonId, selectedStatus]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'all' ||
    selectedPersonId !== 'all' ||
    selectedStatus !== 'all';

  const uniqueCategoriesCount = useMemo(
    () => new Set(documents.map((doc) => doc.category)).size,
    [documents],
  );
  const localPreviewsCount = useMemo(
    () => documents.filter((doc) => Boolean(doc.objectUrl)).length,
    [documents],
  );

  function clearFilters(): void {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedPersonId('all');
    setSelectedStatus('all');
  }

  function confirmDelete(): void {
    if (!pendingDeleteDoc) {
      return;
    }
    removeDocument(pendingDeleteDoc.id);
    setPendingDeleteDoc(null);
    setLocalDeletedNotice(true);
  }

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
          { label: ov.heading },
        ]}
      />

      <Section
        eyebrow={ov.eyebrow}
        title={ov.heading}
        headingLevel="h1"
        description={ov.subtitle}
        actions={
          <Link
            to="/dashboard/documents/upload"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{ov.uploadButton}</span>
          </Link>
        }
        surface="card"
        spacing="lg"
      >
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs text-ink-muted">{ov.summaryTotalLabel}</dt>
            <dd className="mt-1 text-xl font-bold text-ink-primary tabular-nums">
              {documents.length}
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs text-ink-muted">{ov.summaryCategoriesLabel}</dt>
            <dd className="mt-1 text-xl font-bold text-ink-primary tabular-nums">
              {uniqueCategoriesCount}
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs text-ink-muted">{ov.summaryLocalFilesLabel}</dt>
            <dd className="mt-1 text-xl font-bold text-brand-800 tabular-nums">
              {localPreviewsCount}
            </dd>
          </div>
        </dl>
      </Section>

      {wasAdded && (
        <Alert variant="success" role="status" title={ov.addedBannerTitle}>
          {ov.addedBannerBody}
        </Alert>
      )}

      {(localDeletedNotice || wasDeletedFromDetails) && (
        <Alert variant="info" role="status" title={ov.deletedBannerTitle}>
          {ov.deletedBannerBody}
        </Alert>
      )}

      <Alert variant="info" title={ov.demoNoticeTitle}>
        {ov.demoNoticeBody}
      </Alert>

      {/* Search & Filters */}
      <Card padding="md" className="space-y-4 border-border-strong border-t-4 border-t-brand-700">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Input
            label={ov.searchLabel}
            placeholder={ov.searchPlaceholder}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
          <Select
            label={ov.filterCategoryLabel}
            value={selectedCategory}
            onChange={(event) =>
              setSelectedCategory(event.target.value as 'all' | DocumentCategory)
            }
            options={categoryOptions}
          />
          <Select
            label={ov.filterPersonLabel}
            value={selectedPersonId}
            onChange={(event) => setSelectedPersonId(event.target.value)}
            options={personOptions}
          />
          <Select
            label={ov.filterStatusLabel}
            value={selectedStatus}
            onChange={(event) =>
              setSelectedStatus(event.target.value as 'all' | CitizenDocumentStatus)
            }
            options={statusOptions}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
          <p role="status" aria-live="polite" className="text-xs font-medium text-ink-secondary sm:text-sm">
            {ov.resultsCount(filteredDocuments.length, documents.length)}
          </p>
          <Button
            variant="outline"
            size="sm"
            disabled={!hasActiveFilters}
            onClick={clearFilters}
            leftIcon={<FilterX className="h-3.5 w-3.5" />}
          >
            {ov.clearFiltersButton}
          </Button>
        </div>
      </Card>

      {/* Document List or Empty State */}
      {documents.length === 0 ? (
        <EmptyState
          title={ov.emptyTitle}
          description={ov.emptyDescription}
          icon={<FileText className="h-5 w-5" />}
          action={
            <Link
              to="/dashboard/documents/upload"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{ov.emptyAction}</span>
            </Link>
          }
        />
      ) : filteredDocuments.length === 0 ? (
        <EmptyState
          title={ov.filteredEmptyTitle}
          description={ov.filteredEmptyDescription}
          action={
            <Button variant="primary" onClick={clearFilters}>
              {ov.clearFiltersButton}
            </Button>
          }
        />
      ) : (
        <Grid cols={1} mdCols={2} gap="md">
          {filteredDocuments.map((doc) => (
            <Card
              key={doc.id}
              as="article"
              padding="md"
              className="flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="secondary" size="sm">
                    {copy.common.categories[doc.category]}
                  </Badge>
                  <Badge
                    variant={doc.status === 'added_demo' ? 'info' : 'neutral'}
                    size="sm"
                  >
                    {copy.common.statuses[doc.status]}
                  </Badge>
                </div>

                <div>
                  <h2 className="text-base font-semibold text-ink-primary break-words">
                    {doc.name}
                  </h2>
                  {doc.description && (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                      {doc.description}
                    </p>
                  )}
                </div>

                <dl className="grid grid-cols-1 gap-2 rounded-lg border border-border-subtle bg-surface-subtle p-3 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-ink-muted">{ov.personLabel}</dt>
                    <dd className="mt-0.5 font-medium text-ink-primary">
                      {doc.associatedPersonLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">{ov.uploadedLabel}</dt>
                    <dd className="mt-0.5 font-mono font-medium text-ink-primary tabular-nums">
                      {doc.uploadedAt}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-ink-muted">{ov.fileLabel}</dt>
                    <dd className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-ink-primary">
                      <span className="truncate">{doc.fileName}</span>
                      <span className="text-ink-muted">
                        ({formatDocumentFileSize(doc.fileSizeBytes)})
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>

              <CardFooter className="flex flex-wrap items-center gap-2 border-t border-border-subtle pt-3">
                <Link
                  to={`/dashboard/documents/${doc.id}`}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-700 px-3 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>{ov.viewDetailsButton}</span>
                </Link>
                <Link
                  to={`/dashboard/documents/${doc.id}/edit`}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface-card px-3 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{ov.editButton}</span>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={`${ov.deleteButton} ${doc.name}`}
                  leftIcon={<Trash2 className="h-3.5 w-3.5 text-status-danger-accent" />}
                  onClick={() => setPendingDeleteDoc(doc)}
                >
                  {ov.deleteButton}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </Grid>
      )}

      <Modal
        isOpen={Boolean(pendingDeleteDoc)}
        onClose={() => setPendingDeleteDoc(null)}
        title={copy.deleteModal.title}
        description={
          pendingDeleteDoc ? copy.deleteModal.description(pendingDeleteDoc.name) : undefined
        }
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setPendingDeleteDoc(null)}>
              {copy.deleteModal.cancelButton}
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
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
