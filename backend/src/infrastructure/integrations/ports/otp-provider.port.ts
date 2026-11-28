export interface OtpChallenge {
  challengeId: string;
  mobileNumber: string;
  expiresAt: Date;
  attemptCount: number;
}

export interface OtpVerificationResult {
  readonly verified: boolean;
  readonly mobileNumber?: string;
  readonly purpose?: 'login' | 'register';
}

export interface OtpProviderPort {
  /**
   * Dispatches an OTP challenge to a 10-digit Indian mobile number.
   * When widgetRequestId is provided (already dispatched via browser widget), registers the challenge session directly.
   */
  requestOtp(
    mobileNumber: string,
    purpose: 'login' | 'register',
    options?: { widgetRequestId?: string },
  ): Promise<{ challengeId: string }>;

  /**
   * Verifies an OTP code against a challenge.
   * Returns `true`/`false` or an OtpVerificationResult exposing the verified mobile + purpose.
   */
  verifyOtp(challengeId: string, otpCode: string): Promise<boolean | OtpVerificationResult>;
}

export const OTP_PROVIDER_PORT = Symbol('OTP_PROVIDER_PORT');
