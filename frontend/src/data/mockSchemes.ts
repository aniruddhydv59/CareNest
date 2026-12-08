import type { SchemeApprovalStatus } from '@/types';

export type HealthSchemeCategory =
  | 'preventive_care'
  | 'maternal_child'
  | 'senior_support'
  | 'chronic_care'
  | 'rural_access';

export interface MockHealthScheme {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly category: HealthSchemeCategory;
  readonly categoryLabel: string;
  readonly approvalStatus: SchemeApprovalStatus;
  readonly ownerApprovedAt: string | null;
  readonly coverageScope: string;
  readonly targetBeneficiaries: string;
  readonly regionScope: string;
  readonly indicativeBenefitCapInr: number;
  readonly assistanceType: string;
  readonly summary: string;
  readonly eligibilityCriteria: readonly string[];
  readonly requiredDocuments: readonly string[];
  readonly importantDisclosures: readonly string[];
  readonly isDemoData: true;
}

export const HEALTH_SCHEME_CATEGORIES: readonly {
  readonly value: 'all' | HealthSchemeCategory;
  readonly label: string;
}[] = [
  { value: 'all', label: 'All Approved Categories' },
  { value: 'preventive_care', label: 'Preventive Care' },
  { value: 'maternal_child', label: 'Maternal & Child Health' },
  { value: 'senior_support', label: 'Senior Citizen Support' },
  { value: 'chronic_care', label: 'Chronic Care Assistance' },
  { value: 'rural_access', label: 'Rural & District Access' },
];

/**
 * Illustrative scheme registry demonstrating the owner-approval gate.
 * Public and Citizen catalogue views MUST filter strictly to `approvalStatus === 'owner_approved'`.
 */
