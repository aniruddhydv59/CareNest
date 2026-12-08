# 05 — Frontend Workflow

This document maps end-to-end client-side user journeys across Swasth Bharat Yojna portals. All state changes execute in local browser memory/mock stores and are strictly labelled as **Frontend-Only Simulations**.

---

## 1. Public Exploration Workflow

1. Visitor lands on **Home (`/`)** → views independent platform summary, clear non-government disclaimer, and entry points for Plans, Schemes, and Hospital Finder.
2. Navigates to **Insurance Plans (`/plans`)** → inspects informational plan summaries → opens **Plan Details (`/plans/:planId`)** or selects up to 3 plans in **Compare Plans (`/plans/compare`)**.
3. Navigates to **Health Schemes (`/schemes`)** → only schemes with `owner_approved` status are presented as active.
4. Navigates to **Legal Pages (`/legal/*`)** to review Privacy Policy, Terms, Disclaimer, Refund & Cancellation Policy (explaining ₹50 verification fee terms), Data Protection, and Security Information.

---

## 2. Citizen Authentication Workflow (Simulated)

1. Visitor enters **Citizen Login (`/auth/login`)** or **Citizen Registration (`/auth/register`)**.
2. Enters a valid 10-digit Indian mobile number on **Mobile Number Entry (`/auth/mobile`)**; banner clearly labels OTP dispatch as simulated.
3. Advances to **OTP Verification UI (`/auth/verify-otp`)** → enters simulated 6-digit OTP (essential `otp` communication workflow; resend cooldown displayed).
4. New users complete **Personal Information (`/auth/register/personal-info`)** → arrive at **Registration Success / Welcome (`/auth/welcome`)** showing next steps: household setup and ₹50 Member Profile Verification (30-day window).

---

## 3. Member Profile Verification & ₹50 Payment Simulation Workflow

1. Citizen opens **Member Verification Status (`/citizen/verification`)** and **Verification Details (`/citizen/verification/details`)**.
2. Citizen reviews fee disclosure: **₹50 one-time Member Profile Verification fee**, strictly separate from any insurance premium payment.
3. Proceeds to **₹50 Registration Payment UI (`/citizen/verification/payment`)** (explicitly labelled simulation — no real card/UPI processing).
4. On simulated confirmation:
   - **Payment Status UI (`/citizen/verification/payment/status`)** displays essential `payment` simulation confirmation and starts the **30-day verification completion deadline** countdown (`VERIFICATION_DEADLINE_DAYS = 30`).
   - **Payment Receipt UI (`/citizen/verification/payment/receipt`)** renders a clearly watermarked `SIMULATION RECEIPT` with reference ID and `₹50` breakdown.

---

## 4. Family Management & Document Workflow

1. Citizen visits **Family Members (`/citizen/family`)** → selects **Add Family Member (`/citizen/family/new`)**.
2. Relationship dropdown strictly limits entries to `self`, `spouse`, `child`, and `parent`.
3. Citizen manages documents in **My Documents (`/citizen/documents`)** and **Upload Documents UI (`/citizen/documents/upload`)** (client-side file metadata validation only; zero real file transmission).

---

## 5. Scheme Application, Policies, Cards & Claims Workflow

1. Citizen browses **Scheme Catalogue (`/citizen/schemes`)** and **Scheme Search and Filters (`/citizen/schemes/search`)** (owner-approved active schemes only).
2. Runs informational **Scheme Eligibility (`/citizen/schemes/:schemeId/eligibility`)** check (displays non-guarantee notice).
3. Multi-step application flow:
   - **Application Start (`/citizen/applications/start`)** → **Select Family Member** → **Application Form** → **Document Requirements** → **Document Upload UI** → **Application Review** → **Submission Confirmation**.
4. Citizen tracks submitted applications in **My Applications (`/citizen/applications`)**, **Application Details**, and **Application Tracking Timeline**.
5. If an Admin requests fixes, citizen submits **Additional Documents** or **Correction / Resubmission**.
6. **Policies & Insurance Cards:**
   - **My Insurance Policies (`/citizen/policies`)** & **Policy Details** reflect mock policy records.
   - **My Insurance Cards (`/citizen/insurance-cards`)** strictly enforces conditional issuance: cards appear as issuable/active **only** when simulated underwriting, insurer approval, and policy activation flags are satisfied.
   - **Claims Overview (`/citizen/claims`)** & **Claim Details** include non-guarantee assistance disclosures.

---

## 6. Hospital Finder Workflow

1. User opens **Hospital Search (`/hospitals`)** (accessible publicly and from Citizen Portal).
2. Supports two complementary search paths:
   - **Location Hierarchy:** `State` → `District` → optional/validated `6-digit PIN Code` (`^[1-9][0-9]{5}$`).
   - **Direct Search:** `Hospital Name` query.
3. **Search Results (`/hospitals/results`)** & **Hospital Details (`/hospitals/:hospitalId`)**:
   - Presents **only verified hospital records** as verified.
   - Never displays automatic "Cashless" or "Insurer Network" badges.
4. Authenticated citizens can bookmark facilities in **My Preferred Hospitals (`/citizen/hospitals/preferred`)** or submit unverified leads via **Request Hospital Addition (`/citizen/hospitals/request-addition`)** for Super Admin verification.

---

## 7. Admin Portal Workflow (District + Scheme Scoped)

1. Staff logs in at **Separate Admin Login (`/admin/login`)** (completely isolated from Citizen and Super Admin routes).
2. **Admin Dashboard (`/admin`)** shows workload metrics scoped strictly to the admin's assigned **District + Scheme** pairs.
3. Admin works through **Assigned Applications (`/admin/applications`)**, **Member Verification Queue (`/admin/verifications`)**, and **Document Review (`/admin/documents/review`)**.
4. Admin takes simulated review actions: **Request Additional Documents** or **Approve / Reject / Correction UI**, recorded into **Application History (`/admin/applications/history`)**.
5. Admin manages citizen **Support Ticket Management (`/admin/support`)** and **Admin Profile and Settings (`/admin/settings`)**.

---

## 8. Super Admin Governance Workflow

1. Governance operator logs in at **Separate Super Admin Login (`/super-admin/login`)**.
2. **Admin Management (`/super-admin/admins`)**, **Add Admin**, and **Admin Assignment (`/super-admin/admins/assignments`)** manage **District + Scheme** scopes.
3. **Scheme Management (`/super-admin/schemes`)**, **Add / Edit Scheme**, and **Scheme Verification and Approval (`/super-admin/schemes/approvals`)** enforce the owner-approval gate before a scheme is shown as active.
4. **Hospital Management (`/super-admin/hospitals`)** & **Hospital Verification (`/super-admin/hospitals/verification`)** review citizen addition requests and enforce verified-only status without automatic cashless/network flags.
5. **Application Oversight**, **Member Verification Oversight**, **Payment Overview** (simulated ₹50 fee records), **Audit Logs**, **Platform Settings**, and **Profile and Security Settings** provide platform-wide governance.

---

## 9. Essential Communications Boundary

Swasth Bharat Yojna excludes any standalone Citizen Notifications inbox or feed. Essential communications occur solely inline within:
- **OTP:** Simulated verification step during Citizen Auth and sensitive security changes.
- **Payment:** Inline status and receipt confirmation for the simulated ₹50 verification fee.
- **Security:** Account/password/session security notices in Account Settings and Admin/Super Admin security settings.
