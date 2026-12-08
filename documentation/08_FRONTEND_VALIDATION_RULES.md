# 08 — Frontend Validation Rules

All Swasth Bharat Yojna forms use **React Hook Form** integrated with **Zod** (`@hookform/resolvers/zod`) for declarative, strictly typed client-side validation.

> **Important:** Because Swasth Bharat Yojna is strictly a frontend application, Zod schemas validate format, completeness, and business-rule constraints in the browser only. They do not represent server-side verification or real identity checks.

---

## 1. Standard Form Architecture & Accessibility

1. **Resolver Binding:** Every form passes `resolver: zodResolver(schema)` to `useForm<FormValues>()`.
2. **Validation Timing:** Use `mode: 'onBlur'` with `reValidateMode: 'onChange'` so users are not interrupted mid-keystroke while still receiving immediate feedback on correction.
3. **Accessible Error Wiring:**
   - Inputs with errors set `aria-invalid="true"`.
   - Error messages render with deterministic `id={`${fieldId}-error`}` and `role="alert"` (or polite live feedback on summary) linked via `aria-describedby`.
   - First invalid control receives focus on failed submit.

---

## 2. Core Domain Validation Rules Catalog

### A. Citizen Authentication (`/auth/*`)
- **Mobile Number:** Required string, trimmed, digits only, exactly 10 digits matching Indian mobile format `^[6-9][0-9]{9}$`.
- **Simulated OTP:** Required string, exactly 6 numeric digits (`^[0-9]{6}$`). Displays explicit notice that OTP verification is a client-side simulation.
- **Personal Information:**
  - Full Name: Required, trimmed, `2–80` characters, alphabetic/space/dot/hyphen safe pattern.
  - Date of Birth: Valid past date; minimum age `18` years for primary citizen account holder.
  - State & District: Required non-empty selection.
  - PIN Code: Validated via `isValidIndianPinCode` (`^[1-9][0-9]{5}$`).

### B. Family Member Management (`/citizen/family/*`)
- **Relationship:** Strictly restricted enum (`z.enum(['self', 'spouse', 'child', 'parent'])`). Other relationship values are rejected by schema and UI.
- **Member Full Name:** Required, `2–80` characters.
- **Age / DOB Consistency:** Logical client check (e.g., future DOB rejected).

### C. ₹50 Member Profile Verification Payment Simulation (`/citizen/verification/payment`)
- **Fixed Verification Fee:** Locked to `MEMBER_VERIFICATION_FEE_INR` (`50`). Must never accept arbitrary negative/zero amounts or be confused with insurance premiums.
- **Simulation Acknowledgment Checkbox:** Required boolean `z.literal(true)` confirming the user understands this is a simulated ₹50 profile verification workflow and not an insurance policy purchase or real payment.
- **30-Day Deadline Calculation:** Client preview displays `paymentDate + 30 days` (`VERIFICATION_DEADLINE_DAYS = 30`).

### D. Document Upload UI (Client-Side Simulation Checks)
- **Allowed MIME Types:** `.pdf`, `.jpg`, `.jpeg`, `.png` (`application/pdf`, `image/jpeg`, `image/png`).
- **Max File Size:** `<= 5 MB` (`5 * 1024 * 1024` bytes) checked in browser memory before rendering simulated upload preview.
- **Document Type Label:** Required non-empty selection matching scheme/verification checklist.

### E. Hospital Finder Search (`/hospitals`, `/citizen/hospitals/request-addition`)
- **Search Mode 1 (Hierarchy):** `State` required before `District` selection; optional `6-digit PIN Code` validated against `^[1-9][0-9]{5}$` when provided.
- **Search Mode 2 (Direct Name):** Minimum `2` characters trimmed, max `100` characters.
- **Request Hospital Addition Form:** Requires Hospital Name, State, District, valid 6-digit PIN Code, and optional contact info; strictly defaults verification status to `pending_review` (never auto-verified, never auto-cashless).

### F. Scheme & Application Forms (`/citizen/applications/*`)
- **Selected Family Member:** Required valid member ID.
- **Owner-Approved Guard:** Application initiation blocked on frontend if scheme status !== `'owner_approved'`.
- **Declaration Checkbox:** Required acknowledgment that Swasth Bharat Yojna does not guarantee insurance approval, coverage, or claim settlement.

### G. Admin & Super Admin Governance Forms (`/admin/*`, `/super-admin/*`)
- **Admin Decision Form:** Decision enum (`'approve' | 'reject' | 'request_correction' | 'request_documents'`); remarks mandatory (`min 10 chars`) for rejection, correction, or document requests.
- **Admin Assignment Form (Super Admin):** Requires both valid `districtCode` and `schemeId` (`AdminAssignmentScope`).
- **Scheme Approval Form (Super Admin):** Transitioning to `'owner_approved'` requires explicit verification checklist confirmation.
- **Hospital Verification Form (Super Admin):** Verifies factual hospital metadata only; explicitly prohibits automated cashless/insurer-network flags without verified evidence.
