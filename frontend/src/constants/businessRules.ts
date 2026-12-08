import type {
  EssentialCommunicationType,
  FamilyRelationship,
  HospitalSearchMode,
} from '@/types';

/**
 * One-time fee for the Swasth Bharat Yojna Member Profile Verification workflow.
 * Separate from insurance premium payments.
 */
export const MEMBER_VERIFICATION_FEE_INR = 50 as const;

/**
 * Deadline from successful registration verification payment for profile verification completion.
 */
export const VERIFICATION_DEADLINE_DAYS = 30 as const;

export const FAMILY_RELATIONSHIPS: readonly FamilyRelationship[] = [
  'self',
  'spouse',
  'child',
  'parent',
  'sibling',
] as const;

export const HOSPITAL_SEARCH_MODES: readonly HospitalSearchMode[] = [
  'location_hierarchy',
  'pin_code',
  'hospital_name',
] as const;

export const ESSENTIAL_COMMUNICATION_TYPES: readonly EssentialCommunicationType[] = [
  'otp',
  'payment',
  'security',
] as const;

export const PLATFORM_DISCLOSURES = {
  independentPlatform:
    'Swasth Bharat Yojna is an independent healthcare and insurance assistance platform.',
  noGovernmentAffiliation:
    'Swasth Bharat Yojna is not affiliated with, endorsed by, or acting on behalf of any government authority or public agency.',
  noUnverifiedInsurerPartnership:
    'Swasth Bharat Yojna does not represent or imply any insurer partnership without verified evidence.',
  noOutcomeGuarantee:
    'Swasth Bharat Yojna does not guarantee insurance approval, policy coverage, or claim settlement.',
  separateVerificationFee:
    'The ₹50 one-time Member Profile Verification workflow is strictly separate from insurance premium payments.',
  verificationDeadline:
    'Member profile verification must be completed within 30 days of successful registration payment.',
  conditionalCardIssuance:
    'Insurance card issuance is conditional on required underwriting, insurer approval, and actual policy issuance/activation.',
  verifiedHospitalsOnly:
    'Only verified hospital information is presented as verified; Swasth Bharat Yojna never automatically labels listed hospitals as cashless or insurer-network.',
  ownerApprovedSchemesOnly:
    'Scheme records must be verified and owner-approved before being represented as active.',
  noStandaloneNotifications:
    'Citizen Notifications is intentionally excluded as a standalone feature module; only essential OTP, payment, and security communications are supported.',
} as const;
