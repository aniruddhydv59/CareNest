export type DocumentCategory =
  | 'identity_proof'
  | 'address_proof'
  | 'age_proof'
  | 'photograph'
  | 'medical_documents'
  | 'income_proof'
  | 'other_documents';

export type CitizenDocumentStatus =
  | 'added_demo'
  | 'preview_unavailable'
  | 'not_uploaded';

export type SupportedDocumentFileKind = 'image' | 'pdf' | 'unknown';

export interface CitizenDocument {
  readonly id: string;
  readonly name: string;
  readonly category: DocumentCategory;
  readonly associatedPersonId: string;
  readonly associatedPersonLabel: string;
  readonly description: string;
  readonly fileName: string;
  readonly fileSizeBytes: number;
  readonly mimeType: string;
  readonly fileKind: SupportedDocumentFileKind;
  readonly objectUrl: string | null;
  readonly uploadedAt: string;
  readonly status: CitizenDocumentStatus;
}

export interface CitizenDocumentCreateInput {
  readonly name: string;
  readonly category: DocumentCategory;
  readonly associatedPersonId: string;
  readonly associatedPersonLabel: string;
  readonly description: string;
  readonly file: File;
  readonly fileKind: SupportedDocumentFileKind;
}

export interface CitizenDocumentUpdateInput {
  readonly name: string;
  readonly category: DocumentCategory;
  readonly associatedPersonId: string;
  readonly associatedPersonLabel: string;
  readonly description: string;
  readonly replacementFile?: File | null;
  readonly replacementFileKind?: SupportedDocumentFileKind;
}

export const DOCUMENT_CATEGORY_KEYS: readonly DocumentCategory[] = [
  'identity_proof',
  'address_proof',
  'age_proof',
  'photograph',
  'medical_documents',
  'income_proof',
  'other_documents',
] as const;

export const DOCUMENT_STATUS_KEYS: readonly CitizenDocumentStatus[] = [
  'added_demo',
  'preview_unavailable',
  'not_uploaded',
] as const;

export const MAX_DOCUMENT_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export const ACCEPTED_DOCUMENT_ATTR = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png';

const ALLOWED_MIME_MAP: Record<string, SupportedDocumentFileKind> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'image',
  'image/jpg': 'image',
  'image/png': 'image',
};

const ALLOWED_EXT_MAP: Record<string, SupportedDocumentFileKind> = {
  '.pdf': 'pdf',
  '.jpg': 'image',
  '.jpeg': 'image',
  '.png': 'image',
};

export type DocumentFileValidationErrorKey =
  | 'fileRequired'
  | 'fileEmpty'
  | 'fileTooLarge'
  | 'fileUnsupportedType';

export type DocumentFileValidationResult =
  | { readonly ok: true; readonly fileKind: 'image' | 'pdf' }
  | { readonly ok: false; readonly errorKey: DocumentFileValidationErrorKey };

function getFileExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf('.');
  return dotIndex >= 0 ? fileName.slice(dotIndex).toLowerCase() : '';
}

/**
 * Validates a local File object against Swasth Bharat Yojna Phase 3.5 rules:
 * PDF, JPG/JPEG, PNG only; non-empty; maximum 5 MB.
 */
export function validateDocumentFile(file: File | null | undefined): DocumentFileValidationResult {
  if (!file) {
    return { ok: false, errorKey: 'fileRequired' };
  }
  if (file.size <= 0) {
    return { ok: false, errorKey: 'fileEmpty' };
  }
  if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
    return { ok: false, errorKey: 'fileTooLarge' };
  }

  const normalizedMime = file.type.toLowerCase();
  const ext = getFileExtension(file.name);
  const kindFromMime = ALLOWED_MIME_MAP[normalizedMime];
  const kindFromExt = ALLOWED_EXT_MAP[ext];
  const resolvedKind = kindFromMime ?? kindFromExt;

  if (!resolvedKind || resolvedKind === 'unknown') {
    return { ok: false, errorKey: 'fileUnsupportedType' };
  }

  return { ok: true, fileKind: resolvedKind };
}

/**
 * Formats a byte size into a compact human-readable label.
 */
export function formatDocumentFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
