# 03 — Complete Page Inventory

This inventory is the authoritative planning baseline across all **8 approved modules (A–H)**. No approved page may be silently removed, and **Citizen Notifications** must never be added as a standalone module.

---

## Module A — Public Website (`PublicLayout`, `/`)

| # | Approved Page | Route Path | Notes & Compliance | Target Phase |
|---|---|---|---|---|
| A1 | Home | `/` | Independence disclosure; Phase 0 renders technical foundation status only | Phase 2 |
| A2 | About Us | `/about` | Clear non-government, independent platform positioning | Phase 2 |
| A3 | How It Works | `/how-it-works` | Explains ₹50 profile verification vs. insurance premiums | Phase 2 |
| A4 | Insurance Plans | `/plans` | Mock informational catalogue; no unverified insurer claims | Phase 2 |
| A5 | Plan Details | `/plans/:planId` | Conditional underwriting & coverage disclosures | Phase 2 |
| A6 | Compare Plans | `/plans/compare` | Side-by-side responsive comparison; no approval guarantee | Phase 2 |
| A7 | Health Schemes | `/schemes` | Displays verified & owner-approved schemes only | Phase 2 |
| A8 | Scheme Details | `/schemes/:schemeId` | Explicit scheme approval & non-government notice | Phase 2 |
| A9 | Hospital Finder | `/hospitals` | Public entry for State → District → 6-digit PIN & Name search | Phase 4 |
| A10 | Hospital Details | `/hospitals/:hospitalId` | Verified status badge; never auto-labelled cashless/network | Phase 4 |
| A11 | Contact Us | `/contact` | Client-side validated inquiry form (simulated submission) | Phase 2 |
| A12 | FAQs | `/faqs` | Accordion covering verification fee, 30-day deadline, cards | Phase 2 |

---

## Module B — Citizen Authentication (`AuthLayout`, `/auth/*`)

| # | Approved Page | Route Path | Notes & Compliance | Target Phase |
|---|---|---|---|---|
| B1 | Citizen Login | `/auth/login` | Explicitly labelled simulation mode | Phase 3 |
| B2 | Mobile Number Entry | `/auth/mobile` | 10-digit Indian mobile validation via Zod | Phase 3 |
| B3 | OTP Verification UI | `/auth/verify-otp` | Simulated 6-digit OTP; essential OTP communication notice | Phase 3 |
| B4 | Citizen Registration | `/auth/register` | Account onboarding entry | Phase 3 |
| B5 | Personal Information | `/auth/register/personal-info` | Basic demographic details via React Hook Form + Zod | Phase 3 |
| B6 | Registration Success / Welcome | `/auth/welcome` | Guides user to ₹50 verification & 30-day window | Phase 3 |

---

## Module C — Citizen Dashboard (`CitizenLayout`, `/citizen/*`)

| # | Approved Page | Route Path | Notes & Compliance | Target Phase |
|---|---|---|---|---|
| C1 | Dashboard Overview | `/citizen` | Verification countdown, summary cards, Recharts overview | Phase 3 |
| C2 | My Profile | `/citizen/profile` | Citizen identity & essential security communication preferences | Phase 3 |
| C3 | Edit Profile | `/citizen/profile/edit` | Zod-validated profile editing | Phase 3 |
| C4 | Family Members | `/citizen/family` | Household list (`self`, `spouse`, `child`, `parent`) | Phase 3 |
| C5 | Add Family Member | `/citizen/family/new` | Strict relationship selector (`self`, `spouse`, `child`, `parent`) | Phase 3 |
| C6 | Member Details | `/citizen/family/:memberId` | Member verification status & linked applications | Phase 3 |
| C7 | My Documents | `/citizen/documents` | Uploaded/mock document inventory | Phase 3 |
| C8 | Upload Documents UI | `/citizen/documents/upload` | Client-side file type/size checks (no server upload) | Phase 3 |
| C9 | Member Verification Status | `/citizen/verification` | Tracks status & 30-day deadline from payment | Phase 3 |
| C10 | Verification Details | `/citizen/verification/details` | Document & checklist breakdown | Phase 3 |
| C11 | ₹50 Registration Payment UI | `/citizen/verification/payment` | Strictly simulated; clearly separated from insurance premiums | Phase 3 |
| C12 | Payment Status UI | `/citizen/verification/payment/status` | Simulated outcome + essential payment notice | Phase 3 |
| C13 | Payment Receipt UI | `/citizen/verification/payment/receipt` | Printable/accessible simulation receipt (`₹50`) | Phase 3 |
| C14 | My Insurance Policies | `/citizen/policies` | Conditional policies overview; no guaranteed coverage | Phase 4 |
| C15 | Policy Details | `/citizen/policies/:policyId` | Policy terms & underwriting status | Phase 4 |
| C16 | My Insurance Cards | `/citizen/insurance-cards` | Card issuance shown strictly as conditional on underwriting & activation | Phase 4 |
| C17 | Claims Overview | `/citizen/claims` | Assistance overview; no guaranteed claim settlement | Phase 4 |
| C18 | Claim Details | `/citizen/claims/:claimId` | Claim timeline & supporting document checklist | Phase 4 |
| C19 | Support Tickets | `/citizen/support` | Citizen support case list | Phase 3 |
| C20 | Create Support Ticket | `/citizen/support/new` | Categorized ticket form with Zod validation | Phase 3 |
| C21 | Support Ticket Details | `/citizen/support/:ticketId` | Thread view & ticket status | Phase 3 |
| C22 | Account Settings | `/citizen/settings` | Essential security controls (OTP/payment/security alerts only) | Phase 3 |

