export interface OtpChallenge {
  challengeId: string;
  mobileNumber: string;
  expiresAt: Date;
  attemptCount: number;
}

export interface OtpProviderPort {
  /**
   * Dispatches an OTP challenge to a 10-digit Indian mobile number.
   * In production, this invokes client-owned MSG91 API.
   */
  requestOtp(mobileNumber: string, purpose: 'login' | 'register'): Promise<{ challengeId: string }>;

  /**
   * Verifies an OTP code against a challenge.
   */
  verifyOtp(challengeId: string, otpCode: string): Promise<boolean>;
}

export const OTP_PROVIDER_PORT = Symbol('OTP_PROVIDER_PORT');
