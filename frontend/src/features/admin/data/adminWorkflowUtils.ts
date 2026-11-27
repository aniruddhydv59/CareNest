import { resolveScopedAdminApplicationById } from './adminApplicationsUtils';
import type {
  AdminApplicationStatus,
  AdminAssignmentScope,
  AdminDemoActivityEvent,
  AdminDemoApplication,
} from './adminDashboardModel';

export type AdminDocumentReviewStatus =
  | 'pending_review'
  | 'accepted_demo'
  | 'correction_required_demo';

export type AdminDocumentReviewDecision = 'accepted_demo' | 'correction_required_demo';

export interface AdminDocumentReviewHistoryEntry {
  readonly id: string;
  readonly applicationId: string;
  readonly documentId: string;
  readonly documentFileName: string;
  readonly decision: AdminDocumentReviewDecision;
  readonly reason?: string;
  readonly actorLabel: string;
  readonly timestamp: string;
  readonly isDemoRecord: true;
}

export interface AdminAdditionalDocumentRequest {
  readonly id: string;
  readonly applicationId: string;
  readonly documentName: string;
  readonly instruction: string;
  readonly actorLabel: string;
  readonly timestamp: string;
  readonly status: 'requested_demo';
  readonly isDemoRecord: true;
}

export interface AdminStatusHistoryEntry {
  readonly id: string;
  readonly applicationId: string;
  readonly fromStatus: AdminApplicationStatus;
  readonly toStatus: AdminApplicationStatus;
  readonly reason?: string;
  readonly actorLabel: string;
  readonly timestamp: string;
  readonly isDemoRecord: true;
}

export interface AdminApplicationWorkflowOverlay {
  readonly currentStatus?: AdminApplicationStatus;
  readonly documentStatusByDocId: Readonly<Record<string, AdminDocumentReviewStatus>>;
  readonly documentHistory: readonly AdminDocumentReviewHistoryEntry[];
  readonly additionalDocRequests: readonly AdminAdditionalDocumentRequest[];
  readonly statusHistory: readonly AdminStatusHistoryEntry[];
  readonly addedTimelineEvents: readonly AdminDemoActivityEvent[];
}

export const EMPTY_WORKFLOW_OVERLAY: AdminApplicationWorkflowOverlay = {
  documentStatusByDocId: {},
  documentHistory: [],
  additionalDocRequests: [],
  statusHistory: [],
  addedTimelineEvents: [],
};

export const MIN_WORKFLOW_REASON_LENGTH = 5;
export const MAX_WORKFLOW_REASON_LENGTH = 300;
export const MIN_DOC_NAME_LENGTH = 2;
export const MAX_DOC_NAME_LENGTH = 120;

/**
 * Explicit, controlled Phase 5.4 demo status transition matrix.
 * Prevents invalid jumps and treats Approved/Rejected as terminal demo outcomes.
 */
export const ALLOWED_STATUS_TRANSITIONS: Readonly<
  Record<AdminApplicationStatus, readonly AdminApplicationStatus[]>
> = {
  submitted: ['under_review'],
  under_review: ['additional_documents_required', 'approved', 'rejected'],
  additional_documents_required: ['documents_resubmitted', 'under_review', 'rejected'],
  documents_resubmitted: ['under_review'],
  approved: [],
  rejected: [],
};

export type ReasonValidationResult =
  | { readonly valid: true; readonly trimmed: string }
  | { readonly valid: false; readonly error: 'empty' | 'too_short' | 'too_long' };

export type AdditionalDocRequestValidationResult =
  | { readonly valid: true; readonly documentName: string; readonly instruction: string }
  | {
      readonly valid: false;
      readonly field: 'documentName' | 'instruction';
      readonly error: 'empty' | 'too_short' | 'too_long';
    };

export type DocumentReviewActionResult =
  | {
      readonly ok: true;
      readonly nextOverlay: AdminApplicationWorkflowOverlay;
      readonly entry: AdminDocumentReviewHistoryEntry;
    }
  | {
      readonly ok: false;
      readonly error:
        | 'unauthorized_application'
        | 'document_not_found'
        | 'duplicate_action'
        | 'reason_empty'
        | 'reason_too_short'
        | 'reason_too_long';
    };

export type AdditionalDocRequestActionResult =
  | {
      readonly ok: true;
      readonly nextOverlay: AdminApplicationWorkflowOverlay;
      readonly request: AdminAdditionalDocumentRequest;
    }
  | {
      readonly ok: false;
      readonly error:
        | 'unauthorized_application'
        | 'doc_name_empty'
        | 'doc_name_too_short'
        | 'doc_name_too_long'
        | 'instruction_empty'
        | 'instruction_too_short'
        | 'instruction_too_long';
    };

export type StatusTransitionActionResult =
  | {
      readonly ok: true;
      readonly nextOverlay: AdminApplicationWorkflowOverlay;
      readonly entry: AdminStatusHistoryEntry;
    }
  | {
      readonly ok: false;
      readonly error:
        | 'unauthorized_application'
        | 'invalid_transition'
        | 'reason_empty'
        | 'reason_too_short'
        | 'reason_too_long';
    };

