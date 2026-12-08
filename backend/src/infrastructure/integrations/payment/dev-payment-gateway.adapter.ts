import {
  BadRequestException,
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
  CheckoutSignatureInput,
  CheckoutSignatureVerificationResult,
  CreatePaymentOrderInput,
  OrderPaymentLookupResult,
  PaymentGatewayPort,
  PaymentOrderResult,
  WebhookVerificationResult,
} from '../ports/payment-gateway.port';

interface RazorpayOrderResponse {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
}

interface RazorpayPaymentEntity {
  id: string;
  order_id: string;
  status: string;
  amount: number;
  currency: string;
}

@Injectable()
export class RazorpayPaymentGatewayAdapter implements PaymentGatewayPort {
  private readonly logger = new Logger(RazorpayPaymentGatewayAdapter.name);
  private readonly apiBaseUrl = 'https://api.razorpay.com/v1';
  private readonly fetchTimeoutMs = 8000;
  private readonly circuitBreaker = new CircuitBreaker({
    name: 'RazorpayGateway',
    failureThreshold: 5,
    resetTimeoutMs: 30_000,
    timeoutMs: this.fetchTimeoutMs,
    slowCallDurationMs: 5_000,
    maxConcurrent: 25,
    halfOpenMaxCalls: 2,
    isFailure: (err) => !(err instanceof BadRequestException),
  });

  getPublicKeyId(): string | undefined {
    return process.env.RAZORPAY_KEY_ID?.trim() || undefined;
  }

  private getCredentials(): { keyId: string; keySecret: string } {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

    if (!keyId || !keySecret) {
      this.logger.error(
        'Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET environment variables',
      );
      throw new InternalServerErrorException(
        'Payment gateway credentials are not configured',
      );
    }

    return { keyId, keySecret };
  }

  private buildBasicAuthHeader(keyId: string, keySecret: string): string {
    return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;
  }

