import { MEMBER_VERIFICATION_FEE_INR, VERIFICATION_DEADLINE_DAYS } from '@/constants';
import type { CitizenDemoProfile } from './citizenDemoState';

export const VERIFICATION_FEE_AMOUNT_INR = MEMBER_VERIFICATION_FEE_INR;
export const VERIFICATION_FEE_DISPLAY = '₹50.00' as const;
export const VERIFICATION_FEE_CURRENCY = 'INR' as const;
export const VERIFICATION_WINDOW_DAYS = VERIFICATION_DEADLINE_DAYS;
export const DEMO_PAYMENT_DELAY_MS = 450 as const;

export type CitizenVerificationPaymentStatus =
  | 'not_started'
  | 'payment_pending'
  | 'payment_failed'
  | 'payment_successful';

export type DemoPaymentOutcomeMode = 'success' | 'pending' | 'failed';

export type RequiredProfileFieldKey =
  | 'fullName'
  | 'mobileNumber'
  | 'dateOfBirth'
  | 'gender'
  | 'state'
  | 'district'
  | 'fullAddress';

export interface ProfileReadinessResult {
  readonly isReady: boolean;
  readonly completedCount: number;
  readonly totalRequired: number;
  readonly missingFieldKeys: readonly RequiredProfileFieldKey[];
}

export interface CitizenVerificationState {
  readonly paymentStatus: CitizenVerificationPaymentStatus;
  readonly receiptReference: string | null;
  readonly paidAtIso: string | null;
  readonly deadlineIso: string | null;
  readonly lastCheckedAtIso: string | null;
  readonly attemptCount: number;
}

export const INITIAL_VERIFICATION_STATE: CitizenVerificationState = {
  paymentStatus: 'not_started',
  receiptReference: null,
  paidAtIso: null,
  deadlineIso: null,
  lastCheckedAtIso: null,
  attemptCount: 0,
};

/**
 * Evaluates readiness strictly from the 7 required citizen profile fields (email is optional).
 * Never invents mandatory document requirements.
 */
export function evaluateProfileReadiness(profile: CitizenDemoProfile): ProfileReadinessResult {
  const missing: RequiredProfileFieldKey[] = [];

  if (profile.isFallbackSession || profile.fullName.trim().length < 2) {
    missing.push('fullName');
  }
  if (profile.isFallbackSession || !/^[6-9][0-9]{9}$/.test(profile.mobileNumber.trim())) {
    missing.push('mobileNumber');
  }
  if (profile.dateOfBirth.trim().length === 0) {
    missing.push('dateOfBirth');
  }
  if (profile.gender.trim().length === 0) {
    missing.push('gender');
  }
  if (profile.stateCode.trim().length === 0 && profile.stateLabel.trim().length === 0) {
    missing.push('state');
  }
  if (profile.districtCode.trim().length === 0 && profile.districtLabel.trim().length === 0) {
    missing.push('district');
  }
  if (profile.fullAddress.trim().length < 10) {
    missing.push('fullAddress');
  }

  const totalRequired = 7;
  return {
    isReady: missing.length === 0,
    completedCount: totalRequired - missing.length,
    totalRequired,
    missingFieldKeys: missing,
  };
}

/**
 * Computes exact verification deadline as `paidAt + 30 days` (UTC millisecond arithmetic).
 */
export function computeVerificationDeadlineIso(paidAtIso: string): string {
  const paidDate = new Date(paidAtIso);
  const deadlineMs = paidDate.getTime() + VERIFICATION_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return new Date(deadlineMs).toISOString();
}

/**
 * Computes remaining whole days until `deadlineIso` relative to `nowMs`.
 */
export function computeRemainingVerificationDays(
  deadlineIso: string,
  nowMs: number = Date.now(),
): number {
  const diffMs = new Date(deadlineIso).getTime() - nowMs;
  if (diffMs <= 0) {
    return 0;
  }
  return Math.ceil(diffMs / (24 * 60 * 60 * 1000));
}

/**
 * Formats an ISO timestamp for user-facing EN/HI display.
 */
export function formatDemoTimestamp(iso: string, language: 'en' | 'hi'): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