export function getAllowedStatusTransitions(
  currentStatus: AdminApplicationStatus,
): readonly AdminApplicationStatus[] {
  return ALLOWED_STATUS_TRANSITIONS[currentStatus];
}

export function isStatusTransitionAllowed(
  fromStatus: AdminApplicationStatus,
  toStatus: AdminApplicationStatus,
): boolean {
  return ALLOWED_STATUS_TRANSITIONS[fromStatus].includes(toStatus);
}

export function validateWorkflowReason(rawReason: string): ReasonValidationResult {
  const trimmed = rawReason.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: 'empty' };
  }
  if (trimmed.length < MIN_WORKFLOW_REASON_LENGTH) {
    return { valid: false, error: 'too_short' };
  }
  if (trimmed.length > MAX_WORKFLOW_REASON_LENGTH) {
    return { valid: false, error: 'too_long' };
  }
  return { valid: true, trimmed };
}

export function validateAdditionalDocumentRequest(
  rawDocumentName: string,
  rawInstruction: string,
): AdditionalDocRequestValidationResult {
  const documentName = rawDocumentName.trim();
  if (documentName.length === 0) {
    return { valid: false, field: 'documentName', error: 'empty' };
  }
  if (documentName.length < MIN_DOC_NAME_LENGTH) {
    return { valid: false, field: 'documentName', error: 'too_short' };
  }
  if (documentName.length > MAX_DOC_NAME_LENGTH) {
    return { valid: false, field: 'documentName', error: 'too_long' };
  }

  const instructionValidation = validateWorkflowReason(rawInstruction);
  if (!instructionValidation.valid) {
    return { valid: false, field: 'instruction', error: instructionValidation.error };
  }

  return {
    valid: true,
    documentName,
    instruction: instructionValidation.trimmed,
  };
}

function makeDemoId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Applies a simulated Accept or Correction Required action to a scoped application's document.
 * Enforces District + Scheme scoping, mandatory correction reasons, and duplicate-action prevention.
 */
export function applyDocumentReviewAction(
  overlay: AdminApplicationWorkflowOverlay,
  applications: readonly AdminDemoApplication[],
  scope: AdminAssignmentScope | null | undefined,
  applicationId: string,
  documentId: string,
  decision: AdminDocumentReviewDecision,
  rawReason: string,
  actorLabel: string,
  nowIso: string = new Date().toISOString(),
): DocumentReviewActionResult {
  const resolved = resolveScopedAdminApplicationById(applications, [], [], scope, applicationId);
  if (!resolved.found) {
    return { ok: false, error: 'unauthorized_application' };
  }

  const doc = (resolved.application.documents ?? []).find((d) => d.id === documentId);
  if (!doc) {
    return { ok: false, error: 'document_not_found' };
  }

  const currentDocStatus: AdminDocumentReviewStatus =
    overlay.documentStatusByDocId[documentId] ?? 'pending_review';
  if (currentDocStatus === decision) {
    return { ok: false, error: 'duplicate_action' };
  }

  let validatedReason: string | undefined;
  if (decision === 'correction_required_demo') {
    const check = validateWorkflowReason(rawReason);
    if (!check.valid) {
      return {
        ok: false,
        error:
          check.error === 'empty'
            ? 'reason_empty'
            : check.error === 'too_short'
              ? 'reason_too_short'
              : 'reason_too_long',
      };
    }
    validatedReason = check.trimmed;
  } else if (rawReason.trim().length > 0) {
    const trimmed = rawReason.trim();
    if (trimmed.length > MAX_WORKFLOW_REASON_LENGTH) {
      return { ok: false, error: 'reason_too_long' };
    }
    validatedReason = trimmed;
  }

  const entry: AdminDocumentReviewHistoryEntry = {
    id: makeDemoId('doc-rev'),
    applicationId: resolved.application.id,
    documentId: doc.id,
    documentFileName: doc.fileName,
    decision,
    reason: validatedReason,
    actorLabel,
    timestamp: nowIso,
    isDemoRecord: true,
  };

  const nextOverlay: AdminApplicationWorkflowOverlay = {
    ...overlay,
    documentStatusByDocId: {
      ...overlay.documentStatusByDocId,
      [doc.id]: decision,
    },
    documentHistory: [entry, ...overlay.documentHistory],
  };

  return { ok: true, nextOverlay, entry };
}

/**
 * Records a simulated additional-document request strictly for a scoped application.
 * Does NOT send any SMS, email, push notification, or real citizen message.
 */
