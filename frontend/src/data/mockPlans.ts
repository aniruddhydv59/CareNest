export type InsurancePlanCategory =
  | 'family_floater'
  | 'individual'
  | 'senior_care'
  | 'maternity_plus'
  | 'critical_illness';

export interface MockInsurancePlan {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly category: InsurancePlanCategory;
  readonly categoryLabel: string;
  readonly providerLabel: string;
  readonly sumInsuredInr: number;
  readonly indicativeAnnualPremiumInr: number;
  readonly waitingPeriodMonths: number;
  readonly roomRentRule: string;
  readonly preHospitalizationDays: number;
  readonly postHospitalizationDays: number;
  readonly dayCareCovered: boolean;
  readonly annualCheckupIncluded: boolean;
  readonly copayPercent: number;
  readonly summary: string;
  readonly eligibilitySummary: string;
  readonly keyHighlights: readonly string[];
  readonly exclusions: readonly string[];
  readonly underwritingNotes: readonly string[];
  readonly isDemoData: true;
}

export const INSURANCE_PLAN_CATEGORIES: readonly {
  readonly value: 'all' | InsurancePlanCategory;
  readonly label: string;
}[] = [
  { value: 'all', label: 'All Categories' },
  { value: 'family_floater', label: 'Family Floater' },
  { value: 'individual', label: 'Individual Cover' },
  { value: 'senior_care', label: 'Senior Care' },
  { value: 'maternity_plus', label: 'Maternity & Newborn' },
  { value: 'critical_illness', label: 'Critical Illness' },
];

/**
 * Illustrative frontend-only catalogue for Phase 2 informational browsing and comparison.
 * Does not represent live insurer quotes, endorsements, or guaranteed underwriting approval.
 */
