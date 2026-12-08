/**
 * Phase 4.1 — Hospital Finder Foundation Data Model.
 * Strictly typed, UI-independent domain types distinguishing genuine verified hospitals
 * from demonstration-only fixtures, pending submissions, and rejected records.
 */

export type HospitalVerificationStatus = 'verified' | 'pending' | 'rejected';

/**
 * Explicit record provenance classification:
 * - 'real_verified': Genuine real-world hospital record backed by verification evidence.
 * - 'demo_fixture': Fictional frontend demonstration fixture; NEVER eligible for genuine public verification.
 */
export type HospitalRecordKind = 'real_verified' | 'demo_fixture';

/**
 * Explicit compliance and provenance metadata attached to every hospital record.
 * Swasth Bharat Yojna never automatically labels listed hospitals as insurer-network or cashless.
 */
export interface HospitalVerifiedDetails {
  readonly recordKind: HospitalRecordKind;
  readonly isDemoRecord: boolean;
  /** Required non-empty verification evidence reference for genuine 'real_verified' records only. */
  readonly verificationEvidenceRef?: string;
  readonly verificationSummary: string;
  readonly verificationSummaryHi: string;
  readonly insurerNetworkClaimed: false;
  readonly cashlessClaimed: false;
}

export interface Hospital {
  readonly id: string;
  readonly name: string;
  readonly address: string;
  readonly state: string;
  readonly district: string;
  readonly pinCode: string;
  readonly phone?: string;
  readonly latitude?: number;
  readonly longitude?: number;
  readonly verificationStatus: HospitalVerificationStatus;
  readonly verifiedDetails: HospitalVerifiedDetails;
  readonly lastVerifiedAt?: string;
}

export interface HospitalDistrictPinReference {
  readonly district: string;
  readonly districtHi: string;
  readonly pinCodes: readonly string[];
}

export interface HospitalLocationReference {
  readonly state: string;
  readonly stateHi: string;
  readonly districts: readonly HospitalDistrictPinReference[];
}
