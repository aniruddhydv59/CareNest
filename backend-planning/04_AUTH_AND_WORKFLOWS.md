# D. Authentication & Authorization Plan + E. Business Workflows

## Part D — Authentication & Authorization Plan

### 1. Strict Role Separation

| Role          | Login Surface                                       | Identity Anchor                                   | Access Boundary                                                                                                                                                          |
| ------------- | --------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `citizen`     | `/auth/login`, `/auth/register`, `/auth/verify-otp` | `mobileNumber`                                    | Own profile, family members, documents, preferred hospitals, verification, and own applications only (`userId === req.user.id`).                                         |
| `admin`       | `/admin/login`                                      | `email` + `passwordHash`                          | Only `status === 'active'` Admins. Every application/dashboard query is restricted by `AdminScopeGuard` (`district` AND `schemeId` must both match `admin_assignments`). |
| `super_admin` | `/super-admin/login`                                | `email` + `passwordHash` (+ recommended TOTP MFA) | Platform-wide oversight, Admin activation/deactivation, District+Scheme assignment overrides, audit logs, platform settings.                                             |

- Cross-portal token reuse is rejected (`RolesGuard` returns `403 FORBIDDEN` if a Citizen token hits `/api/v1/admin/*` or an Admin token hits `/api/v1/super-admin/*`).

### 2. Citizen Authentication & Excluded OTP Boundary

- **Constraint**: MSG91 / real OTP is **client-owned and excluded** from developer implementation. No fake OTP (`123456` or predictable codes) may be shipped as production functionality.
- **Architecture**:
  1. NestJS exposes `OtpProviderPort` (`requestOtp(mobile, purpose)` and `verifyOtp(challengeId, code)`).
  2. Client plugs in the MSG91 adapter and secrets (`MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID`) during client integration.
  3. **Safe Dev/Test Options (requires client decision)**:
     - Option A: Client provides a staging MSG91 sandbox/test number before Phase 2.
     - Option B: Temporary password/passkey or OIDC test-user login gated strictly to `NODE_ENV=development` (hard-blocked from compiling/booting in `production`).

### 3. Session & Token Lifecycle

- **Access Token**: Short-lived JWT (`15m`), signed with `JWT_ACCESS_SECRET`, carrying `{ sub, role, sessionId }`.
- **Refresh Token**: Opaque cryptographically random token (`7d` citizen / `8h` admin / `4h` super_admin), stored as SHA-256 hash in `sessions` collection, rotated on every `/auth/refresh` call with reuse detection (revokes session family on replay).
- **Inactive Admin Enforcement**: `JwtAuthGuard` / `AdminScopeGuard` verifies `user.status === 'active'` (cached briefly or indexed lookup) so deactivating an Admin immediately invalidates active access.

---

## Part E — Business Workflow Specification

1. **Citizen Profile**:
   - 7 required readiness fields: `fullName` (>=2 chars), `mobileNumber` (`[6-9]\d{9}`), `dateOfBirth`, `gender`, `state`, `district`, `fullAddress` (>=10 chars). `email` is optional.
2. **Family Members**:
   - Relationships restricted to `spouse | child | parent` (`self` is the primary profile). Soft-deleted on removal.
3. **Document Management**:
   - Categories: `identity_proof | address_proof | age_proof | photograph | medical_documents | income_proof | other_documents`.
   - File rules: PDF, JPG/JPEG, PNG only; non-empty; max `5 MB` (`5,242,880` bytes); verified by both MIME and file magic bytes on the server.
4. **Member Profile Verification**:
   - Prerequisite: `evaluateProfileReadiness` = 7/7 fields complete.
   - ₹50 one-time fee (`MEMBER_VERIFICATION_FEE_INR = 50`).
   - Status lifecycle: `not_started -> payment_pending -> under_review -> additional_docs_required -> verified | expired | rejected`.
5. **Insurance Plans**:
   - Informational & comparison catalog only (`GET /plans`, `/plans/:id`). No underwriting guarantee or live quote binding.
6. **Health Schemes**:
   - Public/Citizen APIs return **only** `approvalStatus === 'owner_approved'`.
7. **Hospital Finder**:
   - Search modes: `location_hierarchy`, `pin_code` (6 digits), `hospital_name`.
   - Public APIs return **only** `verificationStatus === 'verified' && recordKind === 'real_verified'` with non-empty `verificationEvidenceRef`, and `insurerNetworkClaimed: false`, `cashlessClaimed: false`.
8. **Preferred Hospitals**:
   - Citizen-scoped list stored in `citizen_profiles.preferredHospitalIds`; only eligible verified real hospitals may be saved.
9. **Admin Application Review**:
   - Admin sees only applications matching **both** `application.district ∈ admin.districtCodes` **and** `application.schemeId ∈ admin.schemeIds`.
10. **Additional Document Requests**:
    - `documentName` (2–120 chars), `instruction` (5–300 chars). Appends request record + creates `AuditLog` entry.
11. **Status Transitions & Rejection**:
    - Enforces `ALLOWED_STATUS_TRANSITIONS`:
      - `submitted -> [under_review]`
      - `under_review -> [additional_documents_required, approved, rejected]`
      - `additional_documents_required -> [documents_resubmitted, under_review, rejected]`
      - `documents_resubmitted -> [under_review]`
      - `approved -> []` (terminal)
      - `rejected -> []` (terminal; reason 5–300 chars required)
12. **Super Admin Assignments**:
    - Validates active Admin (`status === 'active'`), valid approved state/district pair, and owner-approved scheme. Detects overlapping District+Scheme assignments across active Admins and requires explicit `confirmOverlap: true` before persisting.
13. **Audit Logs**:
    - Append-only records emitted on Admin status toggles, assignment mutations, application status/document review actions, settings changes, profile updates, auth events, and verified payment webhooks.
