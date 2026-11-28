import {
  Injectable,
  Inject,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  MemberVerification,
  MemberVerificationDocument,
} from './schemas/member-verification.schema';
import {
  PaymentOrder,
  PaymentOrderDocument,
} from './schemas/payment-order.schema';
import {
  PAYMENT_GATEWAY_PORT,
  PaymentGatewayPort,
} from '../../infrastructure/integrations/ports/payment-gateway.port';
import { CitizensService } from '../citizens/citizens.service';
import { User, UserDocument } from '../auth/schemas/user.schema';

@Injectable()
export class VerificationService {
  private readonly logger = new Logger(VerificationService.name);

  constructor(
    @InjectModel(MemberVerification.name)
    private readonly verificationModel: Model<MemberVerificationDocument>,
    @InjectModel(PaymentOrder.name)
    private readonly orderModel: Model<PaymentOrderDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    @Inject(PAYMENT_GATEWAY_PORT)
    private readonly paymentGateway: PaymentGatewayPort,
    private readonly citizensService: CitizensService,
  ) {}

  /**
   * Retrieves or initializes member verification status with remaining days countdown
   */
  async getVerificationStatus(userId: string) {
    const userObjectId = new Types.ObjectId(userId);
    let verif = await this.verificationModel.findOne({ citizenUserId: userObjectId });

    if (!verif) {
      verif = await this.verificationModel.create({
        citizenUserId: userObjectId,
        status: 'not_started',
        paymentStatus: 'not_started',
      });
    }

    let remainingDays: number | null = null;
    let isExpired = false;

    if (verif.deadlineAt) {
      const diffMs = new Date(verif.deadlineAt).getTime() - Date.now();
      remainingDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      if (remainingDays < 0) {
        remainingDays = 0;
        isExpired = true;
      }
    }

    return {
      status: isExpired ? 'expired' : verif.status,
      paymentStatus: verif.paymentStatus,
      paidAt: verif.paidAt,
      deadlineAt: verif.deadlineAt,
      remainingDays,
      receiptReference: verif.receiptReference,
      attemptCount: verif.attemptCount,
      fixedFeeInr: 50,
      feePurpose: 'One-time Member Profile Verification',
    };
  }

  /**
   * Initiates ₹50 verification payment order with duplicate attempt locking
   */
  async createPaymentOrder(userId: string, idempotencyKey: string) {
    const userObjectId = new Types.ObjectId(userId);

    // 1. Check profile readiness: Must have 7/7 complete fields
    const { readiness } = await this.citizensService.getProfile(userId);
    if (!readiness.isReady) {
      throw new BadRequestException(
        `Profile is incomplete (${readiness.completedCount}/7 fields). All 7 required fields must be filled before Member Profile Verification payment.`,
      );
    }

    // 2. Check current verification state for duplicate attempts
    let verif = await this.verificationModel.findOne({ citizenUserId: userObjectId });
    if (!verif) {
      verif = await this.verificationModel.create({
        citizenUserId: userObjectId,
        status: 'not_started',
        paymentStatus: 'not_started',
      });
    }

    if (verif.paymentStatus === 'payment_successful') {
      throw new ConflictException(
        'Member Profile Verification fee of ₹50 has already been paid for this citizen account.',
      );
    }

    if (verif.paymentStatus === 'payment_pending' && verif.activePaymentOrderId) {
      const activeOrder = await this.orderModel.findById(verif.activePaymentOrderId);
      if (activeOrder && activeOrder.status === 'pending') {
        throw new ConflictException(
          'A verification payment order is already pending. Please complete payment using existing order.',
        );
      }
    }

    // 3. Create Gateway Order via PaymentGatewayPort
    const gatewayOrder = await this.paymentGateway.createOrder({
      userId,
      amountInr: 50,
      currency: 'INR',
      idempotencyKey,
    });

    // 4. Record PaymentOrder
    const order = await this.orderModel.create({
      citizenUserId: userObjectId,
      purpose: 'member_profile_verification',
      amountInr: 50,
      currency: 'INR',
      status: 'pending',
      idempotencyKey,
      gatewayOrderId: gatewayOrder.gatewayOrderId,
    });

    // 5. Update Verification record to payment_pending
    await this.verificationModel.findByIdAndUpdate(verif._id, {
      status: 'payment_pending',
      paymentStatus: 'payment_pending',
      activePaymentOrderId: order._id,
      attemptCount: verif.attemptCount + 1,
    });

    return {
      orderId: order._id.toString(),
      gatewayOrderId: gatewayOrder.gatewayOrderId,
      amountInr: 50,
      currency: 'INR',
      status: 'pending',
      purpose: 'CareNest Member Profile Verification',
    };
  }

