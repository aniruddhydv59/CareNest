import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, ArrowLeft, FileText, Save, Upload, X } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Breadcrumb,
  Button,
  Card,
  ErrorState,
  Input,
  LoadingState,
  Section,
  Select,
  Textarea,
} from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { useCitizenDemoStore } from '../data/citizenDemoState';
import {
  ACCEPTED_DOCUMENT_ATTR,
  DOCUMENT_CATEGORY_KEYS,
  formatDocumentFileSize,
  validateDocumentFile,
  type DocumentCategory,
  type DocumentFileValidationErrorKey,
  type SupportedDocumentFileKind,
} from '../data/citizenDocuments';
import {
  CITIZEN_DOCUMENTS_COPY,
  type DocumentMetadataErrorKey,
} from '../data/citizenDocumentsCopy';

const VALID_CATEGORIES: readonly string[] = DOCUMENT_CATEGORY_KEYS;

const documentMetadataSchema = z.object({
  category: z
    .string()
    .trim()
    .refine((value) => VALID_CATEGORIES.includes(value), 'categoryRequired'),
  name: z.string().trim().min(1, 'nameRequired').min(2, 'nameMin'),
  associatedPersonId: z.string().trim().min(1, 'personRequired'),
  description: z.string().trim().max(400),
});

type DocumentMetadataValues = z.infer<typeof documentMetadataSchema>;

function resolveMetaError(
  errorKey: string | undefined,
  messages: Record<DocumentMetadataErrorKey, string>,
): string | undefined {
  if (!errorKey) {
    return undefined;
  }
  if (errorKey in messages) {
    return messages[errorKey as DocumentMetadataErrorKey];
  }
  return errorKey;
}

export interface DocumentFormPageProps {
  readonly mode: 'upload' | 'edit';
}

/**
 * Shared Upload & Edit/Replace Document Form ("/dashboard/documents/upload" & "/dashboard/documents/:documentId/edit").
 * Validates PDF/JPG/PNG <= 5 MB locally and runs an explicitly labelled local upload progress simulation.
 */