---

## Module D — Insurance and Scheme Applications (`CitizenLayout`, `/citizen/*`)

| # | Approved Page | Route Path | Notes & Compliance | Target Phase |
|---|---|---|---|---|
| D1 | Scheme Catalogue | `/citizen/schemes` | Verified & owner-approved schemes only | Phase 4 |
| D2 | Scheme Search and Filters | `/citizen/schemes/search` | Multi-criteria search & filter controls | Phase 4 |
| D3 | Scheme Eligibility | `/citizen/schemes/:schemeId/eligibility` | Informational eligibility check; no approval guarantee | Phase 4 |
| D4 | Scheme Application Start | `/citizen/applications/start` | Pre-application disclosure & checklist | Phase 4 |
| D5 | Select Family Member | `/citizen/applications/start/select-member` | Selects eligible household member | Phase 4 |
| D6 | Application Form | `/citizen/applications/new/form` | Multi-field validated intake | Phase 4 |
| D7 | Document Requirements | `/citizen/applications/new/requirements` | Required document checklist per scheme | Phase 4 |
| D8 | Document Upload UI | `/citizen/applications/new/documents` | Client-side document attachment simulation | Phase 4 |
| D9 | Application Review | `/citizen/applications/new/review` | Full summary review prior to submission | Phase 4 |
| D10 | Submission Confirmation | `/citizen/applications/new/confirmation` | Simulated reference ID & non-guarantee notice | Phase 4 |
| D11 | My Applications | `/citizen/applications` | Status filterable application list | Phase 4 |
| D12 | Application Details | `/citizen/applications/:applicationId` | Complete submitted data & remarks | Phase 4 |
| D13 | Application Tracking Timeline | `/citizen/applications/:applicationId/timeline` | Chronological status progression | Phase 4 |
| D14 | Additional Documents | `/citizen/applications/:applicationId/additional-documents` | Responds to admin document requests | Phase 4 |
| D15 | Correction / Resubmission | `/citizen/applications/:applicationId/resubmit` | Edits & resubmits returned applications | Phase 4 |

---

## Module E — Hospital Finder (`PublicLayout` & `CitizenLayout`)

| # | Approved Page | Route Path | Layout | Notes & Compliance | Target Phase |
|---|---|---|---|---|---|
| E1 | Hospital Search | `/hospitals` | `PublicLayout` | Supports State → District → 6-digit PIN & Hospital Name | Phase 4 |
| E2 | Search Results | `/hospitals/results` | `PublicLayout` | Displays verified records only; never auto-cashless | Phase 4 |
| E3 | Hospital Details | `/hospitals/:hospitalId` | `PublicLayout` | Verified timestamp & neutral facility info | Phase 4 |
| E4 | My Preferred Hospitals | `/citizen/hospitals/preferred` | `CitizenLayout` | Citizen saved hospitals list | Phase 4 |
| E5 | Request Hospital Addition | `/citizen/hospitals/request-addition` | `CitizenLayout` | Submits unverified request for Super Admin review | Phase 4 |

---

## Module F — Admin Portal (`AdminLayout`, `/admin/*`)