  /**
   * Processes server-verified Razorpay payment webhook
   * STRICT RULE: 30-day deadline is computed strictly on the server from verified paidAt
   */
  async handlePaymentWebhook(rawBody: string, signature: string) {
    const verified = await this.paymentGateway.verifyWebhook(rawBody, signature);
    if (!verified.isValid) {
      throw new BadRequestException('Invalid or forged payment gateway webhook signature');
    }

    if (!verified.gatewayOrderId) {
      return { received: true, ignored: true };
    }

    const order = await this.orderModel.findOne({ gatewayOrderId: verified.gatewayOrderId });
    if (!order) {
      this.logger.warn(`[WEBHOOK] Order ${verified.gatewayOrderId} not found in database`);
      return { received: true, ignored: true };
    }

    // Idempotent: If already processed, return immediately
    if (order.status === 'successful') {
      return { received: true, alreadyProcessed: true };
    }

    const now = new Date();

    if (verified.status === 'successful') {
      const receiptNumber = `REC-CN-${Date.now().toString().slice(-6)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

      // Update Order
      await this.orderModel.findByIdAndUpdate(order._id, {
        status: 'successful',
        gatewayPaymentId: verified.gatewayPaymentId,
        receiptNumber,
        verifiedVia: 'webhook',
        paidAt: now,
      });

      // Compute 30-day verification deadline strictly on server
      const deadlineAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

      // Transition MemberVerification to under_review
      await this.verificationModel.findOneAndUpdate(
        { citizenUserId: order.citizenUserId },
        {
          status: 'under_review',
          paymentStatus: 'payment_successful',
          receiptReference: receiptNumber,
          paidAt: now,
          deadlineAt,
        },
      );

      this.logger.log(
        `[VERIFICATION_PAYMENT] Verified ₹50 payment for User ${order.citizenUserId}. Receipt: ${receiptNumber}, Deadline: ${deadlineAt.toISOString()}`,
      );
    } else {
      await this.orderModel.findByIdAndUpdate(order._id, {
        status: 'failed',
        verifiedVia: 'webhook',
      });
      await this.verificationModel.findOneAndUpdate(
        { citizenUserId: order.citizenUserId },
        { paymentStatus: 'payment_failed' },
      );
    }

    return { received: true, status: verified.status };
  }

  /**
   * Retrieves official printable payment receipt
   */
  async getReceipt(userId: string) {
    const userObjectId = new Types.ObjectId(userId);
    const verif = await this.verificationModel.findOne({ citizenUserId: userObjectId });

    if (!verif || verif.paymentStatus !== 'payment_successful' || !verif.paidAt) {
      throw new NotFoundException(
        'No successful Member Profile Verification payment receipt available for this account.',
      );
    }

    const user = await this.userModel.findById(userObjectId);
    const { profile } = await this.citizensService.getProfile(userId);

    return {
      receiptNumber: verif.receiptReference,
      transactionDate: verif.paidAt,
      amountInr: 50.0,
      currency: 'INR',
      feePurpose: 'One-time Member Profile Verification',
      verificationDeadlineAt: verif.deadlineAt,
      payerDetails: {
        fullName: profile.fullName || user?.displayName,
        mobileNumber: user?.mobileNumber,
        state: profile.stateLabel,
        district: profile.districtLabel,
      },
      disclosures: [
        'This receipt confirms payment of the one-time ₹50.00 Member Profile Verification fee only.',
        'This fee is strictly separate from any insurance premiums.',
        'Payment of this fee does not guarantee insurance underwriting approval, policy issuance, or insurance card issuance.',
        'CareNest is an independent assistance platform and is not affiliated with any government or regulatory body.',
      ],
    };
  }
}