export function DocumentFormPage({ mode }: DocumentFormPageProps) {
  const { documentId = '' } = useParams();
  const { language } = useLanguage();
  const copy = CITIZEN_DOCUMENTS_COPY[language];
  const formCopy = copy.form;
  const { profile, familyMembers, getDocumentById, isDocumentsLoading, addDocument, updateDocument } =
    useCitizenDemoStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isOnboarding = mode === 'upload' && searchParams.get('onboarding') === '1';

  const existingDoc = mode === 'edit' ? getDocumentById(documentId) : undefined;
  const isEditLoading = mode === 'edit' && !existingDoc && isDocumentsLoading;
  const isEditMissing = mode === 'edit' && !existingDoc && !isDocumentsLoading;

  useDocumentTitle(mode === 'edit' ? formCopy.editPageTitle : formCopy.uploadPageTitle);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFileKind, setSelectedFileKind] = useState<SupportedDocumentFileKind>('unknown');
  const [fileErrorKey, setFileErrorKey] = useState<DocumentFileValidationErrorKey | null>(null);
  const [pendingSubmit, setPendingSubmit] = useState<DocumentMetadataValues | null>(null);
  const [simProgress, setSimProgress] = useState(0);

  const isSimulating = pendingSubmit !== null;

  const selfLabel = profile.isFallbackSession
    ? language === 'hi'
      ? 'स्वयं (नागरिक)'
      : 'Self (Citizen)'
    : `${profile.fullName} (${language === 'hi' ? 'स्वयं' : 'Self'})`;

  const categoryOptions = useMemo(
    () =>
      DOCUMENT_CATEGORY_KEYS.map((key) => ({
        value: key,
        label: copy.common.categories[key],
      })),
    [copy.common.categories],
  );

  const personOptions = useMemo(
    () => [
      { value: 'self', label: selfLabel },
      ...familyMembers.map((member) => ({
        value: member.id,
        label: member.fullName,
      })),
    ],
    [selfLabel, familyMembers],
  );

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<DocumentMetadataValues>({
    resolver: zodResolver(documentMetadataSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      category: existingDoc?.category ?? '',
      name: existingDoc?.name ?? '',
      associatedPersonId: existingDoc?.associatedPersonId ?? 'self',
      description: existingDoc?.description ?? '',
    },
  });

  useEffect(() => {
    if (mode === 'edit' && existingDoc) {
      reset({
        category: existingDoc.category,
        name: existingDoc.name,
        associatedPersonId: existingDoc.associatedPersonId,
        description: existingDoc.description,
      });
    }
  }, [mode, existingDoc, reset]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      return;
    }
    const check = validateDocumentFile(file);
    if (!check.ok) {
      setSelectedFile(null);
      setSelectedFileKind('unknown');
      setFileErrorKey(check.errorKey);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }
    setSelectedFile(file);
    setSelectedFileKind(check.fileKind);
    setFileErrorKey(null);
  }

  function handleRemoveSelectedFile(): void {
    setSelectedFile(null);
    setSelectedFileKind('unknown');
    setFileErrorKey(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function onValidMetadata(values: DocumentMetadataValues): void {
    const isPersonValid = personOptions.some((opt) => opt.value === values.associatedPersonId);
    if (!isPersonValid) {
      setError('associatedPersonId', { type: 'validate', message: 'personRequired' });
      return;
    }
    if (mode === 'upload') {
      const check = validateDocumentFile(selectedFile);
      if (!check.ok) {
        setFileErrorKey(check.errorKey);
        return;
      }
    }
    setFileErrorKey(null);
    setSimProgress(25);
    setPendingSubmit(values);
  }

  useEffect(() => {
    if (pendingSubmit === null) {
      return;
    }
    const midTimer = window.setTimeout(() => setSimProgress(70), 180);
    const doneTimer = window.setTimeout(() => {
      setSimProgress(100);
      const values = pendingSubmit;
      const matchedPerson = personOptions.find((opt) => opt.value === values.associatedPersonId);
      const personLabel = matchedPerson?.label ?? selfLabel;

      setPendingSubmit(null);

      if (mode === 'edit' && existingDoc) {
        updateDocument(existingDoc.id, {
          name: values.name,
          category: values.category as DocumentCategory,
          associatedPersonId: values.associatedPersonId,
          associatedPersonLabel: personLabel,
          description: values.description,
          replacementFile: selectedFile,
          replacementFileKind: selectedFile ? selectedFileKind : undefined,
        });
        void navigate(`/dashboard/documents/${existingDoc.id}`, {
          state: { documentUpdated: true },
        });
        return;
      }

      if (selectedFile) {
        addDocument({
          name: values.name,
          category: values.category as DocumentCategory,
          associatedPersonId: values.associatedPersonId,
          associatedPersonLabel: personLabel,
          description: values.description,
          file: selectedFile,
          fileKind: selectedFileKind,
        });
        void navigate(isOnboarding ? '/dashboard/family?onboarding=1' : '/dashboard/documents', {
          state: { documentAdded: true },
        });
      }
    }, 450);

    return () => {
      window.clearTimeout(midTimer);
      window.clearTimeout(doneTimer);
    };
  }, [
    pendingSubmit,
    mode,
    existingDoc,
    selectedFile,
    selectedFileKind,
    personOptions,
    selfLabel,
    addDocument,
    updateDocument,
    navigate,
    isOnboarding,
  ]);

  if (isEditLoading) {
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

  if (isEditMissing) {
    return (
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
            { label: copy.common.documents, to: '/dashboard/documents' },
            { label: formCopy.notFoundTitle },
          ]}
        />
        <h1 className="sr-only">{formCopy.notFoundTitle}</h1>
        <ErrorState
          title={formCopy.notFoundTitle}
          description={formCopy.notFoundDescription}
          details={`documentId: ${documentId || '(empty)'}`}
        />
        <div>
          <Link
            to="/dashboard/documents"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{formCopy.backToDocuments}</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
          { label: copy.common.documents, to: '/dashboard/documents' },
          { label: mode === 'edit' ? formCopy.editHeading : formCopy.uploadHeading },
        ]}
      />

      {isOnboarding && (
        <Card padding="md" className="space-y-2 border-brand-700 border-t-4 bg-brand-50/40">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wide text-brand-800 uppercase">
                {language === 'hi'
                  ? 'चरण 1 / 3 · दस्तावेज़ अपलोड करें'
                  : 'Step 1 of 3 · Upload Document'}
              </p>
              <p className="text-sm text-ink-secondary">
                {language === 'hi'
                  ? 'अपना दस्तावेज़ अपलोड करें। इसके बाद आप परिवार के सदस्य जोड़ सकते हैं या सीधे भुगतान पर जा सकते हैं।'
                  : 'Upload your document below. Next, you can add family members or proceed straight to payment.'}
              </p>
            </div>
            <Link
              to="/dashboard/family?onboarding=1"
              className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg border border-brand-700 bg-surface-card px-3.5 text-xs font-semibold text-brand-800 hover:bg-brand-50"
            >
              {language === 'hi' ? 'आगे: परिवार के सदस्य →' : 'Next: Family Members →'}
            </Link>
          </div>
        </Card>
      )}

      <Section
        eyebrow={mode === 'edit' ? formCopy.editEyebrow : formCopy.uploadEyebrow}
        title={mode === 'edit' ? formCopy.editHeading : formCopy.uploadHeading}
        headingLevel="h1"
        description={mode === 'edit' ? formCopy.editSubtitle : formCopy.uploadSubtitle}
        surface="card"
        spacing="md"
      >
        <Alert variant="info" title={formCopy.simulationNoticeTitle}>
          {formCopy.simulationNoticeBody}
        </Alert>
      </Section>

      <Card padding="lg" className="border-border-strong border-t-4 border-t-brand-700">
        <form onSubmit={handleSubmit(onValidMetadata)} noValidate className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label={formCopy.categoryLabel}
              placeholder={formCopy.categoryPlaceholder}
              required
              disabled={isSimulating}
              options={categoryOptions}
              error={resolveMetaError(errors.category?.message, formCopy.metadataErrors)}
              {...register('category')}
            />

            <Input
              label={formCopy.nameLabel}
              placeholder={formCopy.namePlaceholder}
              required
              disabled={isSimulating}
              error={resolveMetaError(errors.name?.message, formCopy.metadataErrors)}
              {...register('name')}
            />
          </div>

          <Select
            label={formCopy.personLabel}
            placeholder={formCopy.personPlaceholder}
            required
            disabled={isSimulating}
            options={personOptions}
            error={resolveMetaError(errors.associatedPersonId?.message, formCopy.metadataErrors)}
            {...register('associatedPersonId')}
          />

          {/* Accessible Local File Picker */}
          <div className="space-y-2">
            <label
              htmlFor="citizen-document-file"
              className="block text-sm font-medium text-ink-primary"
            >
              {mode === 'edit' ? formCopy.replaceFileLabel : formCopy.fileLabel}
              {mode === 'upload' && (
                <span className="ml-0.5 text-status-danger-text" aria-hidden="true">
                  *
                </span>
              )}
            </label>

            <div className="rounded-xl border border-dashed border-border-control bg-surface-subtle p-4 space-y-3">
              <input
                ref={fileInputRef}
                id="citizen-document-file"
                type="file"
                accept={ACCEPTED_DOCUMENT_ATTR}
                disabled={isSimulating}
                aria-invalid={Boolean(fileErrorKey)}
                aria-describedby={
                  fileErrorKey ? 'citizen-document-file-hint citizen-document-file-error' : 'citizen-document-file-hint'
                }
                onChange={handleFileChange}
                className="sr-only"
              />

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSimulating}
                  leftIcon={<Upload className="h-4 w-4" />}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {mode === 'edit' ? formCopy.replaceFileButton : formCopy.chooseFileButton}
                </Button>
                <p id="citizen-document-file-hint" className="text-xs text-ink-muted">
                  {formCopy.fileFormatsHint}
                </p>
              </div>

              {mode === 'edit' && existingDoc && !selectedFile && (
                <div className="flex items-center gap-2 rounded-lg border border-border-subtle bg-surface-card px-3 py-2 text-xs text-ink-secondary">
                  <FileText className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                  <span className="truncate">
                    {formCopy.currentFileLabel}{' '}
                    <span className="font-mono font-medium text-ink-primary">
                      {existingDoc.fileName}
                    </span>{' '}
                    ({formatDocumentFileSize(existingDoc.fileSizeBytes)})
                  </span>
                </div>
              )}

              {selectedFile && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-brand-200 bg-surface-card px-3 py-2.5 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <FileText className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                    <span className="truncate font-mono font-medium text-ink-primary">
                      {selectedFile.name}
                    </span>
                    <span className="shrink-0 text-ink-muted">
                      ({formatDocumentFileSize(selectedFile.size)})
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isSimulating}
                    onClick={handleRemoveSelectedFile}
                    leftIcon={<X className="h-3.5 w-3.5" />}
                  >
                    {formCopy.removeSelectedFileButton}
                  </Button>
                </div>
              )}
            </div>

            {fileErrorKey && (
              <p
                id="citizen-document-file-error"
                role="alert"
                className="flex items-start gap-1.5 text-xs font-medium text-status-danger-text"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{formCopy.fileErrors[fileErrorKey]}</span>
              </p>
            )}
          </div>

          <Textarea
            label={formCopy.descriptionLabel}
            optionalText={formCopy.descriptionOptional}
            placeholder={formCopy.descriptionPlaceholder}
            rows={3}
            disabled={isSimulating}
            error={
              errors.description?.message
                ? language === 'hi'
                  ? 'विवरण 400 अक्षरों से अधिक नहीं हो सकता।'
                  : 'Description must be 400 characters or fewer.'
                : undefined
            }
            {...register('description')}
          />

          {isSimulating && (
            <div className="space-y-2 rounded-lg border border-status-info-border bg-status-info-bg p-3.5">
              <p
                role="status"
                aria-live="polite"
                className="text-xs font-semibold text-status-info-text"
              >
                {formCopy.progressLabel(simProgress)}
              </p>
              <div
                role="progressbar"
                aria-label={formCopy.progressLabel(simProgress)}
                aria-valuenow={simProgress}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 w-full overflow-hidden rounded-full bg-surface-card"
              >
                <div
                  className="h-full rounded-full bg-brand-700 transition-all duration-150"
                  style={{ width: `${simProgress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:items-center">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSimulating}
              loadingText={formCopy.progressLabel(simProgress)}
              leftIcon={mode === 'edit' ? <Save className="h-4 w-4" /> : <Upload className="h-4 w-4" />}
            >
              {mode === 'edit' ? formCopy.editSubmitButton : formCopy.uploadSubmitButton}
            </Button>
            <Link
              to={mode === 'edit' && existingDoc ? `/dashboard/documents/${existingDoc.id}` : '/dashboard/documents'}
              className="inline-flex min-h-12 items-center justify-center rounded-md border border-border-control bg-surface-card px-5 text-base font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
            >
              {formCopy.cancelButton}
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
