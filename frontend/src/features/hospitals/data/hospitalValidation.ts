import type {
  Hospital,
  HospitalLocationReference,
  HospitalRecordKind,
  HospitalVerificationStatus,
} from './hospitalModel';
import {
  HOSPITAL_FIXTURES,
  HOSPITAL_LOCATIONS,
  PUBLIC_VERIFIED_HOSPITALS_SOURCE,
} from './mockHospitals';
import { NATIONAL_HOSPITAL_LOCATIONS } from './nationalHospitalLocations';

export const ALL_HOSPITAL_LOCATIONS: readonly HospitalLocationReference[] = [
  ...HOSPITAL_LOCATIONS,
  ...NATIONAL_HOSPITAL_LOCATIONS,
];

const INDIAN_PIN_REGEX = /^[1-9][0-9]{5}$/;

export type HospitalLocationValidationError =
  | 'invalid_pin_format'
  | 'unknown_state'
  | 'district_state_mismatch'
  | 'pin_district_mismatch';

export interface HospitalLocationValidationResult {
  readonly isValid: boolean;
  readonly error: HospitalLocationValidationError | null;
}

export type HospitalRecordValidationError =
  | 'malformed_record'
  | 'missing_required_field'
  | 'invalid_verification_status'
  | 'invalid_verified_details'
  | 'invalid_optional_field'
  | 'missing_verification_evidence'
  | HospitalLocationValidationError;

