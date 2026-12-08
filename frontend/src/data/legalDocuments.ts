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
      'Explains how Swasth Bharat Yojna handles user-supplied household, contact, and verification details and clarifies the current scope.',
    effectiveDate: '1 November 2026',
    lastReviewed: '8 December 2026',
    complianceTag: 'DPDP & Transparency',
    keyTakeaways: [
      'Profile, household, and verification records are securely managed under your Swasth Bharat Yojna account.',
      'All data is encrypted in transit (HTTPS/TLS); Swasth Bharat Yojna never sells your personal data.',
      'You can withdraw optional consent in Settings or permanently delete your account at /delete-account.',
    ],
    sections: [
      {
        id: 'scope',
        heading: '1. Who We Are & Scope',
        paragraphs: [
          'Swasth Bharat Yojna (swasthbharatyojna.com) is an independent healthcare and insurance assistance platform operated from India (Contact: support.sbyhealthservices@gmail.com). Swasth Bharat Yojna helps citizens organize household details, review health plan comparisons, and complete ₹50 Member Profile Verification.',
          'Swasth Bharat Yojna is not a government authority or insurance company; never share one-time passwords (OTPs) or banking PINs with anyone.',
        ],
      },
      {
        id: 'information-categories',
        heading: '2. Personal Data & SDKs We Collect',
        paragraphs: [
          'Swasth Bharat Yojna and its integrated service SDKs collect only the personal data strictly necessary to create your account, run verification workflows, and process payments:',
        ],
        bullets: [
          'Account & Profile Info: Full name, 10-digit mobile number, email address, date of birth, gender, state, district, residential address, and saved preferred hospital IDs.',
          'Household & Nominee Info: Family member name, relationship (self, spouse, child, parent, sibling), date of birth, gender, optional contact details; Data Rights Nominee (name, relationship, contact); and parent/guardian name & mobile for under-18 applicants.',
          'Uploaded Documents: Identity/address proof files (PDF, JPEG, PNG) stored privately in encrypted cloud storage.',
          'Payments & Verification: Razorpay payment/order references, UTR references, and ₹50 verification status.',
          'Support & Grievance Records: Data privacy grievance tickets (category, subject, description) and contact inquiry submissions.',
          'Technical & Security Metadata: Session tokens, IP address, browser user-agent, consent timestamps (consent_logs), and 1-year anonymized security/audit retention logs.',
        ],
      },
      {
        id: 'sharing-and-sdks',
        heading: '3. Why We Use Data & Third-Party Service Providers',
        paragraphs: [
          'We use your data strictly to create and authenticate your account, verify member profiles, process scheme applications, and send optional scheme alerts only if you explicitly opt in. We do NOT sell your personal data.',
          'We share data only with essential infrastructure & SDK providers under strict confidentiality:',
        ],
        bullets: [
          'MSG91: Delivers SMS OTPs for secure login and registration.',
          'Razorpay: Processes the ₹50 per-member verification fee.',
          'Supabase Storage (S3) & MongoDB Atlas: Stores encrypted citizen profiles, consent logs, and private verification documents.',
        ],
      },
      {
        id: 'retention-and-security',
        heading: '4. Data Retention, 1-Year Audit Logs & Security',
        paragraphs: [
          'When you delete your account, your citizen profile, family roster, and uploaded documents (Supabase S3 / GridFS) are erased immediately. Under DPDP Rules (Rule 6(1)(e) and Rule 8(3)), anonymized security and audit retention logs (containing no personal contact details) are retained for 1 year and then purged, unless longer retention is required by Indian tax or payment law.',
          'All data is encrypted in transit using HTTPS/TLS, authentication uses HttpOnly/signed JWT sessions, and access to private documents is strictly restricted to the owning citizen and authorized verification officers.',
        ],
      },
      {
        id: 'user-rights',
        heading: '5. Your DPDP Rights: Access, Nominate, Withdraw, Delete & Children',
        paragraphs: [
          'Right to Access & Data Portability (Section 11): View processor sharing details and download your personal data as JSON in Account Settings (/dashboard/settings).',
          'Right to Withdraw Consent & Delete (Sections 6 & 12): Withdraw optional consent anytime in Settings, or permanently delete your account in Settings or at https://swasthbharatyojna.com/delete-account.',
          'Right to Nominate (Section 14): Record a Data Rights Nominee in Account Settings to exercise your data rights in case of incapacity or death.',
          'Children (Section 9): Registration for users under 18 requires verifiable parent or legal guardian consent.',
        ],
      },
      {
        id: 'grievance',
        heading: '6. Operating Entity, Grievance Officer & Privacy Contact',
        paragraphs: [
          'Platform Operator: [LEGAL ENTITY NAME — VERIFY BEFORE LAUNCH] | Registered Address: [REGISTERED OFFICE ADDRESS — VERIFY BEFORE LAUNCH] | Website: https://swasthbharatyojna.com.',
          'For privacy questions, consent withdrawal, or data deletion requests, contact our Grievance Officer: Shivam Kumar — Email: support.sbyhealthservices@gmail.com. We acknowledge and reply within 7 working days. Last updated: 8 December 2026.',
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
      'Governs use of the Swasth Bharat Yojna independent assistance platform, verification workflow terms, and strict non-guarantee clauses.',
    effectiveDate: '1 November 2026',
    lastReviewed: '25 November 2026',
    complianceTag: 'Platform Usage & Boundaries',
    keyTakeaways: [
      'Swasth Bharat Yojna is an independent assistance platform — not an insurer or government body.',
      'The ₹50 one-time verification fee is strictly separate from insurance premiums.',
      'No insurance approval, card issuance, or claim settlement is guaranteed.',
    ],
    sections: [
      {
        id: 'independent-role',
        heading: '1. Independent Platform Role',
        paragraphs: [
          'Swasth Bharat Yojna provides structured healthcare information, illustrative plan comparisons, owner-approved scheme checklists, and verification workflow assistance. Swasth Bharat Yojna is not an insurance company, licensed underwriter, healthcare provider, or government authority.',
        ],
      },
      {
        id: 'verification-terms',
        heading: '2. Member Profile Verification & 30-Day Window',
        paragraphs: [
          'Access to assisted scheme application workflows requires completing Swasth Bharat Yojna Member Profile Verification. A one-time ₹50 Member Profile Verification fee applies strictly to profile verification administration and is completely separate from any insurance premium.',
          'Members must complete all required verification steps within 30 days of successful registration payment. Incomplete profiles after 30 days expire and require re-initiation.',
        ],
      },
      {
        id: 'no-guarantees',
        heading: '3. Non-Guarantee of Approval, Coverage, Cards, or Claims',
        paragraphs: [
          'All plan comparisons, eligibility checklists, and scheme summaries are informational. Swasth Bharat Yojna does not guarantee insurance underwriting approval, policy issuance, scheme enrollment, or claim settlement.',
        ],
        bullets: [
          'Insurance card issuance is strictly conditional on required underwriting, insurer approval, and actual policy activation.',
          'Hospital listings reflect verified facility records only and never imply automatic cashless or insurer-network status.',
          'Only schemes that have completed verification and owner approval are presented as active.',
        ],
      },
      {
        id: 'acceptable-use',
        heading: '4. Eligibility, User Responsibilities & Role Isolation',
        paragraphs: [
          'Users must be 18 years or older to register independently (under-18 applicants require verifiable parent or legal guardian details), provide accurate information, and must not attempt to access restricted Admin or Super Admin portals without authorization. Misrepresentation of identity or documents may result in profile rejection.',
        ],
      },
      {
        id: 'operator-and-relationships',
        heading: '5. Legal Identity, Government & Insurer Relationships',
        paragraphs: [
          'Platform Operator: [LEGAL ENTITY NAME — VERIFY BEFORE LAUNCH] | Registered Address: [REGISTERED OFFICE ADDRESS — VERIFY BEFORE LAUNCH] | Website: https://swasthbharatyojna.com.',
          'Swasth Bharat Yojna is not affiliated with, endorsed by, or acting on behalf of any central or state government department, ministry, or statutory authority. Swasth Bharat Yojna does not act as a licensed insurance company or claim any insurer partnership unless backed by verified, published documentation.',
        ],
      },
      {
        id: 'coverage-fees-and-claims',
        heading: '6. Nature of Insurance Products, Fees, Cancellations, Refunds & Claims',
        paragraphs: [
          'Plan comparisons and scheme summaries displayed on the platform are informational only. Exact policy coverage, waiting periods, exclusions, issuance, cancellations, and claim settlements are governed exclusively by the respective insurer’s official policy documents ([INSURER POLICY DOCUMENT REFERENCE — VERIFY BEFORE LAUNCH]).',
          'The ₹50 Member Profile Verification fee (paid via Razorpay) is strictly an administrative profile-verification fee and is not an insurance premium or policy deposit. Refund rules for the verification fee are governed by our Refund & Cancellation Policy (/legal/refund-cancellation-policy).',
        ],
      },
      {
        id: 'support-and-grievance',
        heading: '7. Customer Support & Grievance Redressal',
        paragraphs: [
          'For platform support, fee inquiries, or grievance redressal, contact: Shivam Kumar — Email: support.sbyhealthservices@gmail.com. Grievances are acknowledged and addressed within 7 working days.',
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
      'Explicit non-government, non-insurer, and non-medical disclosures governing all Swasth Bharat Yojna pages.',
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
          'Swasth Bharat Yojna is an independent private technology platform. Swasth Bharat Yojna is not affiliated with, endorsed by, sponsored by, or acting on behalf of any central government ministry, state health department, statutory authority, or public insurance agency.',
        ],
      },
      {
        id: 'non-insurer-statement',
        heading: '2. No Unverified Insurer Partnership',
        paragraphs: [
          'Swasth Bharat Yojna does not represent or imply any formal partnership, agency, or brokerage relationship with any insurance company unless backed by verified, explicitly documented evidence. Plan names and figures displayed in plan comparison tables are illustrative reference schedules; exact policy terms remain with the respective insurer.',
        ],
      },
      {
        id: 'hospital-and-scheme-accuracy',
        heading: '3. Hospital & Scheme Information Boundaries',
        paragraphs: [
          'Hospital directory entries are displayed as verified only after verification checks are completed. Swasth Bharat Yojna never automatically tags any listed hospital as cashless or part of an insurer network. Patients should verify cashless admission eligibility directly with the hospital and insurer before treatment.',
          'Health schemes are published as active only after verification and explicit owner approval.',
        ],
      },
      {
        id: 'no-medical-advice',
        heading: '4. Not Medical or Legal Advice',
        paragraphs: [
          'Nothing on Swasth Bharat Yojna constitutes clinical medical advice, diagnosis, or legal counsel. Always consult qualified healthcare professionals for medical decisions and review official insurer policy schedules before purchasing coverage.',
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
      '₹50 verification fee payments are processed securely via Razorpay.',
    ],
    sections: [
      {
        id: 'payment-clarity',
        heading: '1. Razorpay Verification Fee Notice',
        paragraphs: [
          'The ₹50 one-time Member Profile Verification fee is processed via Razorpay (UPI, cards, or net banking) and recorded against your Swasth Bharat Yojna citizen account upon verified payment confirmation.',
        ],
      },
      {
        id: 'fee-separation',
        heading: '2. Strict Separation from Insurance Premiums',
        paragraphs: [
          'The ₹50 one-time Member Profile Verification fee is solely an administrative profile verification charge on Swasth Bharat Yojna. It is not an insurance premium, policy deposit, or claim fee. Insurance policy cancellations and premium refunds are governed exclusively by the respective insurer’s policy terms and regulatory free-look rules.',
        ],
      },
      {
        id: 'refund-eligibility',
        heading: '3. Verification Fee Refund & Expiry Rules',
        paragraphs: [
          'The ₹50 Member Profile Verification fee follows these transparent boundaries:',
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
      'Outlines Swasth Bharat Yojna’s data minimization, household record governance, and document handling principles.',
    effectiveDate: '1 November 2026',
    lastReviewed: '25 November 2026',
    complianceTag: 'Citizen & Household Data Standards',
    keyTakeaways: [
      'Data minimization restricts collection to essential identity, household, and verification fields.',
      'Admin visibility is scoped strictly to assigned District + Scheme combinations.',
      'Citizen profile, household, and payment records are transmitted over HTTPS and scoped by user role.',
    ],
    sections: [
      {
        id: 'data-minimization',
        heading: '1. Purpose Limitation & Data Minimization',
        paragraphs: [
          'Swasth Bharat Yojna’s architecture collects only structured fields required for profile verification, household organization (self, spouse, child, parent, sibling), and owner-approved scheme documentation readiness.',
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
          'Document upload interfaces validate file type and size (PDF, JPG, PNG up to 2 MB) before recording document metadata and verification status under your Swasth Bharat Yojna account.',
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
      'Describes Swasth Bharat Yojna’s portal isolation model, essential security communications, and responsible vulnerability disclosure practices.',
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
          'Swasth Bharat Yojna enforces clear architectural isolation across five distinct layout boundaries: Public/Legal (`/`), Citizen Authentication (`/auth/*`), Citizen Portal (`/citizen/*`), Admin Portal (`/admin/*`), and Super Admin Portal (`/super-admin/*`).',
          'Admin and Super Admin login routes remain completely separate from Citizen authentication flows and never share navigation menus or portal chrome.',
        ],
      },
      {
        id: 'otp-and-session-hygiene',
        heading: '2. OTP, Payment & Account Security Hygiene',
        paragraphs: [
          'Essential security workflows—such as mobile OTP verification, verification fee confirmation, and account security alerts—are surfaced directly inside their respective flows. Swasth Bharat Yojna never asks users to share OTPs over phone calls, email, or external chat apps.',
        ],
      },
      {
        id: 'frontend-security-practices',
        heading: '3. Input Validation & Safe Rendering',
        paragraphs: [
          'All user inputs are validated using strict TypeScript types and Zod schemas, and rendered through React’s default XSS-safe DOM escaping without raw HTML injection.',
        ],
      },
      {
        id: 'responsible-reporting',
        heading: '4. Reporting a Security Concern',
        paragraphs: [
          'If you observe a UI security concern, broken access boundary, or misleading compliance disclosure, please report it via the Swasth Bharat Yojna Contact Us page selecting the "Security & Compliance" topic.',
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

