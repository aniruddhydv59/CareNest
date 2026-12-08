# B. Swasth Bharat Yojna Database Design (MongoDB Atlas + Mongoose)

All timestamps use UTC (`timestamps: true` -> `createdAt`, `updatedAt`). Collections avoid storing raw OTPs, raw payment card/UPI details, or unmasked secrets.

## 1. Core Collections & Schemas

### 1.1 `users` (Unified Account / Identity Registry or Role-Separated)

- `_id`: ObjectId
- `role`: `'citizen' | 'admin' | 'super_admin'` (required, indexed)
- `status`: `'active' | 'inactive' | 'locked'` (required, default `'active'`)
- `mobileNumber`: string (E.164/10-digit Indian mobile; unique sparse index for citizens)
- `email`: string (lowercase; unique sparse index for admin/super_admin, optional for citizen)
- `passwordHash`: string (Argon2id hash; `select: false`; required for `admin`/`super_admin`)
- `adminCode`: string (unique sparse, e.g. `ADM-KA-01`)
- `superAdminCode`: string (unique sparse)
- `lastLoginAt`: Date (optional)
- `deletedAt`: Date | null (soft-delete for citizens if ever deactivated; Admins use `status: 'inactive'`)

### 1.2 `sessions`

- `_id`: ObjectId
- `userId`: ObjectId (ref `users`, required, indexed)
- `role`: `'citizen' | 'admin' | 'super_admin'` (required)
- `refreshTokenHash`: string (SHA-256 hash of refresh token, required)
- `expiresAt`: Date (required, TTL index `expireAfterSeconds: 0`)
- `revokedAt`: Date | null
- `userAgentHash`: string (optional)

### 1.3 `citizen_profiles`

- `_id`: ObjectId
- `userId`: ObjectId (ref `users`, unique, required)
- `fullName`: string (min 2, max 120, required)
- `dateOfBirth`: string (`YYYY-MM-DD`, optional until profile completion)
- `gender`: `'female' | 'male' | 'other' | 'prefer_not_to_say' | ''`
- `stateCode`: string (optional)
- `stateLabel`: string (optional)
- `districtCode`: string (optional)
- `districtLabel`: string (optional)
- `fullAddress`: string (min 10 when provided, max 400)
- `preferredHospitalIds`: ObjectId[] (ref `hospitals`, deduplicated)

### 1.4 `family_members`

- `_id`: ObjectId
- `citizenUserId`: ObjectId (ref `users`, required, indexed)
- `fullName`: string (required, min 2, max 120)
- `relationship`: `'spouse' | 'child' | 'parent'` (required — `'self'` is the primary citizen profile)
- `dateOfBirth`: string (`YYYY-MM-DD`, required)
- `gender`: `'female' | 'male' | 'other' | 'prefer_not_to_say'` (required)
- `mobileNumber`: string (optional, 10-digit `[6-9]\d{9}`)
- `email`: string (optional)
- `deletedAt`: Date | null (soft-delete; retains historical references)

### 1.5 `citizen_documents`

- `_id`: ObjectId
- `citizenUserId`: ObjectId (ref `users`, required, indexed)
- `associatedPersonType`: `'self' | 'family_member'` (required)
- `associatedPersonId`: ObjectId | null (ref `family_members` when `family_member`)
- `name`: string (required, min 2, max 120)
- `category`: `'identity_proof' | 'address_proof' | 'age_proof' | 'photograph' | 'medical_documents' | 'income_proof' | 'other_documents'` (required)
- `description`: string (max 500)
- `fileName`: string (sanitized original filename, required)
- `mimeType`: `'application/pdf' | 'image/jpeg' | 'image/png'` (required)
- `fileSizeBytes`: number (1 .. `5242880`, required)
- `storageKey`: string (private bucket/GridFS key, `select: false` on public DTOs, required)
- `sha256`: string (checksum for integrity)
- `status`: `'uploaded' | 'accepted' | 'correction_required'` (required, default `'uploaded'`)
- `deletedAt`: Date | null (soft-delete; retained while referenced by active verification/application)

### 1.6 `member_verifications`

- `_id`: ObjectId
- `citizenUserId`: ObjectId (ref `users`, unique, required)
- `status`: `'not_started' | 'payment_pending' | 'under_review' | 'additional_docs_required' | 'verified' | 'expired' | 'rejected'` (required)
- `paymentStatus`: `'not_started' | 'payment_pending' | 'payment_failed' | 'payment_successful'` (required)
- `activePaymentOrderId`: ObjectId | null (ref `payment_orders`)
- `receiptReference`: string | null (unique sparse)
- `paidAt`: Date | null
- `deadlineAt`: Date | null (`paidAt + 30 days`)
- `attemptCount`: number (default `0`)

### 1.7 `payment_orders`

- `_id`: ObjectId
- `citizenUserId`: ObjectId (ref `users`, required, indexed)
- `purpose`: `'member_profile_verification'` (required)
- `amountInr`: number (fixed `50`, required)
- `currency`: `'INR'` (required)
- `status`: `'created' | 'pending' | 'successful' | 'failed'` (required)
- `idempotencyKey`: string (unique, required)
- `gatewayOrderId`: string | null (unique sparse, Razorpay order ID)
- `gatewayPaymentId`: string | null (unique sparse, Razorpay payment ID)
- `receiptNumber`: string | null (unique sparse)
- `verifiedVia`: `'webhook' | 'gateway_poll' | null`
- `paidAt`: Date | null

