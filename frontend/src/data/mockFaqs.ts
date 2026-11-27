export type FaqCategory =
  | 'platform_independence'
  | 'verification_fee'
  | 'plans_and_schemes'
  | 'cards_and_claims'
  | 'hospitals_and_privacy';

export interface FaqItem {
  readonly id: string;
  readonly category: FaqCategory;
  readonly categoryLabel: string;
  readonly question: string;
  readonly answer: string;
}

export const FAQ_CATEGORIES: readonly {
  readonly value: 'all' | FaqCategory;
  readonly label: string;
}[] = [
  { value: 'all', label: 'All Topics' },
  { value: 'platform_independence', label: 'Platform & Independence' },
  { value: 'verification_fee', label: '₹50 Verification & 30-Day Window' },
  { value: 'plans_and_schemes', label: 'Plans & Schemes' },
  { value: 'cards_and_claims', label: 'Cards & Claims' },
  { value: 'hospitals_and_privacy', label: 'Hospitals & Privacy' },
];

export const MOCK_FAQS: readonly FaqItem[] = [
  {
    id: 'faq-independent-platform',
    category: 'platform_independence',
    categoryLabel: 'Platform & Independence',
    question: 'Is CareNest a government portal or an insurance company?',
    answer:
      'No. CareNest is an independent healthcare and insurance assistance platform. It is not affiliated with, endorsed by, or acting on behalf of any government authority, public agency, or insurer without verified evidence.',
  },
  {
    id: 'faq-simulation-mode',
    category: 'platform_independence',
    categoryLabel: 'Platform & Independence',
    question: 'Are the plans, schemes, and forms currently connected to live insurers or payment gateways?',
    answer:
      'No. This frontend application operates in Frontend-Only Simulation Mode using illustrative demonstration data. No real authentication, OTP delivery, payment processing, insurance underwriting, or backend data storage takes place here.',
  },
  {
    id: 'faq-verification-fee-50',
    category: 'verification_fee',
    categoryLabel: '₹50 Verification & 30-Day Window',
    question: 'What is the ₹50 Member Profile Verification fee, and is it an insurance premium?',
    answer:
      'The ₹50 one-time fee applies exclusively to the CareNest Member Profile Verification workflow (identity and household profile readiness). It is strictly separate from insurance premium payments and does not purchase or activate any insurance policy.',
  },
  {
    id: 'faq-30-day-deadline',
    category: 'verification_fee',
    categoryLabel: '₹50 Verification & 30-Day Window',
    question: 'How long do I have to complete member profile verification after paying the ₹50 fee?',
    answer:
      'Member profile verification must be completed within 30 days of a successful registration verification payment. If required identity or household documents are not completed within the 30-day window, the verification cycle expires and must be restarted per platform rules.',
  },
  {
    id: 'faq-family-relationships',
    category: 'verification_fee',
    categoryLabel: '₹50 Verification & 30-Day Window',
    question: 'Which household relationships are supported in CareNest family profiles?',
    answer:
      'CareNest household profiles support four clearly defined family relationships: Self, Spouse, Child, and Parent. Each member can be linked to profile verification and eligible assistance workflows.',
  },
  {
    id: 'faq-owner-approved-schemes',
    category: 'plans_and_schemes',
    categoryLabel: 'Plans & Schemes',
    question: 'Which health schemes are displayed on CareNest?',
    answer:
      'Only schemes that have been verified and marked owner-approved are presented as active on CareNest. Draft, pending-verification, or archived scheme records are strictly excluded from public and citizen catalogues.',
  },
  {
    id: 'faq-plan-comparison-guarantees',
    category: 'plans_and_schemes',
    categoryLabel: 'Plans & Schemes',
    question: 'Does comparing insurance plans on CareNest guarantee approval or exact premiums?',
    answer:
      'No. Plan listings and side-by-side comparisons are informational previews based on illustrative data. Final eligibility, premiums, waiting periods, and approval decisions depend solely on insurer underwriting and policy wording.',
  },
  {
    id: 'faq-conditional-cards',
    category: 'cards_and_claims',
    categoryLabel: 'Cards & Claims',
    question: 'When is an insurance card issued?',
    answer:
      'Insurance card issuance is strictly conditional on required underwriting, formal insurer approval, and actual policy issuance and activation. Completing profile verification or submitting an application does not automatically issue an insurance card.',
  },
  {
    id: 'faq-claims-guarantee',
    category: 'cards_and_claims',
    categoryLabel: 'Cards & Claims',
    question: 'Does CareNest guarantee claim settlement?',
    answer:
      'No. CareNest provides structured checklists and informational tracking assistance, but does not adjudicate medical claims or guarantee claim approval or settlement.',
  },
  {
    id: 'faq-hospital-finder-rules',
    category: 'hospitals_and_privacy',
    categoryLabel: 'Hospitals & Privacy',
    question: 'Are hospitals listed in the Hospital Finder automatically cashless or in-network?',
    answer:
      'No. Only verified hospital records are presented as verified, and CareNest never automatically labels listed hospitals as cashless or insurer-network. Always confirm cashless eligibility directly with your insurer and the hospital desk.',
  },
  {
    id: 'faq-essential-communications',
    category: 'hospitals_and_privacy',
    categoryLabel: 'Hospitals & Privacy',
    question: 'Why is there no standalone Citizen Notifications inbox on CareNest?',
    answer:
      'CareNest intentionally omits a standalone Citizen Notifications feed to avoid clutter. Essential communications are surfaced strictly inline within their core workflows: OTP verification, ₹50 verification payment receipts, and account security notices.',
  },
];

