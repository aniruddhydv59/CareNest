export interface CreatePaymentOrderInput {
  userId: string;
  amountInr: number; // Exactly 50 INR for Member Profile Verification
  currency: 'INR';
  idempotencyKey: string;
  notes?: Record<string, string>;
}

export interface PaymentOrderResult {
  gatewayOrderId: string;
  amountInr: number;
  currency: string;
  status: 'created' | 'pending';
}

export interface WebhookVerificationResult {
  isValid: boolean;
  gatewayOrderId?: string;
  gatewayPaymentId?: string;
  eventType?: string;
  status?: 'successful' | 'failed';
}

export interface PaymentGatewayPort {
  /**
   * Creates a payment order with the client-owned Razorpay gateway.
   */
  createOrder(input: CreatePaymentOrderInput): Promise<PaymentOrderResult>;

  /**
   * Cryptographically verifies the incoming gateway webhook signature.
   */
  verifyWebhook(rawBody: string, signature: string): Promise<WebhookVerificationResult>;
}

export const PAYMENT_GATEWAY_PORT = Symbol('PAYMENT_GATEWAY_PORT');
