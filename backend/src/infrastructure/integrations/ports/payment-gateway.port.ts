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
  gatewayKeyId?: string;
}

export interface WebhookVerificationResult {
  isValid: boolean;
  gatewayOrderId?: string;
  gatewayPaymentId?: string;
  eventType?: string;
  status?: 'successful' | 'failed';
}

export interface CheckoutSignatureInput {
  gatewayOrderId: string;
  gatewayPaymentId: string;
  signature: string;
}

export interface CheckoutSignatureVerificationResult {
  isValid: boolean;
  status?: 'successful' | 'failed';
}

export interface OrderPaymentLookupResult {
  gatewayOrderId: string;
  gatewayPaymentId?: string;
  status?: 'successful' | 'failed';
}

export interface PaymentGatewayPort {
  /**
   * Returns the public Razorpay Key ID safe to expose to the checkout client.
   */
  getPublicKeyId?(): string | undefined;

  /**
   * Creates a payment order with the client-owned Razorpay gateway.
   */
  createOrder(input: CreatePaymentOrderInput): Promise<PaymentOrderResult>;

  /**
   * Cryptographically verifies the Razorpay Checkout client callback signature (order_id|payment_id).
   */
  verifyCheckoutSignature?(
    input: CheckoutSignatureInput,
  ): Promise<CheckoutSignatureVerificationResult>;

  /**
   * Fetches latest captured/failed payment status for a pending Razorpay order (used as webhook fallback).
   */
  fetchOrderPaymentStatus?(gatewayOrderId: string): Promise<OrderPaymentLookupResult | null>;

  /**
   * Cryptographically verifies the incoming gateway webhook signature.
   */
  verifyWebhook(rawBody: string, signature: string): Promise<WebhookVerificationResult>;
}

export const PAYMENT_GATEWAY_PORT = Symbol('PAYMENT_GATEWAY_PORT');