export interface HospitalRecordValidationResult {
  readonly isValid: boolean;
  readonly errors: readonly HospitalRecordValidationError[];
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isVerificationStatus(value: unknown): value is HospitalVerificationStatus {
  return value === 'verified' || value === 'pending' || value === 'rejected';
}

function isRecordKind(value: unknown): value is HospitalRecordKind {
  return value === 'real_verified' || value === 'demo_fixture';
}

function isFiniteCoordinateInRange(value: unknown, min: number, max: number): boolean {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function isValidIsoTimestamp(value: unknown): boolean {
  if (!isNonEmptyString(value)) {
    return false;
  }
  return !Number.isNaN(Date.parse(value));
}

/**
 * Validates that a PIN code is an exact 6-digit Indian postal code (first digit 1–9).
 * Rejects leading zeros, spaces, non-numeric characters, and wrong lengths.
 */
export function isValidPinCode(pinCode: unknown): pinCode is string {
  return typeof pinCode === 'string' && INDIAN_PIN_REGEX.test(pinCode);
}

/**
 * Validates State -> District -> 6-digit PIN consistency against the reference table.
 * Never invents geographic relationships or silently accepts mismatched records.
 */
export function validateHospitalLocationConsistency(
  state: string,
  district: string,
  pinCode: string,
  reference: readonly HospitalLocationReference[] = ALL_HOSPITAL_LOCATIONS,
): HospitalLocationValidationResult {
  if (!isValidPinCode(pinCode)) {
    return { isValid: false, error: 'invalid_pin_format' };
  }

  const normalizedState = state.trim().toLowerCase();
  const normalizedDistrict = district.trim().toLowerCase();

  const stateEntry = reference.find(
    (entry) => entry.state.trim().toLowerCase() === normalizedState,
  );
  if (!stateEntry) {
    return { isValid: false, error: 'unknown_state' };
  }

  const districtEntry = stateEntry.districts.find(
    (entry) => entry.district.trim().toLowerCase() === normalizedDistrict,
  );
  if (!districtEntry) {
    return { isValid: false, error: 'district_state_mismatch' };
  }

  if (!districtEntry.pinCodes.includes(pinCode)) {
    return { isValid: false, error: 'pin_district_mismatch' };
  }

  return { isValid: true, error: null };
}

/**
 * Validates an arbitrary candidate hospital record for structural integrity,
 * provenance consistency, optional-field safety, and State/District/PIN consistency.
 */
export function validateHospitalRecord(
  record: unknown,
  reference: readonly HospitalLocationReference[] = ALL_HOSPITAL_LOCATIONS,
): HospitalRecordValidationResult {
  if (!record || typeof record !== 'object') {
    return { isValid: false, errors: ['malformed_record'] };
  }

  const candidate = record as Record<string, unknown>;
  const errors: HospitalRecordValidationError[] = [];

  const hasRequiredStrings =
    isNonEmptyString(candidate.id) &&
    isNonEmptyString(candidate.name) &&
    isNonEmptyString(candidate.address) &&
    isNonEmptyString(candidate.state) &&
    isNonEmptyString(candidate.district) &&
    isNonEmptyString(candidate.pinCode);

  if (!hasRequiredStrings) {
    errors.push('missing_required_field');
  }

  if (!isVerificationStatus(candidate.verificationStatus)) {
    errors.push('invalid_verification_status');
  }

  const details = candidate.verifiedDetails;
  if (!details || typeof details !== 'object') {
    errors.push('invalid_verified_details');
  } else {
    const d = details as Record<string, unknown>;
    const validKind = isRecordKind(d.recordKind);
    const validDemoBool = typeof d.isDemoRecord === 'boolean';
    const consistentProvenance =
      (d.recordKind === 'demo_fixture' && d.isDemoRecord === true) ||
      (d.recordKind === 'real_verified' && d.isDemoRecord === false);

    if (
      !validKind ||
      !validDemoBool ||
      !consistentProvenance ||
      !isNonEmptyString(d.verificationSummary) ||
      !isNonEmptyString(d.verificationSummaryHi) ||
      d.insurerNetworkClaimed !== false ||
      d.cashlessClaimed !== false
    ) {
      errors.push('invalid_verified_details');
    }

    // Genuine verified records MUST include verification evidence and a valid verification timestamp.
    if (d.recordKind === 'real_verified' && candidate.verificationStatus === 'verified') {
      if (
        !isNonEmptyString(d.verificationEvidenceRef) ||
        !isValidIsoTimestamp(candidate.lastVerifiedAt)
      ) {
        errors.push('missing_verification_evidence');
      }
    }
  }

  // Optional fields: allowed to be undefined, but must be valid when provided.
  if (candidate.phone !== undefined && !isNonEmptyString(candidate.phone)) {
    errors.push('invalid_optional_field');
  }
  const hasLat = candidate.latitude !== undefined;
  const hasLng = candidate.longitude !== undefined;
  if (hasLat !== hasLng) {
    errors.push('invalid_optional_field');
  } else if (
    hasLat &&
    hasLng &&
    (!isFiniteCoordinateInRange(candidate.latitude, -90, 90) ||
      !isFiniteCoordinateInRange(candidate.longitude, -180, 180))
  ) {
    errors.push('invalid_optional_field');
  }
  if (candidate.lastVerifiedAt !== undefined && !isValidIsoTimestamp(candidate.lastVerifiedAt)) {
    errors.push('invalid_optional_field');
  }

  if (
    isNonEmptyString(candidate.state) &&
    isNonEmptyString(candidate.district) &&
    typeof candidate.pinCode === 'string'
  ) {
    const locationCheck = validateHospitalLocationConsistency(
      candidate.state,
      candidate.district,
      candidate.pinCode,
      reference,
    );
    if (!locationCheck.isValid && locationCheck.error) {
      errors.push(locationCheck.error);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Strict public-visibility type guard for GENUINE verified real-world hospitals ONLY.
 *
 * Explicitly rejects:
 * - Any demonstration fixture (`recordKind === 'demo_fixture'` or `isDemoRecord === true`),
 *   even if its `verificationStatus` were set to `'verified'`.
 * - Any `pending` or `rejected` record.
 * - Any record lacking `verificationEvidenceRef` or a valid `lastVerifiedAt` timestamp.
 * - Any malformed or geographically inconsistent record.
 */
export function isVerifiedHospital(
  record: unknown,
  reference: readonly HospitalLocationReference[] = ALL_HOSPITAL_LOCATIONS,
): record is Hospital {
  const validation = validateHospitalRecord(record, reference);
  if (!validation.isValid) {
    return false;
  }
  const hospital = record as Hospital;
  return (
    hospital.verificationStatus === 'verified' &&
    hospital.verifiedDetails.recordKind === 'real_verified' &&
    hospital.verifiedDetails.isDemoRecord === false &&
    isNonEmptyString(hospital.verifiedDetails.verificationEvidenceRef) &&
    isValidIsoTimestamp(hospital.lastVerifiedAt)
  );
}

/**
 * Identifies a structurally valid, geographically consistent demonstration-only fixture.
 * Demo fixtures are strictly separated from genuine verified hospitals and must never
 * be displayed with an authentic verification claim.
 */
export function isDemoHospitalFixture(
  record: unknown,
  reference: readonly HospitalLocationReference[] = HOSPITAL_LOCATIONS,
): record is Hospital {
  const validation = validateHospitalRecord(record, reference);
  if (!validation.isValid) {
    return false;
  }
  const hospital = record as Hospital;
  return (
    hospital.verifiedDetails.recordKind === 'demo_fixture' &&
    hospital.verifiedDetails.isDemoRecord === true
  );
}

/**
 * Filters candidate records to expose ONLY genuine verified real-world hospitals
 * that satisfy all public visibility and verification-evidence rules.
 *
 * Fictional demo fixtures, pending records, rejected records, and malformed records
 * are strictly excluded. Defaults to `PUBLIC_VERIFIED_HOSPITALS_SOURCE` (empty in frontend-only mode).
 */
export function filterPublicVerifiedHospitals(
  records: readonly unknown[] = PUBLIC_VERIFIED_HOSPITALS_SOURCE,
  reference: readonly HospitalLocationReference[] = ALL_HOSPITAL_LOCATIONS,
): readonly Hospital[] {
  return records.filter((record): record is Hospital => isVerifiedHospital(record, reference));
}

/**
 * Looks up a single GENUINE verified hospital by ID from public records.
 * Returns null for demo fixtures, unknown IDs, empty/non-string IDs, pending/rejected records,
 * or malformed entries.
 */
export function getPublicHospitalById(
  hospitalId: unknown,
  records: readonly unknown[] = PUBLIC_VERIFIED_HOSPITALS_SOURCE,
  reference: readonly HospitalLocationReference[] = ALL_HOSPITAL_LOCATIONS,
): Hospital | null {
  if (!isNonEmptyString(hospitalId)) {
    return null;
  }
  const trimmedId = hospitalId.trim();
  const verified = filterPublicVerifiedHospitals(records, reference);
  return verified.find((hospital) => hospital.id === trimmedId) ?? null;
}

/**
 * Opt-in helper for future UI development/previews to read valid, non-rejected
 * demonstration fixtures ONLY. Never returns genuine verified records and never
 * confers verified status.
 */
export function filterDemoHospitalFixtures(
  records: readonly unknown[] = HOSPITAL_FIXTURES,
  reference: readonly HospitalLocationReference[] = HOSPITAL_LOCATIONS,
): readonly Hospital[] {
  return records.filter(
    (record): record is Hospital =>
      isDemoHospitalFixture(record, reference) &&
      (record as Hospital).verificationStatus !== 'rejected',
  );
}

/**
 * Safely resolves an optional hospital string field (such as phone) with a clear fallback.
 */
export function formatHospitalOptionalField(
  value: string | undefined,
  fallback: string,
): string {
  return isNonEmptyString(value) ? value.trim() : fallback;
}

/**
 * Checks whether a hospital record contains both valid finite latitude and longitude values.
 */
export function hasValidHospitalCoordinates(
  hospital: Pick<Hospital, 'latitude' | 'longitude'>,
): boolean {
  return (
    isFiniteCoordinateInRange(hospital.latitude, -90, 90) &&
    isFiniteCoordinateInRange(hospital.longitude, -180, 180)
  );
}
