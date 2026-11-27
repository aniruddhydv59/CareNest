export const OTP_LENGTH = 6 as const;
export const OTP_RESEND_COOLDOWN_SECONDS = 30 as const;
export const MAX_OTP_ATTEMPTS = 3 as const;
export const DEMO_AUTH_DELAY_MS = 450 as const;

/**
 * Documented frontend-only simulation codes.
 * Strictly isolated here — never connected to any SMS gateway or real authentication backend.
 */
export const DEMO_OTP_CODES = {
  valid: '123456',
  expired: '000000',
} as const;

export const DEMO_ERROR_TRIGGER_MOBILE = '9000000000' as const;

export type SimulatedOtpOutcome =
  | { readonly status: 'valid' }
  | { readonly status: 'expired' }
  | { readonly status: 'invalid'; readonly attemptsRemaining: number }
  | { readonly status: 'blocked' };

/**
 * Evaluates a 6-digit OTP purely in browser memory for frontend UX demonstration.
 */
export function evaluateSimulatedOtp(
  otpCode: string,
  failedAttemptsSoFar: number,
): SimulatedOtpOutcome {
  if (failedAttemptsSoFar >= MAX_OTP_ATTEMPTS) {
    return { status: 'blocked' };
  }
  if (otpCode === DEMO_OTP_CODES.valid) {
    return { status: 'valid' };
  }
  if (otpCode === DEMO_OTP_CODES.expired) {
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
    return '+91 ••••••••••';
  }
  return `+91 ••••••${digits.slice(-4)}`;
}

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
 * Illustrative Indian State -> District reference dataset for Citizen Registration demo validation.
 */
export const DEMO_INDIAN_STATES: readonly StateDistrictEntry[] = [
  {
    code: 'DL',
    labelEn: 'Delhi',
    labelHi: 'दिल्ली',
    districts: [
      { code: 'DL-CENTRAL', labelEn: 'Central Delhi', labelHi: 'मध्य दिल्ली' },
      { code: 'DL-NEW', labelEn: 'New Delhi', labelHi: 'नई दिल्ली' },
      { code: 'DL-SOUTH', labelEn: 'South Delhi', labelHi: 'दक्षिणी दिल्ली' },
      { code: 'DL-WEST', labelEn: 'West Delhi', labelHi: 'पश्चिमी दिल्ली' },
    ],
  },
  {
    code: 'KA',
    labelEn: 'Karnataka',
    labelHi: 'कर्नाटक',
    districts: [
      { code: 'KA-BLR', labelEn: 'Bengaluru Urban', labelHi: 'बेंगलुरु शहरी' },
      { code: 'KA-MYS', labelEn: 'Mysuru', labelHi: 'मैसूरु' },
      { code: 'KA-DWR', labelEn: 'Dharwad', labelHi: 'धारवाड़' },
      { code: 'KA-DK', labelEn: 'Dakshina Kannada', labelHi: 'दक्षिण कन्नड़' },
    ],
  },
  {
    code: 'MH',
    labelEn: 'Maharashtra',
    labelHi: 'महाराष्ट्र',
    districts: [
      { code: 'MH-MUM', labelEn: 'Mumbai Suburban', labelHi: 'मुंबई उपनगर' },
      { code: 'MH-PUN', labelEn: 'Pune', labelHi: 'पुणे' },
      { code: 'MH-NAG', labelEn: 'Nagpur', labelHi: 'नागपुर' },
      { code: 'MH-THN', labelEn: 'Thane', labelHi: 'ठाणे' },
    ],
  },
  {
    code: 'RJ',
    labelEn: 'Rajasthan',
    labelHi: 'राजस्थान',
    districts: [
      { code: 'RJ-JPR', labelEn: 'Jaipur', labelHi: 'जयपुर' },
      { code: 'RJ-JDH', labelEn: 'Jodhpur', labelHi: 'जोधपुर' },
      { code: 'RJ-UDR', labelEn: 'Udaipur', labelHi: 'उदयपुर' },
      { code: 'RJ-KOT', labelEn: 'Kota', labelHi: 'कोटा' },
    ],
  },
  {
    code: 'TN',
    labelEn: 'Tamil Nadu',
    labelHi: 'तमिलनाडु',
    districts: [
      { code: 'TN-CHN', labelEn: 'Chennai', labelHi: 'चेन्नई' },
      { code: 'TN-CBE', labelEn: 'Coimbatore', labelHi: 'कोयंबटूर' },
      { code: 'TN-MDU', labelEn: 'Madurai', labelHi: 'मदुरै' },
      { code: 'TN-SLM', labelEn: 'Salem', labelHi: 'सेलम' },
    ],
  },
  {
    code: 'UP',
    labelEn: 'Uttar Pradesh',
    labelHi: 'उत्तर प्रदेश',
    districts: [
      { code: 'UP-LKO', labelEn: 'Lucknow', labelHi: 'लखनऊ' },
      { code: 'UP-GBN', labelEn: 'Gautam Buddha Nagar', labelHi: 'गौतम बुद्ध नगर' },
      { code: 'UP-VNS', labelEn: 'Varanasi', labelHi: 'वाराणसी' },
      { code: 'UP-KNP', labelEn: 'Kanpur Nagar', labelHi: 'कानपुर नगर' },
    ],
  },
];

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
