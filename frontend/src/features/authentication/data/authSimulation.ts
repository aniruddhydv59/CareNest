export const OTP_LENGTH = 6 as const;
export const OTP_RESEND_COOLDOWN_SECONDS = 30 as const;
export const MAX_OTP_ATTEMPTS = 3 as const;
export const AUTH_DELAY_MS = 450 as const;

/**
 * Documented frontend-only simulation codes.
 * Strictly isolated here — never connected to any SMS gateway or real authentication backend.
 */
export const OTP_CODES = {
  valid: '123456',
  expired: '000000',
} as const;

export const ERROR_TRIGGER_MOBILE = '9000000000' as const;

export type OtpOutcome =
  | { readonly status: 'valid' }
  | { readonly status: 'expired' }
  | { readonly status: 'invalid'; readonly attemptsRemaining: number }
  | { readonly status: 'blocked' };

/**
 * Evaluates a 6-digit OTP purely in browser memory for frontend UX demonstration.
 */
export function evaluateOtp(
  otpCode: string,
  failedAttemptsSoFar: number,
): OtpOutcome {
  if (failedAttemptsSoFar >= MAX_OTP_ATTEMPTS) {
    return { status: 'blocked' };
  }
  if (otpCode === OTP_CODES.valid) {
    return { status: 'valid' };
  }
  if (otpCode === OTP_CODES.expired) {
    return { status: 'expired' };
  }

  const nextFailures = failedAttemptsSoFar + 1;
  if (nextFailures >= MAX_OTP_ATTEMPTS) {
    return { status: 'blocked' };
  }
  return {
    status: 'invalid',
    attemptsRemaining: MAX_OTP_ATTEMPTS - nextFailures,
  };
}

/**
 * Formats a 10-digit Indian mobile number into a privacy-masked display string.
 */
export function maskIndianMobile(mobile: string): string {
  const digits = mobile.replace(/\D/g, '');
  if (digits.length < 4) {
    return 'XXXXXXXXXX';
  }
  const tenDigits = digits.length >= 10 ? digits.slice(-10) : digits;
  return `${tenDigits.slice(0, 2)}XXXXXX${tenDigits.slice(-2)}`;
}

import { ALL_INDIAN_STATES } from './indianStatesAndDistricts';

export interface StateDistrictEntry {
  readonly code: string;
  readonly labelEn: string;
  readonly labelHi: string;
  readonly districts: readonly {
    readonly code: string;
    readonly labelEn: string;
    readonly labelHi: string;
  }[];
}

/**
 * Complete Indian States & Union Territories -> District reference dataset.
 */
export const INDIAN_STATES: readonly StateDistrictEntry[] = ALL_INDIAN_STATES;

export interface AuthOtpNavigationState {
  readonly mobileNumber?: string;
  readonly source?: 'login' | 'register';
}

export interface AuthWelcomeNavigationState {
  readonly fullName?: string;
  readonly mobileNumber?: string;
  readonly maskedMobile?: string;
  readonly email?: string;
  readonly dateOfBirth?: string;
  readonly gender?: string;
  readonly stateCode?: string;
  readonly stateLabel?: string;
  readonly districtCode?: string;
  readonly districtLabel?: string;
  readonly fullAddress?: string;
}
