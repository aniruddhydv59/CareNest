/**
 * Phase 5.2 — Admin Dashboard Demo Data Models.
 * Strictly typed, read-only frontend demonstration types for District + Scheme scoped operations.
 */

export type AdminApplicationStatus =
  | 'submitted'
  | 'under_review'
  | 'additional_documents_required'
  | 'documents_resubmitted'
  | 'approved'
  | 'rejected';

export type AdminActivityEventType =
  | 'application_submitted'
  | 'review_started'
  | 'additional_documents_requested'
  | 'demo_status_updated';

export interface BilingualLabel {
  readonly en: string;
  readonly hi: string;
}

export interface AdminAssignmentScope {
  readonly adminId: string;
  readonly assignedState: string;
  readonly assignedDistrict: string;
  readonly assignedSchemeIds: readonly string[];
  readonly assignedSchemeLabels: Readonly<Record<string, BilingualLabel>>;
}

export interface AdminDemoDocumentMetadata {
  readonly id: string;
  readonly categoryEn: string;
  readonly categoryHi: string;
  readonly fileName: string;
  readonly mimeType: string;
  readonly uploadedAt: string;
  readonly demoStatusLabelEn: string;
  readonly demoStatusLabelHi: string;
  readonly isDemoRecord: true;
}

export interface AdminInternalDemoNote {
  readonly id: string;
  readonly applicationId: string;
  readonly authorLabel: string;
  readonly content: string;
  readonly createdAt: string;
  readonly isDemoNote: true;
}

export interface AdminDemoApplication {
  readonly id: string;
  readonly referenceId: string;
  readonly applicantAlias: string;
  readonly state: string;
  readonly district: string;
  readonly schemeId: string;
  readonly schemeNameEn: string;
  readonly schemeNameHi: string;
  readonly status: AdminApplicationStatus;
  readonly submittedAt: string;
  readonly lastUpdatedAt: string;
  readonly applicantAgeGroup?: string;
  readonly familyMemberCount?: number;
  readonly submissionChannelEn?: string;
  readonly submissionChannelHi?: string;
  readonly submittedSummaryEn?: string;
  readonly submittedSummaryHi?: string;
  readonly documents?: readonly AdminDemoDocumentMetadata[];
  readonly isDemoRecord: true;
}

export interface AdminDemoActivityEvent {
  readonly id: string;
  readonly applicationId: string;
  readonly applicationReferenceId: string;
  readonly eventType: AdminActivityEventType;
  readonly summaryEn: string;
  readonly summaryHi: string;
  readonly timestamp: string;
  readonly isDemoEvent: true;
}