  async createOrder(
    input: CreatePaymentOrderInput,
  ): Promise<PaymentOrderResult> {
    const { keyId, keySecret } = this.getCredentials();
    const amountInSubunits = Math.round(input.amountInr * 100);
    const receipt = `cn_ver_${input.userId.slice(-8)}_${Date.now()}`;

    try {
      return await this.circuitBreaker.execute(async (signal) => {
        const response = await fetch(`${this.apiBaseUrl}/orders`, {
          method: 'POST',
          headers: {
            Authorization: this.buildBasicAuthHeader(keyId, keySecret),
            'Content-Type': 'application/json',
          },
          signal,
          body: JSON.stringify({
            amount: amountInSubunits,
            currency: input.currency,
            receipt,
            notes: {
              userId: input.userId,
              purpose: 'member_profile_verification',
            },
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          this.logger.error(
            `Razorpay order creation failed (${response.status}): ${errorText}`,
          );
          if (response.status >= 400 && response.status < 500) {
            throw new BadRequestException('Payment gateway rejected order request');
          }
          throw new ServiceUnavailableException(
            'Payment gateway temporarily unavailable',
          );
        }

        const order = (await response.json()) as RazorpayOrderResponse;
        const normalizedStatus: 'created' | 'pending' =
          order.status === 'created' ? 'created' : 'pending';

        this.logger.log(
          `Created Razorpay order ${order.id} for ₹${input.amountInr} ${order.currency} (User: ${input.userId})`,
        );

        return {
          gatewayOrderId: order.id,
          amountInr: input.amountInr,
          currency: order.currency,
          status: normalizedStatus,
          gatewayKeyId: keyId,
        };
      });
    } catch (err) {
      if (
        err instanceof CircuitBreakerOpenError ||
        err instanceof ConcurrencyLimitError ||
        err instanceof DependencyTimeoutError
      ) {
        this.logger.warn(`Razorpay createOrder fast-failed: ${err.message}`);
        throw new ServiceUnavailableException(
          'Payment gateway is temporarily busy or unavailable. Please retry shortly.',
        );
      }
      throw err;
    }
  }

  async verifyCheckoutSignature(
    input: CheckoutSignatureInput,
  ): Promise<CheckoutSignatureVerificationResult> {
    const { keyId, keySecret } = this.getCredentials();

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${input.gatewayOrderId}|${input.gatewayPaymentId}`)
      .digest('hex');

    const providedBuffer = Buffer.from(input.signature.trim(), 'utf8');
    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');

    const signatureValid =
      providedBuffer.length === expectedBuffer.length &&
      crypto.timingSafeEqual(providedBuffer, expectedBuffer);

    if (!signatureValid) {
      this.logger.warn(
        `Razorpay Checkout HMAC signature mismatch for order ${input.gatewayOrderId}`,
      );
      return { isValid: false };
    }

    return this.circuitBreaker.execute<CheckoutSignatureVerificationResult>(
      async (signal) => {
        const paymentRes = await fetch(
          `${this.apiBaseUrl}/payments/${encodeURIComponent(input.gatewayPaymentId)}`,
          {
            method: 'GET',
            headers: {
              Authorization: this.buildBasicAuthHeader(keyId, keySecret),
            },
            signal,
          },
        );

        if (paymentRes.ok) {
          const payment = (await paymentRes.json()) as RazorpayPaymentEntity;
          if (payment.order_id && payment.order_id !== input.gatewayOrderId) {
            this.logger.warn(
              `Payment ${input.gatewayPaymentId} belongs to different order ${payment.order_id}`,
            );
            return { isValid: false };
          }
          if (payment.status === 'failed') {
            return { isValid: true, status: 'failed' };
          }
        } else if (paymentRes.status >= 500) {
          throw new ServiceUnavailableException(
            `Razorpay payment lookup returned ${paymentRes.status}`,
          );
        }

        return { isValid: true, status: 'successful' };
      },
      (err) => {
        this.logger.warn(
          `Could not cross-check Razorpay payment entity; trusting verified HMAC signature: ${err instanceof Error ? err.message : String(err)}`,
        );
        return { isValid: true, status: 'successful' };
      },
    );
  }

  async fetchOrderPaymentStatus(
    gatewayOrderId: string,
  ): Promise<OrderPaymentLookupResult | null> {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keyId || !keySecret) {
      return null;
    }

    return this.circuitBreaker.execute<OrderPaymentLookupResult | null>(
      async (signal) => {
        const res = await fetch(
          `${this.apiBaseUrl}/orders/${encodeURIComponent(gatewayOrderId)}/payments`,
          {
            method: 'GET',
            headers: {
              Authorization: this.buildBasicAuthHeader(keyId, keySecret),
            },
            signal,
          },
        );
        if (!res.ok) {
          if (res.status >= 500) {
            throw new ServiceUnavailableException(
              `Razorpay order poll returned ${res.status}`,
            );
          }
          return null;
        }

        const data = (await res.json()) as { items?: RazorpayPaymentEntity[] };
        const items = Array.isArray(data.items) ? data.items : [];
        const captured = items.find(
          (p) => p.status === 'captured' || p.status === 'authorized',
        );
        if (captured) {
          return {
            gatewayOrderId,
            gatewayPaymentId: captured.id,
            status: 'successful',
          };
        }

        const failed = items.find((p) => p.status === 'failed');
        if (failed && items.every((p) => p.status === 'failed')) {
          return {
            gatewayOrderId,
            gatewayPaymentId: failed.id,
            status: 'failed',
          };
        }
        return null;
      },
      (err) => {
        this.logger.warn(
          `Unable to poll Razorpay order ${gatewayOrderId}: ${err instanceof Error ? err.message : String(err)}`,
        );
        return null;
      },
    );
  }

  async verifyWebhook(
    rawBody: string,
    signature: string,
  ): Promise<WebhookVerificationResult> {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();

    if (!webhookSecret || !signature) {
      this.logger.warn(
        'Webhook verification failed: missing webhook secret or signature header',
      );
      return { isValid: false };
    }

    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    const signatureBuffer = Buffer.from(signature, 'utf8');
    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');

    const isValid =
      signatureBuffer.length === expectedBuffer.length &&
      crypto.timingSafeEqual(signatureBuffer, expectedBuffer);

    if (!isValid) {
      this.logger.warn('Webhook HMAC-SHA256 signature mismatch');
      return { isValid: false };
    }

    try {
      const parsed = JSON.parse(rawBody) as {
        event?: string;
        payload?: {
          payment?: { entity?: { id?: string; order_id?: string } };
          order?: { entity?: { id?: string } };
        };
      };

      const payment = parsed.payload?.payment?.entity;
      const order = parsed.payload?.order?.entity;
      const isSuccessEvent =
        parsed.event === 'payment.captured' || parsed.event === 'order.paid';

      return {
        isValid: true,
        gatewayOrderId: payment?.order_id || order?.id,
        gatewayPaymentId: payment?.id,
        eventType: parsed.event,
        status: isSuccessEvent ? 'successful' : 'failed',
      };
    } catch (error) {
      this.logger.warn(
        `Failed to parse verified webhook payload: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
      );
      return { isValid: false };
    }
  }
}
