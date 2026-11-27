export type LegalDocumentSlug =
  | 'privacy-policy'
  | 'terms-and-conditions'
  | 'disclaimer'
  | 'refund-cancellation-policy'
  | 'data-protection'
  | 'security';

export interface LegalDocumentSection {
  readonly id: string;
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[];
}

export interface LegalDocument {
  readonly slug: LegalDocumentSlug;
  readonly routePath: string;
  readonly title: string;
  readonly shortTitle: string;
  readonly summary: string;
  readonly effectiveDate: string;
  readonly lastReviewed: string;
  readonly complianceTag: string;
  readonly keyTakeaways: readonly string[];
  readonly sections: readonly LegalDocumentSection[];
}

export const LEGAL_DOCUMENTS: readonly LegalDocument[] = [
  {
    slug: 'privacy-policy',
    routePath: '/legal/privacy-policy',
    title: 'Privacy Policy',
    shortTitle: 'Privacy Policy',
    summary:
      'Explains how CareNest handles user-supplied household, contact, and verification details and clarifies the current frontend-only simulation scope.',
    effectiveDate: '1 November 2026',
    lastReviewed: '25 November 2026',
    complianceTag: 'Transparency & Simulation Clarity',
    keyTakeaways: [
      'Current frontend build runs strictly in browser simulation mode with no live server storage.',
      'Essential communications are limited to OTP, payment, and account security workflows.',
      'CareNest does not sell personal health or family profile data to third-party brokers.',
    ],
    sections: [
      {
        id: 'scope-and-simulation',
        heading: '1. Scope & Frontend Simulation Notice',
        paragraphs: [
          'CareNest is an independent healthcare and insurance assistance platform. In the current frontend-only release, interactive forms (including Contact Us, authentication previews, and document checklists) operate strictly within local browser memory for demonstration and UX verification.',
          'Do not submit sensitive personal identification numbers, live financial credentials, or confidential clinical records into this frontend preview environment.',
        ],
      },
      {
        id: 'information-categories',
        heading: '2. Categories of Information in Planned Workflows',
        paragraphs: [
          'In a production deployment, CareNest is designed to collect only information strictly necessary to assist with member profile verification, household organization, and scheme documentation readiness:',
        ],
        bullets: [
          'Identity and contact information (name, mobile number, email, residential district, and 6-digit PIN code).',
          'Household roster details restricted to four supported relationships: self, spouse, child, and parent.',
          'Verification documents uploaded by citizens for profile or scheme eligibility review.',
          'Essential workflow records tied to OTP verification, ₹50 profile verification fee receipts, and security logs.',
        ],
      },
      {
        id: 'essential-communications',
        heading: '3. Essential Communications Only',
        paragraphs: [
          'CareNest intentionally excludes a standalone Citizen Notifications inbox or promotional broadcast feed. Communications are strictly limited to essential OTP verification, verification fee payment status/receipts, and account security notices.',
        ],
      },
      {
        id: 'user-rights',
        heading: '4. Access, Correction & Deletion Rights',
        paragraphs: [
          'Users retain the right to review, correct, or request deletion of profile records subject to applicable legal and audit retention requirements. Inquiries regarding privacy practices may be submitted through the CareNest Contact Us page.',
        ],
      },
    ],
  },
  {
    slug: 'terms-and-conditions',
    routePath: '/legal/terms-and-conditions',
    title: 'Terms and Conditions',
    shortTitle: 'Terms & Conditions',
    summary:
      'Governs use of the CareNest independent assistance platform, verification workflow terms, and strict non-guarantee clauses.',
    effectiveDate: '1 November 2026',
    lastReviewed: '25 November 2026',
    complianceTag: 'Platform Usage & Boundaries',
    keyTakeaways: [
      'CareNest is an independent assistance platform — not an insurer or government body.',
      'The ₹50 one-time verification fee is strictly separate from insurance premiums.',
      'No insurance approval, card issuance, or claim settlement is guaranteed.',
    ],
    sections: [
      {
        id: 'independent-role',
        heading: '1. Independent Platform Role',
        paragraphs: [
          'CareNest provides structured healthcare information, illustrative plan comparisons, owner-approved scheme checklists, and verification workflow assistance. CareNest is not an insurance company, licensed underwriter, healthcare provider, or government authority.',
        ],
      },
      {
        id: 'verification-terms',
        heading: '2. Member Profile Verification & 30-Day Window',
        paragraphs: [
          'Access to assisted scheme application workflows requires completing CareNest Member Profile Verification. A one-time ₹50 Member Profile Verification fee applies strictly to profile verification administration and is completely separate from any insurance premium.',
          'Members must complete all required verification steps within 30 days of successful registration payment. Incomplete profiles after 30 days expire and require re-initiation.',
        ],
      },
      {
        id: 'no-guarantees',
        heading: '3. Non-Guarantee of Approval, Coverage, Cards, or Claims',
        paragraphs: [
          'All plan comparisons, eligibility checklists, and scheme summaries are informational. CareNest does not guarantee insurance underwriting approval, policy issuance, scheme enrollment, or claim settlement.',
        ],
        bullets: [
          'Insurance card issuance is strictly conditional on required underwriting, insurer approval, and actual policy activation.',
          'Hospital listings reflect verified facility records only and never imply automatic cashless or insurer-network status.',
          'Only schemes that have completed verification and owner approval are presented as active.',
        ],
      },
      {
        id: 'acceptable-use',
        heading: '4. User Responsibilities & Role Isolation',
        paragraphs: [
          'Users must provide accurate information and must not attempt to access restricted Admin or Super Admin portals without authorization. Misrepresentation of identity or documents may result in profile rejection.',
        ],
      },
    ],
  },
  {
    slug: 'disclaimer',
    routePath: '/legal/disclaimer',
    title: 'Platform Disclaimer',
    shortTitle: 'Disclaimer',
    summary:
      'Explicit non-government, non-insurer, non-medical, and frontend simulation disclosures governing all CareNest pages.',
    effectiveDate: '1 November 2026',
    lastReviewed: '25 November 2026',
    complianceTag: 'Non-Government & Non-Insurer Notice',
    keyTakeaways: [
      'Not affiliated with, endorsed by, or acting on behalf of any government authority.',
      'No insurer partnership is implied without verified, explicitly published evidence.',
      'Informational content does not constitute medical, legal, or financial advice.',
    ],
    sections: [
      {
        id: 'non-government-statement',
        heading: '1. Non-Government Affiliation Disclosure',
        paragraphs: [
          'CareNest is an independent private technology platform. CareNest is not affiliated with, endorsed by, sponsored by, or acting on behalf of any central government ministry, state health department, statutory authority, or public insurance agency.',
        ],
      },
      {
        id: 'non-insurer-statement',
        heading: '2. No Unverified Insurer Partnership',
        paragraphs: [
          'CareNest does not represent or imply any formal partnership, agency, or brokerage relationship with any insurance company unless backed by verified, explicitly documented evidence. Plan names and figures displayed in this frontend release are illustrative demo records.',
        ],
      },
      {
        id: 'hospital-and-scheme-accuracy',
        heading: '3. Hospital & Scheme Information Boundaries',
        paragraphs: [
          'Hospital directory entries are displayed as verified only after verification checks are completed. CareNest never automatically tags any listed hospital as cashless or part of an insurer network. Patients should verify cashless admission eligibility directly with the hospital and insurer before treatment.',
          'Health schemes are published as active only after verification and explicit owner approval.',
        ],
      },
      {
        id: 'no-medical-advice',
        heading: '4. Not Medical or Legal Advice',
        paragraphs: [
          'Nothing on CareNest constitutes clinical medical advice, diagnosis, or legal counsel. Always consult qualified healthcare professionals for medical decisions and review official insurer policy schedules before purchasing coverage.',
        ],
      },
    ],
  },
  {
    slug: 'refund-cancellation-policy',
    routePath: '/legal/refund-cancellation-policy',
    title: 'Refund and Cancellation Policy',
    shortTitle: 'Refund & Cancellation',
    summary:
      'Clearly defines refund, expiry, and cancellation rules for the ₹50 one-time Member Profile Verification fee and distinguishes it from insurance premiums.',
    effectiveDate: '1 November 2026',
    lastReviewed: '25 November 2026',
    complianceTag: '₹50 Verification Fee Rules',
    keyTakeaways: [
      '₹50 verification fee covers profile verification administration only — never insurance premiums.',
      '30-day completion window begins immediately upon successful registration payment.',
      'Current frontend build processes zero real payments (simulation receipts only).',
    ],
    sections: [
      {
        id: 'simulation-payment-clarity',
        heading: '1. Frontend Simulation Payment Notice',
        paragraphs: [
          'In this frontend-only demonstration release, no real UPI, card, or bank payments are collected or processed. Any ₹50 payment confirmation or receipt displayed is strictly a local simulation.',
        ],
      },
      {
        id: 'fee-separation',
        heading: '2. Strict Separation from Insurance Premiums',
        paragraphs: [
          'The ₹50 one-time Member Profile Verification fee is solely an administrative profile verification charge on CareNest. It is not an insurance premium, policy deposit, or claim fee. Insurance policy cancellations and premium refunds are governed exclusively by the respective insurer’s policy terms and regulatory free-look rules.',
        ],
      },
      {
        id: 'refund-eligibility',
        heading: '3. Verification Fee Refund & Expiry Rules',
        paragraphs: [
          'In a live production environment, the ₹50 Member Profile Verification fee follows these transparent boundaries:',
        ],
        bullets: [
          'Duplicate technical debit: Automatically reconciled or refunded to the original payment source upon verification.',
          'Cancellation before verification review begins: Eligible for review within 48 hours of payment if no document review action has started.',
          'Once profile verification review starts or completes: Non-refundable, as administrative review resources have been expended.',
          '30-day deadline expiry: If required documents are not submitted within 30 days of successful payment, the verification window expires without automatic refund.',
        ],
      },
      {
        id: 'dispute-resolution',
        heading: '4. Support & Resolution Process',
        paragraphs: [
          'Users with billing or verification status questions may submit a support inquiry via the Contact Us page (or Citizen Support Tickets once authenticated) referencing their verification payment receipt ID.',
        ],
      },
    ],
  },
  {
    slug: 'data-protection',
    routePath: '/legal/data-protection',
    title: 'Data Protection Information',
    shortTitle: 'Data Protection',
    summary:
      'Outlines CareNest’s data minimization, household record governance, and document handling principles.',
    effectiveDate: '1 November 2026',
    lastReviewed: '25 November 2026',
    complianceTag: 'Citizen & Household Data Standards',
    keyTakeaways: [
      'Data minimization restricts collection to essential identity, household, and verification fields.',
      'Admin visibility is scoped strictly to assigned District + Scheme combinations.',
      'No personal data leaves the browser in this frontend-only release.',
    ],
    sections: [
      {
        id: 'data-minimization',
        heading: '1. Purpose Limitation & Data Minimization',
        paragraphs: [
          'CareNest’s architecture collects only structured fields required for profile verification, household organization (self, spouse, child, parent), and owner-approved scheme documentation readiness.',
        ],
      },
      {
        id: 'scoped-access-control',
        heading: '2. Least-Privilege & District + Scheme Scoping',
        paragraphs: [
          'Operational governance is designed around strict least-privilege separation:',
        ],
        bullets: [
          'Citizens access only their own household profile, documents, and applications.',
          'Admins operate within an isolated portal and are scoped strictly to assigned District + Scheme combinations.',
          'Super Admins oversee governance, owner-approved scheme publication, hospital verification, and audit logs in a separate portal.',
        ],
      },
      {
        id: 'document-handling',
        heading: '3. Document Verification & Retention Hygiene',
        paragraphs: [
          'Document upload interfaces validate file type and size client-side before submission. In the current frontend-only phase, no files are transmitted to external servers.',
        ],
      },
      {
        id: 'accuracy-and-updates',
        heading: '4. Record Accuracy & Correction Workflows',
        paragraphs: [
          'When verification or scheme applications require clarification, structured additional-document and correction/resubmission workflows preserve auditability without requiring citizens to recreate entire profiles.',
        ],
      },
    ],
  },
  {
    slug: 'security',
    routePath: '/legal/security',
    title: 'Security Information',
    shortTitle: 'Security Information',
    summary:
      'Describes CareNest’s portal isolation model, essential security communications, and responsible vulnerability disclosure practices.',
    effectiveDate: '1 November 2026',
    lastReviewed: '25 November 2026',
    complianceTag: 'Role Isolation & Session Hygiene',
    keyTakeaways: [
      'Strict layout and route isolation separates Public, Citizen, Admin, and Super Admin portals.',
      'Admin and Super Admin logins never share authentication routes with Citizens.',
      'Essential security notices are delivered inline without promotional notification noise.',
    ],
    sections: [
      {
        id: 'portal-isolation',
        heading: '1. Strict Multi-Portal Isolation',
        paragraphs: [
          'CareNest enforces clear architectural isolation across five distinct layout boundaries: Public/Legal (`/`), Citizen Authentication (`/auth/*`), Citizen Portal (`/citizen/*`), Admin Portal (`/admin/*`), and Super Admin Portal (`/super-admin/*`).',
          'Admin and Super Admin login routes remain completely separate from Citizen authentication flows and never share navigation menus or portal chrome.',
        ],
      },
      {
        id: 'otp-and-session-hygiene',
        heading: '2. OTP, Payment & Account Security Hygiene',
        paragraphs: [
          'Essential security workflows—such as mobile OTP verification, verification fee confirmation, and account security alerts—are surfaced directly inside their respective flows. CareNest never asks users to share OTPs over phone calls, email, or external chat apps.',
        ],
      },
      {
        id: 'frontend-security-practices',
        heading: '3. Client-Side Validation & Safe Rendering',
        paragraphs: [
          'All user inputs are validated using strict TypeScript types and Zod schemas, and rendered through React’s default XSS-safe DOM escaping without raw HTML injection.',
        ],
      },
      {
        id: 'responsible-reporting',
        heading: '4. Reporting a Security Concern',
        paragraphs: [
          'If you observe a UI security concern, broken access boundary, or misleading compliance disclosure, please report it via the CareNest Contact Us page selecting the "Security & Compliance" topic.',
        ],
      },
    ],
  },
];

export function getLegalDocumentBySlug(slug: LegalDocumentSlug): LegalDocument {
  const document = LEGAL_DOCUMENTS.find((item) => item.slug === slug);
  if (!document) {
    throw new Error(`Unknown legal document slug: ${slug}`);
  }
  return document;
}

