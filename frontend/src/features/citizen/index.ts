import { PLATFORM_DISCLOSURES } from '@/constants';
import type { FeatureModuleManifest } from '@/types';

export const citizenFeatureManifest: FeatureModuleManifest = {
  id: 'citizen',
  label: 'Citizen Dashboard',
  routePrefix: '/dashboard',
  layoutScope: 'citizen',
  approvedPages: [
    'Dashboard Overview',
    'My Profile',
    'Edit Profile',
    'Family Members',
    'Add Family Member',
    'Member Details',
    'My Documents',
    'Upload Documents UI',
    'Member Verification Status',
    'Verification Details',
    '₹50 Registration Payment UI',
    'Payment Status UI',
    'Payment Receipt UI',
    'My Insurance Policies',
    'Policy Details',
    'My Insurance Cards',
    'Claims Overview',
    'Claim Details',
    'Support Tickets',
    'Create Support Ticket',
    'Support Ticket Details',
    'Account Settings',
  ],
  complianceNotes: [
    PLATFORM_DISCLOSURES.separateVerificationFee,
    PLATFORM_DISCLOSURES.verificationDeadline,
    PLATFORM_DISCLOSURES.conditionalCardIssuance,
    'Family management strictly supports self, spouse, child, parent, and sibling relationships.',
    PLATFORM_DISCLOSURES.noStandaloneNotifications,
  ],
  plannedPhase:
    'Phase 3 — Citizen Auth & Core Dashboard (Phase 3.1–3.7 Account Settings & Session UI Complete)',
};

export { CITIZEN_COPY } from './data/citizenCopy';
export type {
  CitizenLocaleCopy,
  CitizenModuleKey,
  CitizenModuleMeta,
} from './data/citizenCopy';
export { CITIZEN_SETTINGS_COPY } from './data/citizenSettingsCopy';
export type { CitizenSettingsLocaleCopy } from './data/citizenSettingsCopy';
export { PROFILE_FAMILY_COPY } from './data/citizenProfileFamilyCopy';
export type {
  FamilyValidationErrorKey,
  ProfileFamilyLocaleCopy,
} from './data/citizenProfileFamilyCopy';
export { CITIZEN_DOCUMENTS_COPY } from './data/citizenDocumentsCopy';
export type {
  CitizenDocumentsLocaleCopy,
  DocumentMetadataErrorKey,
} from './data/citizenDocumentsCopy';
export { CITIZEN_VERIFICATION_COPY } from './data/citizenVerificationCopy';
export type { CitizenVerificationLocaleCopy } from './data/citizenVerificationCopy';
export {
  PAYMENT_DELAY_MS,
  INITIAL_VERIFICATION_STATE,
  VERIFICATION_FEE_AMOUNT_INR,
  VERIFICATION_FEE_CURRENCY,
  VERIFICATION_FEE_DISPLAY,
  VERIFICATION_WINDOW_DAYS,
  computeRemainingVerificationDays,
  computeVerificationDeadlineIso,
  evaluateProfileReadiness,
  formatTimestamp,
} from './data/citizenVerification';
export type {
  CitizenVerificationPaymentStatus,
  CitizenVerificationState,
  PaymentOutcomeMode,
  ProfileReadinessResult,
  RequiredProfileFieldKey,
} from './data/citizenVerification';
export {
  ACCEPTED_DOCUMENT_ATTR,
  DOCUMENT_CATEGORY_KEYS,
  DOCUMENT_STATUS_KEYS,
  MAX_DOCUMENT_SIZE_BYTES,
  formatDocumentFileSize,
  validateDocumentFile,
} from './data/citizenDocuments';
export type {
  CitizenDocument,
  CitizenDocumentCreateInput,
  CitizenDocumentStatus,
  CitizenDocumentUpdateInput,
  DocumentCategory,
  DocumentFileValidationErrorKey,
  DocumentFileValidationResult,
  SupportedDocumentFileKind,
} from './data/citizenDocuments';
export {
  FALLBACK_CITIZEN_PROFILE,
  calculateProfileCompletion,
  readCitizenProfileFromState,
  useCitizenDemoProfile,
  useCitizenDemoStore,
} from './data/citizenDemoState';
export { CitizenApplicationsPage } from './pages/CitizenApplicationsPage';
export type {
  CitizenDemoProfile,
  CitizenDemoStoreContext,
  CitizenFamilyMember,
  CitizenFamilyMemberInput,
  CitizenGender,
  FamilyMemberRelationship,
} from './data/citizenDemoState';