### 1.8 `insurance_plans` & `health_schemes`

- `insurance_plans`: `id/slug` (unique), `code` (unique), `name`, `category`, `providerLabel`, `sumInsuredInr`, `indicativeAnnualPremiumInr`, `waitingPeriodMonths`, `roomRentRule`, `preHospitalizationDays`, `postHospitalizationDays`, `dayCareCovered`, `annualCheckupIncluded`, `copayPercent`, `summary`, `eligibilitySummary`, `keyHighlights[]`, `exclusions[]`, `underwritingNotes[]`, `isActive`.
- `health_schemes`: `id/slug` (unique), `code` (unique), `name`, `category`, `approvalStatus` (`'draft' | 'pending_verification' | 'owner_approved' | 'archived'`), `ownerApprovedAt`, `coverageScope`, `targetBeneficiaries`, `regionScope`, `indicativeBenefitCapInr`, `assistanceType`, `summary`, `eligibilityCriteria[]`, `requiredDocuments[]`, `importantDisclosures[]`.
  - Index on `{ approvalStatus: 1, category: 1 }`. Public/Citizen queries strictly filter `approvalStatus: 'owner_approved'`.

### 1.9 `hospitals`

- `_id`: ObjectId
- `slug`: string (unique)
- `name`: string (required, text-indexed)
- `address`: string (required)
- `state`: string (required, indexed)
- `district`: string (required, indexed)
- `pinCode`: string (6 digits, required, indexed)
- `phone`: string (optional)
- `latitude`: number (optional)
- `longitude`: number (optional)
- `verificationStatus`: `'unverified' | 'pending_review' | 'verified' | 'rejected'` (required, indexed)
- `recordKind`: `'real_verified' | 'demo_fixture'` (required)
- `verificationEvidenceRef`: string (required when `recordKind === 'real_verified'`)
- `verificationSummaryEn` / `verificationSummaryHi`: string
- `insurerNetworkClaimed`: `false` (strictly enforced `false` unless verified evidence model is explicitly added later)
- `cashlessClaimed`: `false` (strictly enforced `false`)
- `lastVerifiedAt`: Date | null
- Compound index: `{ verificationStatus: 1, recordKind: 1, state: 1, district: 1, pinCode: 1 }`.

### 1.10 `applications` (Admin-Reviewed Applications)

- `_id`: ObjectId
- `referenceId`: string (unique, e.g. `CN-APP-2026-0001`)
- `citizenUserId`: ObjectId (ref `users`, required, indexed)
- `state`: string (required)
- `district`: string (required, indexed)
- `schemeId`: string (ref `health_schemes.slug`, required, indexed)
- `status`: `'submitted' | 'under_review' | 'additional_documents_required' | 'documents_resubmitted' | 'approved' | 'rejected'` (required)
- `documentReviews`: array of `{ documentId, status: 'pending_review' | 'accepted' | 'correction_required', reason?, reviewedByAdminId, reviewedAt }`
- `additionalDocRequests`: array of `{ requestId, documentName, instruction, requestedByAdminId, requestedAt, status: 'requested' | 'fulfilled' }`
- `statusHistory`: array of `{ fromStatus, toStatus, reason?, actorUserId, actorRole, timestamp }`
- `submittedAt`: Date (required)
- Compound index: `{ district: 1, schemeId: 1, status: 1, submittedAt: -1 }`.

### 1.11 `admin_assignments`

- `_id`: ObjectId
- `adminUserId`: ObjectId (ref `users`, unique, required)
- `districtCodes`: string[] (validated against approved district registry)
- `schemeIds`: string[] (validated against `owner_approved` schemes)
- `updatedBySuperAdminId`: ObjectId (ref `users`, required)

### 1.12 `platform_settings` (Singleton)

- `key`: `'default'` (unique)
- `platformDisplayName`, `platformTagline`, `defaultLanguage` (`'en' | 'hi'`), `supportedLanguages` (`['en', 'hi']`), `sessionTimeoutMinutesInfo` (bounded integer), `supportContactEmail`, `supportContactPhone`

### 1.13 `contact_inquiries`

- `name`, `email` / `mobile`, `subject`, `message`, `language` (`'en' | 'hi'`), `status` (`'received' | 'reviewed'`), `createdAt`.

### 1.14 `audit_logs` (Append-Only)

- `_id`: ObjectId
- `category`: `'admin_status' | 'assignment' | 'application_workflow' | 'document_review' | 'settings' | 'profile' | 'auth' | 'payment'`
- `eventTypeEn` / `eventTypeHi`: string
- `actorUserId`: ObjectId | null
- `actorRole`: `'citizen' | 'admin' | 'super_admin' | 'system'`
- `actorLabel`: string
- `affectedEntity`: string
- `affectedEntityId`: string
- `status`: `'completed' | 'conflict_confirmed' | 'correction_requested' | 'rejected' | 'info'`
- `descriptionEn` / `descriptionHi`: string
- `detailsEn` / `detailsHi`: string
- `requestId`: string
- `createdAt`: Date (indexed desc; immutable — no update/delete endpoints).