| # | Approved Page | Route Path | Notes & Compliance | Target Phase |
|---|---|---|---|---|
| F1 | Separate Admin Login | `/admin/login` | Isolated Admin login; never shared with Citizen or Super Admin | Phase 5 |
| F2 | Admin Dashboard | `/admin` | Scoped KPIs & Recharts workload for assigned District + Scheme | Phase 5 |
| F3 | Assigned Applications | `/admin/applications` | Filtered strictly by Admin's District + Scheme assignment | Phase 5 |
| F4 | Application Details | `/admin/applications/:applicationId` | Full case inspection | Phase 5 |
| F5 | Member Verification Queue | `/admin/verifications` | Displays 30-day deadline & ₹50 payment verification flags | Phase 5 |
| F6 | Member Verification Details | `/admin/verifications/:verificationId` | Member identity & document inspection | Phase 5 |
| F7 | Document Review | `/admin/documents/review` | Side-by-side document checklist review | Phase 5 |
| F8 | Request Additional Documents | `/admin/applications/:applicationId/request-documents` | Issues structured correction/document request | Phase 5 |
| F9 | Approve / Reject / Correction UI | `/admin/applications/:applicationId/decision` | Simulated workflow state decision | Phase 5 |
| F10 | Application History | `/admin/applications/history` | Completed/archived review log | Phase 5 |
| F11 | Support Ticket Management | `/admin/support` | Citizen ticket triage within assignment scope | Phase 5 |
| F12 | Admin Profile and Settings | `/admin/settings` | Displays active District + Scheme assignment & security prefs | Phase 5 |

---

## Module G — Super Admin Portal (`SuperAdminLayout`, `/super-admin/*`)

| # | Approved Page | Route Path | Notes & Compliance | Target Phase |
|---|---|---|---|---|
| G1 | Separate Super Admin Login | `/super-admin/login` | Isolated governance login | Phase 6 |
| G2 | Super Admin Dashboard | `/super-admin` | Platform-wide Recharts analytics & governance alerts | Phase 6 |
| G3 | Admin Management | `/super-admin/admins` | Directory & status of all Admin accounts | Phase 6 |
| G4 | Add Admin | `/super-admin/admins/new` | Admin provisioning form | Phase 6 |
| G5 | Admin Assignment | `/super-admin/admins/assignments` | Assigns **District + Scheme** combinations | Phase 6 |
| G6 | Scheme Management | `/super-admin/schemes` | All schemes across draft/pending/approved/archived states | Phase 6 |
| G7 | Add / Edit Scheme | `/super-admin/schemes/manage` | Scheme authoring metadata | Phase 6 |
| G8 | Scheme Verification and Approval | `/super-admin/schemes/approvals` | Owner-approval gate before scheme goes active | Phase 6 |
| G9 | Hospital Management | `/super-admin/hospitals` | Directory including citizen-requested additions | Phase 6 |
| G10 | Hospital Verification | `/super-admin/hospitals/verification` | Verification workflow; forbids auto cashless/network tagging | Phase 6 |
| G11 | Application Oversight | `/super-admin/applications` | Cross-district application monitoring | Phase 6 |
| G12 | Member Verification Oversight | `/super-admin/verifications` | Cross-district verification SLA & 30-day expiry oversight | Phase 6 |
| G13 | Payment Overview | `/super-admin/payments` | Simulated ₹50 verification fee ledger (non-premium) | Phase 6 |
| G14 | Audit Logs | `/super-admin/audit-logs` | Filterable governance action trail | Phase 6 |
| G15 | Platform Settings | `/super-admin/settings` | Global compliance & disclosure text controls | Phase 6 |
| G16 | Profile and Security Settings | `/super-admin/profile-security` | Super Admin credentials & security log | Phase 6 |

---

## Module H — Legal and Information Pages (`PublicLayout`, `/legal/*`)

| # | Approved Page | Route Path | Notes & Compliance | Target Phase |
|---|---|---|---|---|
| H1 | Privacy Policy | `/legal/privacy-policy` | Client-side data handling & simulation clarity | Phase 2 |
| H2 | Terms and Conditions | `/legal/terms-and-conditions` | Independent platform terms & non-guarantee clauses | Phase 2 |
| H3 | Disclaimer | `/legal/disclaimer` | Non-government & non-insurer affiliation statement | Phase 2 |
| H4 | Refund and Cancellation Policy | `/legal/refund-cancellation-policy` | Covers ₹50 verification fee rules cleanly | Phase 2 |
| H5 | Data Protection Information | `/legal/data-protection` | Citizen document & family data protection standards | Phase 2 |
| H6 | Security Information | `/legal/security` | Role isolation, OTP/session hygiene & reporting | Phase 2 |