export function createAdditionalDocumentRequest(
  overlay: AdminApplicationWorkflowOverlay,
  applications: readonly AdminDemoApplication[],
  scope: AdminAssignmentScope | null | undefined,
  applicationId: string,
  rawDocumentName: string,
  rawInstruction: string,
  actorLabel: string,
  nowIso: string = new Date().toISOString(),
): AdditionalDocRequestActionResult {
  const resolved = resolveScopedAdminApplicationById(applications, [], [], scope, applicationId);
  if (!resolved.found) {
    return { ok: false, error: 'unauthorized_application' };
  }

  const validation = validateAdditionalDocumentRequest(rawDocumentName, rawInstruction);
  if (!validation.valid) {
    if (validation.field === 'documentName') {
      return {
        ok: false,
        error:
          validation.error === 'empty'
            ? 'doc_name_empty'
            : validation.error === 'too_short'
              ? 'doc_name_too_short'
              : 'doc_name_too_long',
      };
    }
    return {
      ok: false,
      error:
        validation.error === 'empty'
          ? 'instruction_empty'
          : validation.error === 'too_short'
            ? 'instruction_too_short'
            : 'instruction_too_long',
    };
  }

  const request: AdminAdditionalDocumentRequest = {
    id: makeDemoId('add-doc-req'),
    applicationId: resolved.application.id,
    documentName: validation.documentName,
    instruction: validation.instruction,
    actorLabel,
    timestamp: nowIso,
    status: 'requested_demo',
    isDemoRecord: true,
  };

  const timelineEvent: AdminDemoActivityEvent = {
    id: makeDemoId('evt-add-doc'),
    applicationId: resolved.application.id,
    applicationReferenceId: resolved.application.referenceId,
    eventType: 'additional_documents_requested',
    summaryEn: `Simulated additional document request recorded: ${validation.documentName} (demo only; no citizen message sent).`,
    summaryHi: `सिम्युलेटेड अतिरिक्त दस्तावेज़ अनुरोध दर्ज: ${validation.documentName} (केवल डेमो; कोई नागरिक संदेश नहीं भेजा गया)।`,
    timestamp: nowIso,
    isDemoEvent: true,
  };

  const nextOverlay: AdminApplicationWorkflowOverlay = {
    ...overlay,
    additionalDocRequests: [request, ...overlay.additionalDocRequests],
    addedTimelineEvents: [timelineEvent, ...overlay.addedTimelineEvents],
  };

  return { ok: true, nextOverlay, request };
}

/**
 * Applies an allowed demo-only status transition to a scoped application.
 * Enforces District + Scheme scoping, explicit transition matrix, and mandatory rejection reason.
 */
export function applyApplicationStatusTransition(
  overlay: AdminApplicationWorkflowOverlay,
  applications: readonly AdminDemoApplication[],
  scope: AdminAssignmentScope | null | undefined,
  applicationId: string,
  nextStatus: AdminApplicationStatus,
  rawReason: string,
  actorLabel: string,
  nowIso: string = new Date().toISOString(),
): StatusTransitionActionResult {
  const resolved = resolveScopedAdminApplicationById(applications, [], [], scope, applicationId);
  if (!resolved.found) {
    return { ok: false, error: 'unauthorized_application' };
  }

  const currentStatus = overlay.currentStatus ?? resolved.application.status;
  if (!isStatusTransitionAllowed(currentStatus, nextStatus)) {
    return { ok: false, error: 'invalid_transition' };
  }

  let validatedReason: string | undefined;
  if (nextStatus === 'rejected') {
    const check = validateWorkflowReason(rawReason);
    if (!check.valid) {
      return {
        ok: false,
        error:
          check.error === 'empty'
            ? 'reason_empty'
            : check.error === 'too_short'
              ? 'reason_too_short'
              : 'reason_too_long',
      };
    }
    validatedReason = check.trimmed;
  } else if (rawReason.trim().length > 0) {
    const trimmed = rawReason.trim();
    if (trimmed.length > MAX_WORKFLOW_REASON_LENGTH) {
      return { ok: false, error: 'reason_too_long' };
    }
    validatedReason = trimmed;
  }

  const entry: AdminStatusHistoryEntry = {
    id: makeDemoId('status-chg'),
    applicationId: resolved.application.id,
    fromStatus: currentStatus,
    toStatus: nextStatus,
    reason: validatedReason,
    actorLabel,
    timestamp: nowIso,
    isDemoRecord: true,
  };

  const timelineEvent: AdminDemoActivityEvent = {
    id: makeDemoId('evt-status'),
    applicationId: resolved.application.id,
    applicationReferenceId: resolved.application.referenceId,
    eventType:
      nextStatus === 'under_review'
        ? 'review_started'
        : nextStatus === 'additional_documents_required'
          ? 'additional_documents_requested'
          : 'demo_status_updated',
    summaryEn: `Demo status changed from ${currentStatus} to ${nextStatus} by ${actorLabel} (frontend simulation only).`,
    summaryHi: `${actorLabel} द्वारा डेमो स्थिति ${currentStatus} से ${nextStatus} में बदली गई (केवल फ्रंटएंड सिमुलेशन)।`,
    timestamp: nowIso,
    isDemoEvent: true,
  };

  const nextOverlay: AdminApplicationWorkflowOverlay = {
    ...overlay,
    currentStatus: nextStatus,
    statusHistory: [entry, ...overlay.statusHistory],
    addedTimelineEvents: [timelineEvent, ...overlay.addedTimelineEvents],
  };

  return { ok: true, nextOverlay, entry };
}
