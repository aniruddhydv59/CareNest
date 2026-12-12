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
 * Swasth Bharat Yojna Insurance Plan catalogue.
 */
export const MOCK_INSURANCE_PLANS: readonly MockInsurancePlan[] = [
  {
    id: 'free-5l-2yr',
    code: 'SBY-FREE-5L',
    name: '5 lakh free insurance plan for 2 years',
    category: 'family_floater',
    categoryLabel: 'Family Floater',
    providerLabel: 'Swasth Bharat Yojna Plan',
    sumInsuredInr: 500000,
    indicativeAnnualPremiumInr: 0,
    waitingPeriodMonths: 0,
    roomRentRule: 'Single private AC room',
    preHospitalizationDays: 30,
    postHospitalizationDays: 60,
    dayCareCovered: true,
    annualCheckupIncluded: true,
    copayPercent: 0,
    summary:
      '5 lakh free insurance plan for 2 years providing ₹5,00,000 family health coverage with inpatient, day-care, and pre/post hospitalization benefits.',
    eligibilitySummary: 'Verified Swasth Bharat Yojna member households.',
    keyHighlights: [
      '₹5,00,000 coverage per family — free for 2 years',
      'Covers listed day-care procedures without requiring a 24-hour inpatient stay',
      '30 days pre-hospitalization and 60 days post-hospitalization diagnostic coverage',
      'Zero mandatory co-pay for eligible verified members',
    ],
    exclusions: [
      'Cosmetic, experimental, or non-prescribed outpatient wellness procedures',
      'Claims arising from non-disclosed medical history during underwriting',
    ],
    underwritingNotes: [
      'Swasth Bharat Yojna is an independent assistance platform and does not issue policies directly.',
      'Insurance card issuance is conditional on verification completion and active policy activation.',
    ],
    isDemoData: true,
  },
];

export function getPlanById(planId: string): MockInsurancePlan | undefined {
  return MOCK_INSURANCE_PLANS.find((plan) => plan.id === planId);
}
