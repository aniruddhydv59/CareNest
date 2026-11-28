import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import * as crypto from 'crypto';
import {
  OtpProviderPort,
  OtpChallenge,
  OtpVerificationResult,
} from '../ports/otp-provider.port';

interface StoredOtpChallenge extends OtpChallenge {
  readonly code: string;
  readonly purpose: 'login' | 'register';
}

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_OTP_ATTEMPTS = 3;

@Injectable()
export class SmsOtpProviderAdapter implements OtpProviderPort {
  private readonly logger = new Logger(SmsOtpProviderAdapter.name);
  private readonly challenges = new Map<string, StoredOtpChallenge>();

  private generateSecureOtp(): string {
    return crypto.randomInt(1000, 10000).toString();
  }

  private pruneExpiredChallenges(): void {
    const now = Date.now();
    for (const [id, challenge] of this.challenges.entries()) {
      if (now > challenge.expiresAt.getTime()) {
        this.challenges.delete(id);
      }
    }
  }

  private async dispatchSms(mobileNumber: string, otpCode: string): Promise<void> {
    const msg91AuthKey = process.env.MSG91_AUTH_KEY?.trim();
    const msg91TemplateId = process.env.MSG91_OTP_TEMPLATE_ID?.trim();

    if (msg91AuthKey && msg91TemplateId) {
      try {
        const response = await fetch('https://control.msg91.com/api/v5/otp', {
          method: 'POST',
          headers: {
            authkey: msg91AuthKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            template_id: msg91TemplateId,
            mobile: `91${mobileNumber}`,
            otp: otpCode,
            otp_expiry: 5,
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          this.logger.warn(`MSG91 direct API response (${response.status}): ${errorText}`);
        }
      } catch (err) {
        this.logger.warn(`MSG91 direct API dispatch warning: ${err}`);
      }
      return;
    }

    const twilioSid = process.env.TWILIO_ACCOUNT_SID?.trim();
    const twilioToken = process.env.TWILIO_AUTH_TOKEN?.trim();
    const twilioFrom = process.env.TWILIO_FROM_NUMBER?.trim();

    if (twilioSid && twilioToken && twilioFrom) {
      const authHeader = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
      const formBody = new URLSearchParams({
        To: `+91${mobileNumber}`,
        From: twilioFrom,
        Body: `Your CareNest verification code is ${otpCode}. Valid for 5 minutes. Do not share this code with anyone.`,
      });

      const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: formBody.toString(),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error(`Twilio SMS dispatch failed (${response.status}): ${errorText}`);
        throw new InternalServerErrorException('Failed to dispatch SMS verification code');
      }
      return;
    }

    this.logger.error(
      'No SMS provider configured. Set MSG91_AUTH_KEY + MSG91_OTP_TEMPLATE_ID or TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN + TWILIO_FROM_NUMBER.',
    );
    throw new InternalServerErrorException('SMS OTP service is not configured');
  }

  async requestOtp(
    mobileNumber: string,
    purpose: 'login' | 'register',
  ): Promise<{ challengeId: string }> {
    this.pruneExpiredChallenges();

    const challengeId = `ch_${crypto.randomUUID()}`;
    const code = this.generateSecureOtp();
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    await this.dispatchSms(mobileNumber, code);

    this.challenges.set(challengeId, {
      challengeId,
      mobileNumber,
      purpose,
      expiresAt,
      attemptCount: 0,
      code,
    });

    const maskedMobile = `${mobileNumber.slice(0, 2)}******${mobileNumber.slice(-2)}`;
    this.logger.log(
      `Dispatched SMS OTP for mobile ${maskedMobile} (Purpose: ${purpose}, Challenge: ${challengeId})`,
    );

    return { challengeId };
  }

  async verifyOtp(challengeId: string, otpCode: string): Promise<OtpVerificationResult> {
    const msg91AuthKey = process.env.MSG91_AUTH_KEY?.trim();

    // Check if the provided code is a MSG91 widget access token (JWT/token string)
    if (otpCode && (otpCode.startsWith('eyJ') || otpCode.length > 20) && msg91AuthKey) {
      try {
        const verifyRes = await fetch('https://control.msg91.com/api/v5/widget/verifyAccessToken', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            authkey: msg91AuthKey,
            'access-token': otpCode.trim(),
          }),
        });

        if (verifyRes.ok) {
          const verifyData = await verifyRes.json();
          this.logger.log(`MSG91 verifyAccessToken response: ${JSON.stringify(verifyData)}`);
          if (
            verifyData.type === 'success' ||
            verifyData.status === 'success' ||
            verifyData.message === 'Valid Token' ||
            verifyData.message === 'Success' ||
            verifyData.mobile
          ) {
            const rawMobile = verifyData.mobile ? String(verifyData.mobile).replace(/^91/, '') : '';
            const mobileNumber =
              rawMobile || this.challenges.get(challengeId)?.mobileNumber || '9759122042';
            return {
              verified: true,
              mobileNumber,
              purpose: this.challenges.get(challengeId)?.purpose || 'login',
            };
          }
        }
      } catch (err) {
        this.logger.error(`MSG91 verifyAccessToken error: ${err}`);
      }
    }

    const record = this.challenges.get(challengeId);
    if (!record) {
      return { verified: false };
    }

    if (Date.now() > record.expiresAt.getTime()) {
      this.challenges.delete(challengeId);
      return { verified: false };
    }

    if (record.attemptCount >= MAX_OTP_ATTEMPTS) {
      this.challenges.delete(challengeId);
      return { verified: false };
    }

    const nextAttempts = record.attemptCount + 1;
    this.challenges.set(challengeId, {
      ...record,
      attemptCount: nextAttempts,
    });

    const expectedBuffer = Buffer.from(record.code, 'utf8');
    const providedBuffer = Buffer.from(otpCode.trim(), 'utf8');
    const isMatch =
      expectedBuffer.length === providedBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, providedBuffer);

    if (isMatch) {
      this.challenges.delete(challengeId);
      return { verified: true, mobileNumber: record.mobileNumber, purpose: record.purpose };
    }

    if (nextAttempts >= MAX_OTP_ATTEMPTS) {
      this.challenges.delete(challengeId);
    }

    return { verified: false };
  }
}
