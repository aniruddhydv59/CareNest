import {
  BadRequestException,
  BadGatewayException,
  Injectable,
  InternalServerErrorException,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import {
  CircuitBreaker,
  CircuitBreakerOpenError,
  ConcurrencyLimitError,
  DependencyTimeoutError,
} from '@/infrastructure/resilience/circuit-breaker';
import {
  OtpProviderPort,
  OtpChallenge,
  OtpVerificationResult,
} from '../ports/otp-provider.port';

interface StoredOtpChallenge extends OtpChallenge {
  readonly code: string;
  readonly purpose: 'login' | 'register';
  readonly widgetRequestId?: string;
}

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_OTP_ATTEMPTS = 3;
const MAX_OTP_CHALLENGES = 50_000;
const EXTERNAL_FETCH_TIMEOUT_MS = 8000;

function extractIndianMobile(raw: unknown): string | undefined {
  if (typeof raw !== 'string' && typeof raw !== 'number') {
    return undefined;
  }
  const digits = String(raw).replace(/\D/g, '');
  const match = digits.match(/^(?:91)?([6-9]\d{9})$/);
  return match ? match[1] : undefined;
}

@Injectable()
export class SmsOtpProviderAdapter implements OtpProviderPort {
  private readonly logger = new Logger(SmsOtpProviderAdapter.name);
  private readonly challenges = new Map<string, StoredOtpChallenge>();
  private readonly widgetIdCache = new Map<string, boolean>();
  private readonly circuitBreaker = new CircuitBreaker({
    name: 'Msg91OtpGateway',
    failureThreshold: 5,
    resetTimeoutMs: 30_000,
    timeoutMs: EXTERNAL_FETCH_TIMEOUT_MS,
    slowCallDurationMs: 5_000,
    maxConcurrent: 25,
    halfOpenMaxCalls: 2,
    isFailure: (err) => !(err instanceof BadRequestException),
  });

  private generateSecureOtp(): string {
    return crypto.randomInt(100000, 1000000).toString();
  }

  private pruneExpiredChallenges(): void {
    const now = Date.now();
    for (const [id, challenge] of this.challenges.entries()) {
      if (now > challenge.expiresAt.getTime()) {
        this.challenges.delete(id);
      }
    }
    while (this.challenges.size >= MAX_OTP_CHALLENGES) {
      const oldestKey = this.challenges.keys().next().value;
      if (!oldestKey) break;
      this.challenges.delete(oldestKey);
    }
  }

  /**
   * Determines whether an ID is an MSG91 OTP Widget ID rather than a SendOTP DLT template ID.
   * Needed because existing deployments may still pass the Widget ID in MSG91_OTP_TEMPLATE_ID.
   */
  private async isMsg91WidgetId(candidateId: string, tokenAuth?: string): Promise<boolean> {
    if (this.widgetIdCache.has(candidateId)) {
      return this.widgetIdCache.get(candidateId)!;
    }

    return this.circuitBreaker.execute(
      async (signal) => {
        const headers: Record<string, string> = {};
        if (tokenAuth) {
          headers.tokenAuth = tokenAuth;
        }
        const res = await fetch(
          `https://control.msg91.com/api/v5/widget/getWidgetProcess?widgetId=${encodeURIComponent(candidateId)}`,
          { method: 'GET', headers, signal },
        );
        if (res.ok) {
          const body = (await res.json()) as Record<string, unknown>;
          const data = body?.data as Record<string, unknown> | undefined;
          const isWidget = Boolean(
            body?.status === 'success' && (data?.widget_id === candidateId || data?.widgetId === candidateId),
          );
          this.widgetIdCache.set(candidateId, isWidget);
          return isWidget;
        }
        this.widgetIdCache.set(candidateId, false);
        return false;
      },
      (err) => {
        this.logger.warn(`Could not probe MSG91 widgetId metadata: ${err}`);
        this.widgetIdCache.set(candidateId, false);
        return false;
      },
    );
  }

  private async resolveMsg91Config(): Promise<{
    authKey?: string;
    widgetId?: string;
    templateId?: string;
  }> {
    const authKey = process.env.MSG91_AUTH_KEY?.trim() || undefined;
    const tokenAuth = process.env.MSG91_TOKEN_AUTH?.trim() || undefined;
    const explicitWidgetId = process.env.MSG91_WIDGET_ID?.trim() || undefined;
    const rawTemplateId = process.env.MSG91_OTP_TEMPLATE_ID?.trim() || undefined;

    if (explicitWidgetId) {
      return {
        authKey,
        widgetId: explicitWidgetId,
        templateId: rawTemplateId && rawTemplateId !== explicitWidgetId ? rawTemplateId : undefined,
      };
    }

    if (rawTemplateId && (await this.isMsg91WidgetId(rawTemplateId, tokenAuth))) {
      return {
        authKey,
        widgetId: rawTemplateId,
        templateId: undefined,
      };
    }

    return {
      authKey,
      widgetId: undefined,
      templateId: rawTemplateId,
    };
  }

  private async dispatchSms(
    mobileNumber: string,
    otpCode: string,
  ): Promise<{ widgetRequestId?: string }> {
    const { authKey, widgetId, templateId } = await this.resolveMsg91Config();

    if (authKey && templateId) {
      try {
        return await this.circuitBreaker.execute(async (signal) => {
          const response = await fetch('https://control.msg91.com/api/v5/otp', {
            method: 'POST',
            headers: {
              authkey: authKey,
              'Content-Type': 'application/json',
            },
            signal,
            body: JSON.stringify({
              template_id: templateId,
              mobile: `91${mobileNumber}`,
              otp: otpCode,
              otp_expiry: 5,
            }),
          });

          const bodyText = await response.text();
          let parsed: Record<string, unknown> | undefined;
          try {
            parsed = JSON.parse(bodyText) as Record<string, unknown>;
          } catch {
            parsed = undefined;
          }

          if (!response.ok || parsed?.type === 'error' || parsed?.hasError === true) {
            const reason = String(parsed?.message || bodyText || response.status);
            this.logger.error(`MSG91 SendOTP dispatch failed (${response.status}): ${reason}`);
            throw new BadGatewayException(`MSG91 OTP dispatch failed: ${reason}`);
          }

          return {};
        });
      } catch (err) {
        if (
          err instanceof CircuitBreakerOpenError ||
          err instanceof ConcurrencyLimitError ||
          err instanceof DependencyTimeoutError
        ) {
          this.logger.warn(`MSG91 SendOTP fast-failed: ${err.message}`);
          throw new ServiceUnavailableException(
            'SMS OTP service is temporarily degraded. Please try again shortly.',
          );
        }
        throw err;
      }
    }

    if (authKey && widgetId) {
      const tokenAuth = process.env.MSG91_TOKEN_AUTH?.trim() || undefined;
      const headers: Record<string, string> = {
        authkey: authKey,
        'Content-Type': 'application/json',
      };
      if (tokenAuth) {
        headers.tokenAuth = tokenAuth;
      }

      const requestPayload: Record<string, unknown> = {
        widgetId,
        identifier: `91${mobileNumber}`,
      };
      if (tokenAuth) {
        requestPayload.tokenAuth = tokenAuth;
      }

      try {
        return await this.circuitBreaker.execute(async (signal) => {
          const response = await fetch('https://control.msg91.com/api/v5/widget/sendOtp', {
            method: 'POST',
            headers,
            signal,
            body: JSON.stringify(requestPayload),
          });

          const bodyText = await response.text();
          let parsed: Record<string, unknown> | undefined;
          try {
            parsed = JSON.parse(bodyText) as Record<string, unknown>;
          } catch {
            parsed = undefined;
          }

          if (response.ok && parsed?.type === 'success') {
            const dataObj = parsed?.data as Record<string, unknown> | undefined;
            const reqId =
              (typeof parsed?.message === 'string' && parsed.message) ||
              (typeof dataObj?.request_id === 'string' && dataObj.request_id) ||
              (typeof dataObj?.reqId === 'string' && dataObj.reqId) ||
              undefined;
            return { widgetRequestId: reqId };
          }

          const reason = String(parsed?.message || bodyText || response.status);
          this.logger.warn(`MSG91 Widget sendOtp rejected (${response.status}): ${reason}`);

          if (reason.toLowerCase().includes('ipblocked') || parsed?.code === '408') {
            throw new BadRequestException(
              'MSG91 SMS gateway has temporarily rate-limited your network IP (IPBlocked). Please switch to a different network (e.g. mobile hotspot) or unblock the IP in your MSG91 dashboard.',
            );
          }

          if (response.status >= 500) {
            throw new BadGatewayException(`MSG91 Widget gateway error (${response.status}): ${reason}`);
          }

          throw new BadRequestException(
            `MSG91 did not send OTP (${reason}). When Captcha validation is enabled on MSG91 Widget (${widgetId}), OTPs must be requested from the browser UI or Captcha validation must be turned off in the MSG91 Widget dashboard for Postman/server API calls.`,
          );
        });
      } catch (err) {
        if (
          err instanceof CircuitBreakerOpenError ||
          err instanceof ConcurrencyLimitError ||
          err instanceof DependencyTimeoutError
        ) {
          this.logger.warn(`MSG91 Widget sendOtp fast-failed: ${err.message}`);
          throw new ServiceUnavailableException(
            'SMS OTP service is temporarily degraded. Please try again shortly.',
          );
        }
        throw err;
      }
    }

    const twilioSid = process.env.TWILIO_ACCOUNT_SID?.trim();
    const twilioToken = process.env.TWILIO_AUTH_TOKEN?.trim();
    const twilioFrom = process.env.TWILIO_FROM_NUMBER?.trim();

    if (twilioSid && twilioToken && twilioFrom) {
      const authHeader = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
      const formBody = new URLSearchParams({
        To: `+91${mobileNumber}`,
        From: twilioFrom,
        Body: `Your Swasth Bharat Yojna verification code is ${otpCode}. Valid for 5 minutes. Do not share this code with anyone.`,
      });

      const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          signal: AbortSignal.timeout(EXTERNAL_FETCH_TIMEOUT_MS),
          body: formBody.toString(),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error(`Twilio SMS dispatch failed (${response.status}): ${errorText}`);
        throw new InternalServerErrorException('Failed to dispatch SMS verification code');
      }
      return {};
    }

    this.logger.error(
      'No SMS provider configured. Set MSG91_AUTH_KEY + (MSG91_WIDGET_ID or approved MSG91_OTP_TEMPLATE_ID), or Twilio credentials.',
    );
    throw new InternalServerErrorException('SMS OTP service is not configured');
  }

  async requestOtp(
    mobileNumber: string,
    purpose: 'login' | 'register',
    options?: { widgetRequestId?: string },
  ): Promise<{ challengeId: string }> {
    this.pruneExpiredChallenges();

    const challengeId = `ch_${crypto.randomUUID()}`;
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    let code = '';
    let widgetRequestId = options?.widgetRequestId?.trim() || undefined;

    if (!widgetRequestId) {
      code = this.generateSecureOtp();
      const dispatched = await this.dispatchSms(mobileNumber, code);
      widgetRequestId = dispatched.widgetRequestId;
    }

    this.challenges.set(challengeId, {
      challengeId,
      mobileNumber,
      purpose,
      expiresAt,
      attemptCount: 0,
      code,
      widgetRequestId,
    });

    const maskedMobile = `${mobileNumber.slice(0, 2)}******${mobileNumber.slice(-2)}`;
    this.logger.log(
      `Registered OTP challenge for mobile ${maskedMobile} (Purpose: ${purpose}, Challenge: ${challengeId}, Mode: ${widgetRequestId ? 'MSG91Widget' : 'DirectSMS'})`,
    );

    return { challengeId };
  }

  async verifyOtp(challengeId: string, otpCode: string): Promise<OtpVerificationResult> {
    this.pruneExpiredChallenges();
    const { authKey, widgetId } = await this.resolveMsg91Config();
    const record = this.challenges.get(challengeId);
    const trimmedCode = otpCode.trim();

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

    // 1. MSG91 Widget JWT access-token verification flow
    if (trimmedCode && (trimmedCode.startsWith('eyJ') || trimmedCode.length > 20) && authKey) {
      return this.circuitBreaker.execute<OtpVerificationResult>(
        async (signal) => {
          const verifyRes = await fetch('https://control.msg91.com/api/v5/widget/verifyAccessToken', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              authkey: authKey,
            },
            signal,
            body: JSON.stringify({
              authkey: authKey,
              'access-token': trimmedCode,
            }),
          });

          if (verifyRes.ok) {
            const verifyData = (await verifyRes.json()) as Record<string, unknown>;
            const safeStatus = String(verifyData.type || verifyData.status || '');
            this.logger.log(`MSG91 verifyAccessToken status: ${safeStatus}`);

            if (
              verifyData.type === 'success' ||
              verifyData.status === 'success' ||
              verifyData.message === 'Valid Token' ||
              verifyData.message === 'Success'
            ) {
              const mobileNumber =
                extractIndianMobile(verifyData.mobile) ||
                extractIndianMobile(verifyData.message);

              if (!mobileNumber || mobileNumber !== record.mobileNumber) {
                this.logger.warn(
                  'MSG91 access-token verified mobile does not match OTP challenge mobile.',
                );
                return { verified: false };
              }

              this.challenges.delete(challengeId);

              return {
                verified: true,
                mobileNumber,
                purpose: record.purpose,
              };
            }
          } else if (verifyRes.status >= 500) {
            throw new BadGatewayException(`MSG91 verifyAccessToken error (${verifyRes.status})`);
          }
          return { verified: false };
        },
        (err) => {
          this.logger.error(`MSG91 verifyAccessToken error: ${err}`);
          return { verified: false };
        },
      );
    }

    const nextAttempts = record.attemptCount + 1;
    this.challenges.set(challengeId, {
      ...record,
      attemptCount: nextAttempts,
    });

    // 2. Server-side MSG91 Widget OTP verification (for Postman/API flows with real widget reqId)
    if (
      record.widgetRequestId &&
      record.widgetRequestId !== 'widget_dispatched' &&
      authKey &&
      widgetId
    ) {
      try {
        const verifyRes = await fetch('https://control.msg91.com/api/v5/widget/verifyOtp', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            authkey: authKey,
          },
          signal: AbortSignal.timeout(EXTERNAL_FETCH_TIMEOUT_MS),
          body: JSON.stringify({
            widgetId,
            reqId: record.widgetRequestId,
            otp: trimmedCode,
          }),
        });

        if (verifyRes.ok) {
          const verifyData = (await verifyRes.json()) as Record<string, unknown>;
          if (verifyData.type === 'success' || verifyData.message === 'OTP verified successfully') {
            this.challenges.delete(challengeId);
            return {
              verified: true,
              mobileNumber: record.mobileNumber,
              purpose: record.purpose,
            };
          }
        }
      } catch (err) {
        this.logger.error(`MSG91 widget/verifyOtp error: ${err}`);
      }
    }

    // 3. Direct SMS / Twilio OTP verification
    if (record.code.length > 0) {
      const expectedBuffer = Buffer.from(record.code, 'utf8');
      const providedBuffer = Buffer.from(trimmedCode, 'utf8');
      const isMatch =
        expectedBuffer.length === providedBuffer.length &&
        crypto.timingSafeEqual(expectedBuffer, providedBuffer);

      if (isMatch) {
        this.challenges.delete(challengeId);
        return { verified: true, mobileNumber: record.mobileNumber, purpose: record.purpose };
      }
    }

    if (nextAttempts >= MAX_OTP_ATTEMPTS) {
      this.challenges.delete(challengeId);
    }

    return { verified: false };
  }
}