export const MOCK_HEALTH_SCHEMES: readonly MockHealthScheme[] = [
  {
    id: 'care-preventive-family',
    code: 'CN-SCH-PRV01',
    name: 'Community Preventive Screening Assistance (Illustrative)',
    category: 'preventive_care',
    categoryLabel: 'Preventive Care',
    approvalStatus: 'owner_approved',
    ownerApprovedAt: '2026-10-12',
    coverageScope: 'Annual diagnostic panels & preventive screenings',
    targetBeneficiaries: 'Verified Swasth Bharat Yojna household members (self, spouse, child, parent)',
    regionScope: 'Selected participating districts (Illustrative)',
    indicativeBenefitCapInr: 15000,
    assistanceType: 'Structured guidance & documentation facilitation',
    summary:
      'Assists verified households in preparing eligibility documentation for preventive diagnostic and early-detection health screenings.',
    eligibilityCriteria: [
      'Completed Swasth Bharat Yojna Member Profile Verification within the 30-day verification window',
      'Valid household member entry categorized under self, spouse, child, or parent',
      'Current residential proof matching an eligible participating district',
    ],
    requiredDocuments: [
      'Government-issued photo identity document (for profile verification)',
      'Address proof showing district and 6-digit PIN code',
      'Household member relationship declaration',
    ],
    importantDisclosures: [
      'Swasth Bharat Yojna is an independent assistance platform and is not a government authority.',
      'Scheme representation is illustrative and verified as owner-approved within this frontend .',
      'Submitting an application does not guarantee scheme approval or benefit disbursement.',
    ],
    isDemoData: true,
  },
  {
    id: 'maternal-wellness-support',
    code: 'CN-SCH-MAT02',
    name: 'Maternal & Early Childhood Wellness Aid (Illustrative)',
    category: 'maternal_child',
    categoryLabel: 'Maternal & Child Health',
    approvalStatus: 'owner_approved',
    ownerApprovedAt: '2026-10-18',
    coverageScope: 'Antenatal check-ups, institutional delivery prep & infant immunization guidance',
    targetBeneficiaries: 'Expectant mothers and children under 5 years in verified households',
    regionScope: 'Multi-district illustrative coverage',
    indicativeBenefitCapInr: 50000,
    assistanceType: 'Application checklist & document readiness support',
    summary:
      'Helps families organize antenatal records, identity proofs, and dependent documents for maternal and early-childhood health support programs.',
    eligibilityCriteria: [
      'Active verified household profile on Swasth Bharat Yojna',
      'Beneficiary listed as self, spouse, or dependent child',
      'Clinical antenatal registration record or birth record for newborn enrollment',
    ],
    requiredDocuments: [
      'Identity and age verification document of beneficiary',
      'Antenatal care card or clinical registration summary',
      'Residential district and 6-digit PIN verification proof',
    ],
    importantDisclosures: [
      'Swasth Bharat Yojna does not issue government maternity benefits or replace official public health registries.',
      'All eligibility checks on Swasth Bharat Yojna are informational only.',
    ],
    isDemoData: true,
  },
  {
    id: 'senior-mobility-chronic',
    code: 'CN-SCH-SEN03',
    name: 'Senior Citizen Geriatric & Diagnostic Aid (Illustrative)',
    category: 'senior_support',
    categoryLabel: 'Senior Citizen Support',
    approvalStatus: 'owner_approved',
    ownerApprovedAt: '2026-10-25',
    coverageScope: 'Periodic cardiac, diabetes, and geriatric diagnostic assistance',
    targetBeneficiaries: 'Verified household members and parents aged 60+ years',
    regionScope: 'Urban and semi-urban participating districts (Illustrative)',
    indicativeBenefitCapInr: 75000,
    assistanceType: 'Documentation facilitation & district admin review tracking',
    summary:
      'Structured support pathway for senior household members navigating diagnostic aid eligibility and periodic medical review documentation.',
    eligibilityCriteria: [
      'Beneficiary age 60 years or above with verified age proof',
      'Registered under self or parent relationship in a verified Swasth Bharat Yojna profile',
      'Complete medical prescription or diagnostic recommendation from a registered physician',
    ],
    requiredDocuments: [
      'Senior citizen age & identity proof',
      'Physician diagnostic recommendation summary',
      'District residence proof with valid 6-digit PIN code',
    ],
    importantDisclosures: [
      'Swasth Bharat Yojna is an independent platform; benefit approval depends on the administering program rules.',
      'Listed hospitals are never automatically labelled as cashless or network providers.',
    ],
    isDemoData: true,
  },
  {
    id: 'chronic-renal-cardiac',
    code: 'CN-SCH-CHR04',
    name: 'Chronic Care Continuity Program (Illustrative)',
    category: 'chronic_care',
    categoryLabel: 'Chronic Care Assistance',
    approvalStatus: 'owner_approved',
    ownerApprovedAt: '2026-11-02',
    coverageScope: 'Ongoing management documentation for hypertension, diabetes & cardiac care',
    targetBeneficiaries: 'Diagnosed adult members requiring recurring clinical follow-up',
    regionScope: 'District-scoped participating zones (Illustrative)',
    indicativeBenefitCapInr: 100000,
    assistanceType: 'Structured case file preparation & renewal tracking',
    summary:
      'Provides a structured checklist and timeline workflow for households organizing recurring chronic-care treatment documentation.',
    eligibilityCriteria: [
      'Verified Swasth Bharat Yojna member profile',
      'Clinical diagnosis summary from a licensed healthcare practitioner',
      'Residence within a participating district scope',
    ],
    requiredDocuments: [
      'Verified identity and address documents',
      'Recent clinical diagnosis and prescription summary',
      'Previous diagnostic reports where applicable',
    ],
    importantDisclosures: [
      'Swasth Bharat Yojna does not provide medical advice, treatment, or guaranteed funding.',
      'Displayed benefit caps are illustrative figures only.',
    ],
    isDemoData: true,
  },
  {
    id: 'rural-district-access',
    code: 'CN-SCH-RUR05',
    name: 'District Household Healthcare Access Support (Illustrative)',
    category: 'rural_access',
    categoryLabel: 'Rural & District Access',
    approvalStatus: 'owner_approved',
    ownerApprovedAt: '2026-11-08',
    coverageScope: 'Primary & secondary inpatient care documentation assistance',
    targetBeneficiaries: 'Verified households in underserved rural and semi-urban districts',
    regionScope: 'Participating rural districts (Illustrative)',
    indicativeBenefitCapInr: 150000,
    assistanceType: 'District + Scheme scoped review guidance',
    summary:
      'Simplifies multi-member household document collection and district-level verification steps for secondary healthcare assistance.',
    eligibilityCriteria: [
      'Completed ₹50 Member Profile Verification within 30 days of registration payment',
      'Residential proof matching a participating rural or semi-urban district',
      'Complete family roster (self, spouse, child, parent)',
    ],
    requiredDocuments: [
      'Household head identity proof',
      'District & 6-digit PIN code address verification',
      'Family relationship supporting documents',
    ],
    importantDisclosures: [
      'Not affiliated with or endorsed by any central or state government ministry.',
      'Only owner-approved schemes are published as active on Swasth Bharat Yojna.',
    ],
    isDemoData: true,
  },
  {
    id: 'draft-dental-pilot',
    code: 'CN-SCH-DRF06',
    name: 'Preventive Dental Pilot (Internal Draft — Excluded)',
    category: 'preventive_care',
    categoryLabel: 'Preventive Care',
    approvalStatus: 'draft',
    ownerApprovedAt: null,
    coverageScope: 'Internal draft only',
    targetBeneficiaries: 'Not yet approved for public display',
    regionScope: 'Internal',
    indicativeBenefitCapInr: 10000,
    assistanceType: 'Draft',
    summary: 'Unapproved internal draft record retained solely to verify owner-approval filtering.',
    eligibilityCriteria: ['Pending owner approval'],
    requiredDocuments: ['Pending'],
    importantDisclosures: ['Must never be displayed on public or citizen scheme catalogues.'],
    isDemoData: true,
  },
  {
    id: 'pending-vision-review',
    code: 'CN-SCH-PND07',
    name: 'Vision Screening Assistance (Pending Verification — Excluded)',
    category: 'preventive_care',
    categoryLabel: 'Preventive Care',
    approvalStatus: 'pending_verification',
    ownerApprovedAt: null,
    coverageScope: 'Pending owner verification',
    targetBeneficiaries: 'Not yet approved for public display',
    regionScope: 'Internal',
    indicativeBenefitCapInr: 12000,
    assistanceType: 'Pending verification',
    summary: 'Unapproved pending record retained solely to verify owner-approval filtering.',
    eligibilityCriteria: ['Pending owner approval'],
    requiredDocuments: ['Pending'],
    importantDisclosures: ['Must never be displayed on public or citizen scheme catalogues.'],
    isDemoData: true,
  },
];

/**
 * Returns strictly owner-approved schemes for public and citizen-facing routes.
 */
export function getOwnerApprovedSchemes(): readonly MockHealthScheme[] {
  return MOCK_HEALTH_SCHEMES.filter((scheme) => scheme.approvalStatus === 'owner_approved');
}

/**
 * Looks up a scheme strictly among owner-approved records so draft/pending records are never exposed.
 */
export function getOwnerApprovedSchemeById(schemeId: string): MockHealthScheme | undefined {
  return getOwnerApprovedSchemes().find((scheme) => scheme.id === schemeId);
}