export const MOCK_INSURANCE_PLANS: readonly MockInsurancePlan[] = [
  {
    id: 'family-shield-5l',
    code: 'CN-PLAN-FAM05',
    name: 'Family Shield Essential (Illustrative)',
    category: 'family_floater',
    categoryLabel: 'Family Floater',
    providerLabel: 'Illustrative Insurer Profile A',
    sumInsuredInr: 500000,
    indicativeAnnualPremiumInr: 9850,
    waitingPeriodMonths: 24,
    roomRentRule: 'Single private AC room',
    preHospitalizationDays: 30,
    postHospitalizationDays: 60,
    dayCareCovered: true,
    annualCheckupIncluded: true,
    copayPercent: 0,
    summary:
      'Shared household cover structured for self, spouse, and dependent children with standard inpatient and day-care benefits.',
    eligibilitySummary: 'Adults aged 18–60 years; dependent children aged 91 days–25 years.',
    keyHighlights: [
      'Shared ₹5,00,000 illustrative annual sum insured across eligible household members',
      'Covers listed day-care procedures without requiring a 24-hour inpatient stay',
      '30 days pre-hospitalization and 60 days post-hospitalization diagnostic coverage',
      'Zero mandatory co-pay for standard entry ages under illustrative terms',
    ],
    exclusions: [
      'Pre-existing conditions during the initial 24-month illustrative waiting period',
      'Cosmetic, experimental, or non-prescribed outpatient wellness procedures',
      'Claims arising from non-disclosed medical history during underwriting',
    ],
    underwritingNotes: [
      'Final premium, loadings, and policy issuance depend strictly on insurer medical underwriting.',
      'Swasth Bharat Yojna does not guarantee approval, coverage activation, or claim settlement.',
      'Insurance card issuance is conditional on underwriting completion and active policy issuance.',
    ],
    isDemoData: true,
  },
  {
    id: 'family-comprehensive-10l',
    code: 'CN-PLAN-FAM10',
    name: 'Family Comprehensive Plus (Illustrative)',
    category: 'family_floater',
    categoryLabel: 'Family Floater',
    providerLabel: 'Illustrative Insurer Profile B',
    sumInsuredInr: 1000000,
    indicativeAnnualPremiumInr: 16400,
    waitingPeriodMonths: 24,
    roomRentRule: 'No room category sub-limit',
    preHospitalizationDays: 60,
    postHospitalizationDays: 90,
    dayCareCovered: true,
    annualCheckupIncluded: true,
    copayPercent: 0,
    summary:
      'Higher-limit family floater designed for multi-member households seeking broader hospitalization and extended follow-up support.',
    eligibilitySummary: 'Adults aged 18–65 years; up to 2 adults and 3 dependent children.',
    keyHighlights: [
      '₹10,00,000 illustrative annual sum insured with no room-rent category cap',
      'Extended 60 days pre-hospitalization and 90 days post-hospitalization window',
      'Annual preventive health screening for covered adult household members',
      'Illustrative restoration benefit for unrelated subsequent hospitalizations',
    ],
    exclusions: [
      'Specified slow-growing conditions during initial 24-month illustrative waiting period',
      'Non-medical consumables unless explicitly added under policy wording',
      'Unverified or non-allopathic treatments outside policy schedule',
    ],
    underwritingNotes: [
      'Applicants above age 45 may require pre-policy medical tele-screening or clinical tests.',
      'Illustrative rates exclude statutory taxes and optional rider charges.',
      'Separate from Swasth Bharat Yojna’s ₹50 one-time Member Profile Verification fee.',
    ],
    isDemoData: true,
  },
  {
    id: 'individual-core-3l',
    code: 'CN-PLAN-IND03',
    name: 'Individual Core Care (Illustrative)',
    category: 'individual',
    categoryLabel: 'Individual Cover',
    providerLabel: 'Illustrative Insurer Profile A',
    sumInsuredInr: 300000,
    indicativeAnnualPremiumInr: 5600,
    waitingPeriodMonths: 36,
    roomRentRule: 'Up to 1% of sum insured / day',
    preHospitalizationDays: 30,
    postHospitalizationDays: 60,
    dayCareCovered: true,
    annualCheckupIncluded: false,
    copayPercent: 0,
    summary:
      'Entry-level individual hospitalization profile for young adults seeking straightforward inpatient protection.',
    eligibilitySummary: 'Individuals aged 18–55 years residing in India.',
    keyHighlights: [
      'Dedicated ₹3,00,000 illustrative individual sum insured',
      'Standard inpatient hospitalization, ICU, and listed day-care procedures',
      'Ambulance assistance up to illustrative per-hospitalization sub-limit',
      'Streamlined documentation checklist for individual applicants',
    ],
    exclusions: [
      '36-month illustrative waiting period for declared pre-existing conditions',
      'Routine outpatient dental, vision, or preventive check-ups',
      'Maternity and newborn expenses are not included in this base profile',
    ],
    underwritingNotes: [
      'Actual insurer terms, sub-limits, and waiting periods govern any issued policy.',
      'Swasth Bharat Yojna provides informational comparison only and is not an insurance underwriter.',
    ],
    isDemoData: true,
  },
  {
    id: 'senior-dignity-7l',
    code: 'CN-PLAN-SEN07',
    name: 'Senior Care Dignity (Illustrative)',
    category: 'senior_care',
    categoryLabel: 'Senior Care',
    providerLabel: 'Illustrative Insurer Profile C',
    sumInsuredInr: 700000,
    indicativeAnnualPremiumInr: 22900,
    waitingPeriodMonths: 12,
    roomRentRule: 'Single private standard room',
    preHospitalizationDays: 30,
    postHospitalizationDays: 60,
    dayCareCovered: true,
    annualCheckupIncluded: true,
    copayPercent: 15,
    summary:
      'Tailored illustrative coverage profile for parents and senior citizens with shortened pre-existing waiting period and mandatory co-pay.',
    eligibilitySummary: 'Senior citizens aged 60–75 years (parents or self).',
    keyHighlights: [
      'Shorter 12-month illustrative waiting period for declared pre-existing conditions',
      'Covers age-related day-care procedures including cataract up to schedule limits',
      'Annual preventive cardiac and metabolic check-up panel included',
      'Clear 15% co-pay disclosure upfront for predictable out-of-pocket planning',
    ],
    exclusions: [
      'Mandatory 15% co-pay applies on admissible claims under illustrative wording',
      'Custodial, domiciliary nursing without hospitalization necessity',
      'Undeclared chronic illnesses prior to underwriting review',
    ],
    underwritingNotes: [
      'Pre-policy medical examination is typically required by insurers for senior applicants.',
      'Approval and policy activation remain strictly at the insurer’s discretion.',
    ],
    isDemoData: true,
  },
  {
    id: 'maternity-family-8l',
    code: 'CN-PLAN-MAT08',
    name: 'Maternity & Newborn Shield (Illustrative)',
    category: 'maternity_plus',
    categoryLabel: 'Maternity & Newborn',
    providerLabel: 'Illustrative Insurer Profile B',
    sumInsuredInr: 800000,
    indicativeAnnualPremiumInr: 18200,
    waitingPeriodMonths: 24,
    roomRentRule: 'Single private AC room',
    preHospitalizationDays: 60,
    postHospitalizationDays: 90,
    dayCareCovered: true,
    annualCheckupIncluded: true,
    copayPercent: 0,
    summary:
      'Illustrative family plan combining inpatient cover with maternity hospitalization and initial newborn care after waiting periods.',
    eligibilitySummary: 'Married couples aged 21–45 years under family floater structure.',
    keyHighlights: [
      '₹8,00,000 illustrative base sum insured with defined maternity sub-limits',
      'Initial newborn hospitalization and first-year scheduled vaccination support',
      '60 days pre-hospitalization and 90 days post-hospitalization coverage',
      'Zero co-pay under standard illustrative terms',
    ],
    exclusions: [
      '24-month illustrative maternity waiting period before delivery benefits activate',
      'Infertility treatments and elective non-medically indicated procedures',
      'Outpatient consultations beyond listed pre/post-hospitalization windows',
    ],
    underwritingNotes: [
      'Maternity waiting periods apply strictly from the active policy inception date.',
      'Verify exact delivery and newborn sub-limits in the insurer policy schedule before purchase.',
    ],
    isDemoData: true,
  },
  {
    id: 'critical-care-15l',
    code: 'CN-PLAN-CRI15',
    name: 'Critical Illness Support (Illustrative)',
    category: 'critical_illness',
    categoryLabel: 'Critical Illness',
    providerLabel: 'Illustrative Insurer Profile C',
    sumInsuredInr: 1500000,
    indicativeAnnualPremiumInr: 12450,
    waitingPeriodMonths: 3,
    roomRentRule: 'Lump-sum benefit (no room cap)',
    preHospitalizationDays: 0,
    postHospitalizationDays: 0,
    dayCareCovered: false,
    annualCheckupIncluded: true,
    copayPercent: 0,
    summary:
      'Fixed-benefit illustrative supplement designed to provide lump-sum financial support upon confirmed diagnosis of listed major illnesses.',
    eligibilitySummary: 'Individuals aged 21–60 years; subject to medical underwriting.',
    keyHighlights: [
      '₹15,00,000 illustrative lump-sum benefit upon confirmed diagnosis of listed conditions',
      '90-day initial waiting period and 30-day survival clause under illustrative terms',
      'Can complement an existing indemnity hospitalization policy',
      'Includes annual preventive biomarker health check-up',
    ],
    exclusions: [
      'Conditions diagnosed within the initial 90-day waiting period',
      'Pre-existing major illnesses and congenital anomalies',
      'Non-listed minor illnesses or routine inpatient procedures',
    ],
    underwritingNotes: [
      'Benefit triggers require confirmed specialist diagnosis matching insurer clinical definitions.',
      'Swasth Bharat Yojna does not adjudicate medical diagnoses or guarantee claim payouts.',
    ],
    isDemoData: true,
  },
];

export function getPlanById(planId: string): MockInsurancePlan | undefined {
  return MOCK_INSURANCE_PLANS.find((plan) => plan.id === planId);
}

