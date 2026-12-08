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
    question: 'Is Swasth Bharat Yojna a government portal or an insurance company?',
    answer:
      'No. Swasth Bharat Yojna is an independent healthcare and insurance assistance platform. It is not affiliated with, endorsed by, or acting on behalf of any government authority, public agency, or insurer without verified evidence.',
  },
  {
    id: 'faq-simulation-mode',
    category: 'platform_independence',
    categoryLabel: 'Platform & Independence',
    question: 'Are the plans, schemes, and forms currently connected to live insurers or payment gateways?',
    answer:
      'No. This frontend application operates in Mode using illustrative data. No real authentication, OTP delivery, payment processing, insurance underwriting, or backend data storage takes place here.',
  },
  {
    id: 'faq-verification-fee-50',
    category: 'verification_fee',
    categoryLabel: '₹50 Verification & 30-Day Window',
    question: 'What is the ₹50 Member Profile Verification fee, and is it an insurance premium?',
    answer:
      'The ₹50 one-time fee applies exclusively to the Swasth Bharat Yojna Member Profile Verification workflow (identity and household profile readiness). It is strictly separate from insurance premium payments and does not purchase or activate any insurance policy.',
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
    question: 'Which household relationships are supported in Swasth Bharat Yojna family profiles?',
    answer:
      'Swasth Bharat Yojna household profiles support five clearly defined family relationships: Self, Spouse, Child, Parent, and Sibling. Each member can be linked to profile verification and eligible assistance workflows.',
  },
  {
    id: 'faq-owner-approved-schemes',
    category: 'plans_and_schemes',
    categoryLabel: 'Plans & Schemes',
    question: 'Which health schemes are displayed on Swasth Bharat Yojna?',
    answer:
      'Only schemes that have been verified and marked owner-approved are presented as active on Swasth Bharat Yojna. Draft, pending-verification, or archived scheme records are strictly excluded from public and citizen catalogues.',
  },
  {
    id: 'faq-plan-comparison-guarantees',
    category: 'plans_and_schemes',
    categoryLabel: 'Plans & Schemes',
    question: 'Does comparing insurance plans on Swasth Bharat Yojna guarantee approval or exact premiums?',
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
    question: 'Does Swasth Bharat Yojna guarantee claim settlement?',
    answer:
      'No. Swasth Bharat Yojna provides structured checklists and informational tracking assistance, but does not adjudicate medical claims or guarantee claim approval or settlement.',
  },
  {
    id: 'faq-hospital-finder-rules',
    category: 'hospitals_and_privacy',
    categoryLabel: 'Hospitals & Privacy',
    question: 'Are hospitals listed in the Hospital Finder automatically cashless or in-network?',
    answer:
      'No. Only verified hospital records are presented as verified, and Swasth Bharat Yojna never automatically labels listed hospitals as cashless or insurer-network. Always confirm cashless eligibility directly with your insurer and the hospital desk.',
  },
  {
    id: 'faq-essential-communications',
    category: 'hospitals_and_privacy',
    categoryLabel: 'Hospitals & Privacy',
    question: 'Why is there no standalone Citizen Notifications inbox on Swasth Bharat Yojna?',
    answer:
      'Swasth Bharat Yojna intentionally omits a standalone Citizen Notifications feed to avoid clutter. Essential communications are surfaced strictly inline within their core workflows: OTP verification, ₹50 verification payment receipts, and account security notices.',
  },
];

