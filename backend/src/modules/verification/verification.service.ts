import {
  Injectable,
  Inject,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ServiceUnavailableException,
  Optional,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { randomBytes } from 'crypto';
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
import {
  PlatformSettings,
  PlatformSettingsDocument,
} from '../super-admin/schemas/platform-settings.schema';
import { ConfirmPaymentDto } from './dto/create-payment-order.dto';

@Injectable()
export class VerificationService {
  private readonly logger = new Logger(VerificationService.name);

  private static readonly DEFAULT_DAILY_PAYMENT_USER_LIMIT = 500;
  private static readonly DAILY_PAYMENT_WINDOW_MS = 24 * 60 * 60 * 1000;
  private static readonly SERVER_BUSY_MESSAGE =
    'Server is currently busy due to high daily payment volume (500 users/day limit reached). Please try again after 24 hours.';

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
    @Optional()
    @InjectModel(PlatformSettings.name)
    private readonly platformSettingsModel?: Model<PlatformSettingsDocument>,
  ) {}

  private getDailyPaymentUserLimit(): number {
    const raw = Number(process.env.DAILY_PAYMENT_USER_LIMIT || '');
    return Number.isFinite(raw) && raw > 0
      ? Math.floor(raw)
      : VerificationService.DEFAULT_DAILY_PAYMENT_USER_LIMIT;
  }

  private async getPlatformPaymentConfig(): Promise<{
    dailyPaymentUserLimit: number;
    paymentsEnabled: boolean;
  }> {
    const fallbackLimit = this.getDailyPaymentUserLimit();
    if (!this.platformSettingsModel) {
      return { dailyPaymentUserLimit: fallbackLimit, paymentsEnabled: true };
    }

    const doc = await this.platformSettingsModel
      .findOne({ key: 'default' })
      .select('dailyPaymentUserLimit paymentsEnabled')
      .lean()
      .exec();

    const dailyPaymentUserLimit =
      typeof doc?.dailyPaymentUserLimit === 'number' &&
      Number.isFinite(doc.dailyPaymentUserLimit) &&
      doc.dailyPaymentUserLimit >= 0
        ? Math.floor(doc.dailyPaymentUserLimit)
        : fallbackLimit;

    const paymentsEnabled =
      typeof doc?.paymentsEnabled === 'boolean' ? doc.paymentsEnabled : true;

    return { dailyPaymentUserLimit, paymentsEnabled };
  }

  private async getDailyPaymentCapacity(currentPaymentStatus?: string): Promise<{
    dailyPaymentLimit: number;
    dailyPaidUsersCount: number;
    paymentsEnabled: boolean;
    paymentLimitReached: boolean;
    paymentBlockedMessage: string | null;
  }> {
    const [{ dailyPaymentUserLimit, paymentsEnabled }, dailyPaidUsersCount] =
      await Promise.all([
        this.getPlatformPaymentConfig(),
        typeof this.verificationModel.countDocuments === 'function'
          ? this.verificationModel.countDocuments({
              paymentStatus: 'payment_successful',
              paidAt: {
                $gte: new Date(
                  Date.now() - VerificationService.DAILY_PAYMENT_WINDOW_MS,
                ),
              },
            })
          : Promise.resolve(0),
      ]);

    const isAlreadyPaid = currentPaymentStatus === 'payment_successful';
    const pausedBlocked = !isAlreadyPaid && !paymentsEnabled;
    const limitBlocked =
      !isAlreadyPaid &&
      dailyPaymentUserLimit > 0 &&
      dailyPaidUsersCount >= dailyPaymentUserLimit;
    const paymentLimitReached = pausedBlocked || limitBlocked;

    let paymentBlockedMessage: string | null = null;
    if (pausedBlocked) {
      paymentBlockedMessage =
        'Server is currently busy. Payments are temporarily paused. Please try again after 24 hours.';
    } else if (limitBlocked) {
      paymentBlockedMessage = `Server is currently busy due to high daily payment volume (${dailyPaymentUserLimit} users/day limit reached). Please try again after 24 hours.`;
    }

    return {
      dailyPaymentLimit: dailyPaymentUserLimit,
      dailyPaidUsersCount,
      paymentsEnabled,
      paymentLimitReached,
      paymentBlockedMessage,
    };
  }

  async getPaymentLimitSettings() {
    const capacity = await this.getDailyPaymentCapacity();
    return {
      dailyPaymentUserLimit: capacity.dailyPaymentLimit,
      paymentsEnabled: capacity.paymentsEnabled,
      dailyPaidUsersCount: capacity.dailyPaidUsersCount,
    };
  }

  async updatePaymentLimitSettings(dto: {
    dailyPaymentUserLimit?: number;
    paymentsEnabled?: boolean;
  }) {
    if (!this.platformSettingsModel) {
      throw new ServiceUnavailableException('Platform settings store unavailable.');
    }

    const update: Record<string, unknown> = {};
    if (typeof dto.dailyPaymentUserLimit === 'number') {
      update.dailyPaymentUserLimit = Math.max(
        0,
        Math.min(1_000_000, Math.floor(dto.dailyPaymentUserLimit)),
      );
    }
    if (typeof dto.paymentsEnabled === 'boolean') {
      update.paymentsEnabled = dto.paymentsEnabled;
    }

    await this.platformSettingsModel.findOneAndUpdate(
      { key: 'default' },
      { $set: update, $setOnInsert: { key: 'default' } },
      { upsert: true, new: true },
    );

    return this.getPaymentLimitSettings();
  }

  private async getMemberFeeBreakdown(userId: string): Promise<{
    familyMembersCount: number;
    totalMembersCount: number;
    perMemberFeeInr: number;
    totalFeeInr: number;
  }> {
    const members =
      typeof this.citizensService.getFamilyMembers === 'function'
        ? await this.citizensService.getFamilyMembers(userId).catch(() => [])
        : [];
    const familyMembersCount = Array.isArray(members) ? members.length : 0;
    const totalMembersCount = 1 + familyMembersCount;
    const perMemberFeeInr = 50;
    return {
      familyMembersCount,
      totalMembersCount,
      perMemberFeeInr,
      totalFeeInr: totalMembersCount * perMemberFeeInr,
    };
  }

  private computeVerificationSnapshot(
    verif: MemberVerificationDocument,
    feeBreakdown?: {
      familyMembersCount: number;
      totalMembersCount: number;
      perMemberFeeInr: number;
      totalFeeInr: number;
    },
  ) {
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

    const fee = feeBreakdown ?? {
      familyMembersCount: 0,
      totalMembersCount: 1,
      perMemberFeeInr: 50,
      totalFeeInr: 50,
    };

    const isTerminal = verif.status === 'verified' || verif.status === 'rejected';
    const storedPaidInr = typeof verif.paidAmountInr === 'number' ? verif.paidAmountInr : 0;
    const paidAmountInr =
      verif.paymentStatus === 'payment_successful'
        ? Math.max(storedPaidInr, fee.totalFeeInr)
        : storedPaidInr;
    const verifiedMembersCount = Math.min(
      fee.totalMembersCount,
      Math.floor(paidAmountInr / fee.perMemberFeeInr),
    );
    const remainingMembersCount = Math.max(0, fee.totalMembersCount - verifiedMembersCount);
    const remainingFeeInr = Math.max(0, fee.totalFeeInr - paidAmountInr);

    return {
      status: isExpired && !isTerminal ? 'expired' : verif.status,
      paymentStatus: verif.paymentStatus,
      paidAt: verif.paidAt,
      deadlineAt: verif.deadlineAt,
      remainingDays,
      receiptReference: verif.receiptReference,
      insuranceCardId: verif.insuranceCardId ?? null,
      insuranceIssuedAt: verif.insuranceIssuedAt ?? null,
      insuranceValidUntil: verif.insuranceValidUntil ?? null,
      attemptCount: verif.attemptCount,
      manualUtrNumber: verif.manualUtrNumber ?? null,
      utrSubmittedAt: verif.utrSubmittedAt ?? null,
      paymentMethod: verif.paymentMethod ?? null,
      rejectionReason: verif.rejectionReason ?? null,
      familyMembersCount: fee.familyMembersCount,
      totalMembersCount: fee.totalMembersCount,
      perMemberFeeInr: fee.perMemberFeeInr,
      totalFeeInr: fee.totalFeeInr,
      fixedFeeInr: fee.totalFeeInr,
      paidAmountInr,
      verifiedMembersCount,
      remainingMembersCount,
      remainingFeeInr,
      feePurpose: 'One-time Member Profile Verification',
    };
  }

  /**
   * Shared idempotent finalization used by webhooks, checkout signature confirmation, and status polling.
   * STRICT RULE: 30-day deadline is computed strictly on the server from verified paidAt.
   */
  private async finalizeOrderPayment(params: {
    order: PaymentOrderDocument;
    status: 'successful' | 'failed';
    gatewayPaymentId?: string;
    verifiedVia: 'webhook' | 'signature' | 'gateway_poll';
  }) {
    const { order, status, gatewayPaymentId, verifiedVia } = params;
    const now = new Date();

    if (status === 'successful') {
      const receiptNumber =
        order.receiptNumber ||
        `REC-CN-${Date.now().toString().slice(-6)}-${randomBytes(3).toString('hex').toUpperCase()}`;

      await this.orderModel.findByIdAndUpdate(order._id, {
        status: 'successful',
        gatewayPaymentId: gatewayPaymentId || order.gatewayPaymentId || null,
        receiptNumber,
        verifiedVia,
        paidAt: now,
      });

      const deadlineAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const existingVerif = await this.verificationModel.findOne({
        citizenUserId: order.citizenUserId,
      });
      const insuranceCardId =
        existingVerif?.insuranceCardId || this.generateInsuranceCardId(now);
      const insuranceIssuedAt = existingVerif?.insuranceIssuedAt || now;
      const insuranceValidUntil =
        existingVerif?.insuranceValidUntil || this.computeTwoYearValidity(insuranceIssuedAt);

      await this.verificationModel.findOneAndUpdate(
        { citizenUserId: order.citizenUserId },
        {
          status: 'under_review',
          paymentStatus: 'payment_successful',
          receiptReference: receiptNumber,
          paidAt: now,
          deadlineAt,
          insuranceCardId,
          insuranceIssuedAt,
          insuranceValidUntil,
        },
      );

      this.logger.log(
        `[VERIFICATION_PAYMENT] Verified ₹50 payment (${verifiedVia}) for User ${order.citizenUserId}. Receipt: ${receiptNumber}, Deadline: ${deadlineAt.toISOString()}`,
      );

      return { receiptNumber, paidAt: now, deadlineAt };
    }

    await this.orderModel.findByIdAndUpdate(order._id, {
      status: 'failed',
      gatewayPaymentId: gatewayPaymentId || order.gatewayPaymentId || null,
      verifiedVia,
    });
    await this.verificationModel.findOneAndUpdate(
      { citizenUserId: order.citizenUserId },
      { paymentStatus: 'payment_failed' },
    );

    return null;
  }

  /**
   * Retrieves or initializes member verification status with remaining days countdown.
   * When payment_pending has an active order, reconciles captured gateway payments and exposes
   * activeOrder so the citizen can resume Razorpay Checkout without duplicate order errors.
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

    let activeOrderPayload:
      | {
          orderId: string;
          gatewayOrderId: string;
          gatewayKeyId?: string;
          amountInr: number;
          currency: string;
        }
      | undefined;

    if (verif.paymentStatus === 'payment_pending' && verif.activePaymentOrderId) {
      const activeOrder = await this.orderModel.findById(verif.activePaymentOrderId);
      if (activeOrder && activeOrder.status === 'pending' && activeOrder.gatewayOrderId) {
        const lookup = await this.paymentGateway.fetchOrderPaymentStatus?.(
          activeOrder.gatewayOrderId,
        );

        if (lookup?.status === 'successful') {
          const finalized = await this.finalizeOrderPayment({
            order: activeOrder,
            status: 'successful',
            gatewayPaymentId: lookup.gatewayPaymentId,
            verifiedVia: 'gateway_poll',
          });
          const feeBreakdown = await this.getMemberFeeBreakdown(userId);
          return {
            status: 'under_review',
            paymentStatus: 'payment_successful',
            paidAt: finalized?.paidAt,
            deadlineAt: finalized?.deadlineAt,
            remainingDays: 30,
            receiptReference: finalized?.receiptNumber,
            attemptCount: verif.attemptCount,
            manualUtrNumber: verif.manualUtrNumber ?? null,
            utrSubmittedAt: verif.utrSubmittedAt ?? null,
            paymentMethod: verif.paymentMethod ?? null,
            rejectionReason: verif.rejectionReason ?? null,
            familyMembersCount: feeBreakdown.familyMembersCount,
            totalMembersCount: feeBreakdown.totalMembersCount,
            perMemberFeeInr: feeBreakdown.perMemberFeeInr,
            totalFeeInr: feeBreakdown.totalFeeInr,
            fixedFeeInr: feeBreakdown.totalFeeInr,
            feePurpose: 'One-time Member Profile Verification',
          };
        }

        if (lookup?.status === 'failed') {
          await this.finalizeOrderPayment({
            order: activeOrder,
            status: 'failed',
            gatewayPaymentId: lookup.gatewayPaymentId,
            verifiedVia: 'gateway_poll',
          });
          return {
            ...this.computeVerificationSnapshot(verif),
            paymentStatus: 'payment_failed',
          };
        }

        activeOrderPayload = {
          orderId: activeOrder._id.toString(),
          gatewayOrderId: activeOrder.gatewayOrderId,
          gatewayKeyId: this.paymentGateway.getPublicKeyId?.(),
          amountInr: activeOrder.amountInr,
          currency: activeOrder.currency,
        };
      }
    }

    const [feeBreakdown, dailyCapacity] = await Promise.all([
      this.getMemberFeeBreakdown(userId),
      this.getDailyPaymentCapacity(verif.paymentStatus),
    ]);
    return {
      ...this.computeVerificationSnapshot(verif, feeBreakdown),
      ...dailyCapacity,
      ...(activeOrderPayload ? { activeOrder: activeOrderPayload } : {}),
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

    const dailyCapacity = await this.getDailyPaymentCapacity(verif.paymentStatus);
    if (dailyCapacity.paymentLimitReached) {
      throw new ServiceUnavailableException(
        dailyCapacity.paymentBlockedMessage ?? VerificationService.SERVER_BUSY_MESSAGE,
      );
    }

    return this.createOrReuseOrder(userId, userObjectId, verif, idempotencyKey);
  }

  /**
   * Submits a manual 12-24 char UPI UTR / Transaction ID from the static Razorpay QR flow.
   */
  async submitManualUtr(userId: string, utrNumber: string) {
    const userObjectId = new Types.ObjectId(userId);
    const normalizedUtr = utrNumber.trim();

    const { readiness } = await this.citizensService.getProfile(userId);
    if (!readiness.isReady) {
      throw new BadRequestException(
        `Profile is incomplete (${readiness.completedCount}/7 fields). All 7 required fields must be filled before Member Profile Verification payment.`,
      );
    }

    const existing = await this.verificationModel.findOne({ citizenUserId: userObjectId });
    if (existing?.paymentStatus === 'payment_successful') {
      throw new ConflictException(
        'Member Profile Verification fee of ₹50 has already been paid for this citizen account.',
      );
    }

    const duplicateUtr = await this.verificationModel
      .findOne({
        manualUtrNumber: normalizedUtr,
        citizenUserId: { $ne: userObjectId },
      })
      .lean()
      .exec();

    if (duplicateUtr) {
      throw new ConflictException(
        'This UTR / Transaction ID has already been submitted by another account.',
      );
    }

    const now = new Date();
    const updated = await this.verificationModel.findOneAndUpdate(
      { citizenUserId: userObjectId },
      {
        $set: {
          status: 'payment_pending',
          paymentStatus: 'payment_pending',
          paymentMethod: 'upi_qr',
          manualUtrNumber: normalizedUtr,
          utrSubmittedAt: now,
          rejectionReason: null,
        },
        $inc: { attemptCount: 1 },
      },
      { upsert: true, new: true },
    );

    this.logger.log(
      `[VERIFICATION_UTR] Citizen ${userId} submitted manual UPI UTR ${normalizedUtr} for ₹50 verification.`,
    );

    const feeBreakdown = await this.getMemberFeeBreakdown(userId);
    return this.computeVerificationSnapshot(updated, feeBreakdown);
  }

  /**
   * Lists manual UPI QR UTR submissions for Super Admin verification.
   */
  async listUtrPayments() {
    const verifs = await this.verificationModel
      .find({ paymentMethod: 'upi_qr', manualUtrNumber: { $ne: null } })
      .sort({ utrSubmittedAt: -1, updatedAt: -1 })
      .limit(100)
      .lean()
      .exec();

    const userIds = verifs.map((v) => v.citizenUserId);
    const users = await this.userModel
      .find({ _id: { $in: userIds } })
      .select('displayName mobileNumber')
      .lean()
      .exec();
    const userMap = new Map(users.map((u) => [u._id.toString(), u]));

    return verifs.map((v) => {
      const user = userMap.get(v.citizenUserId.toString());
      return {
        citizenUserId: v.citizenUserId.toString(),
        displayName: user?.displayName || 'Citizen',
        mobileNumber: user?.mobileNumber || '',
        manualUtrNumber: v.manualUtrNumber,
        utrSubmittedAt: v.utrSubmittedAt,
        paymentStatus: v.paymentStatus,
        receiptReference: v.receiptReference,
        rejectionReason: v.rejectionReason,
      };
    });
  }

  /**
   * Approves or rejects a citizen's manual UPI QR UTR submission.
   */
  async verifyManualUtr(
    citizenUserId: string,
    decision: 'approved' | 'rejected',
    reason?: string,
  ) {
    if (!Types.ObjectId.isValid(citizenUserId)) {
      throw new NotFoundException('Citizen verification record not found');
    }

    const verif = await this.verificationModel.findOne({
      citizenUserId: new Types.ObjectId(citizenUserId),
      paymentMethod: 'upi_qr',
    });

    if (!verif || !verif.manualUtrNumber) {
      throw new NotFoundException('No manual UPI UTR submission found for this citizen');
    }

    if (verif.paymentStatus === 'payment_successful' || verif.status === 'verified') {
      throw new ConflictException(
        'Verification payment is already completed and cannot be modified.',
      );
    }

    if (decision === 'approved') {
      const now = new Date();
      const deadlineAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const receiptReference =
        verif.receiptReference ||
        `REC-UTR-${Date.now().toString().slice(-6)}-${randomBytes(3).toString('hex').toUpperCase()}`;

      verif.status = 'under_review';
      verif.paymentStatus = 'payment_successful';
      verif.receiptReference = receiptReference;
      verif.paidAt = now;
      verif.deadlineAt = deadlineAt;
      verif.rejectionReason = null;
      if (!verif.insuranceCardId) {
        verif.insuranceCardId = this.generateInsuranceCardId(now);
        verif.insuranceIssuedAt = now;
        verif.insuranceValidUntil = this.computeTwoYearValidity(now);
      }
      await verif.save();

      this.logger.log(
        `[VERIFICATION_UTR] Approved manual UTR ${verif.manualUtrNumber} for User ${citizenUserId}. Receipt: ${receiptReference}`,
      );
      return this.computeVerificationSnapshot(verif);
    }

    verif.status = 'rejected';
    verif.paymentStatus = 'payment_failed';
    verif.rejectionReason = reason?.trim() || 'UPI UTR could not be matched in Razorpay settlements.';
    await verif.save();

    this.logger.log(
      `[VERIFICATION_UTR] Rejected manual UTR ${verif.manualUtrNumber} for User ${citizenUserId}.`,
    );
    return this.computeVerificationSnapshot(verif);
  }

  private async createOrReuseOrder(
    userId: string,
    userObjectId: Types.ObjectId,
    verif: MemberVerificationDocument,
    idempotencyKey: string,
  ) {
    const existingByKey = await this.orderModel.findOne({ idempotencyKey });
    if (existingByKey) {
      if (existingByKey.citizenUserId.toString() !== userId) {
        throw new ConflictException('Idempotency key already used by another request.');
      }
      if (existingByKey.status === 'pending') {
        const feeBreakdown = await this.getMemberFeeBreakdown(userId);
        return {
          orderId: existingByKey._id.toString(),
          gatewayOrderId: existingByKey.gatewayOrderId,
          gatewayKeyId: this.paymentGateway.getPublicKeyId?.(),
          amountInr: existingByKey.amountInr,
          currency: existingByKey.currency,
          ...feeBreakdown,
          status: 'payment_pending',
          reused: true,
        };
      }
      throw new ConflictException(
        'This idempotency key has already been finalized. Please initiate a new payment request.',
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

    const feeBreakdown = await this.getMemberFeeBreakdown(userId);

    // 3. Create Gateway Order via PaymentGatewayPort
    const gatewayOrder = await this.paymentGateway.createOrder({
      userId,
      amountInr: feeBreakdown.totalFeeInr,
      currency: 'INR',
      idempotencyKey,
    });

    // 4. Record PaymentOrder
    const order = await this.orderModel.create({
      citizenUserId: userObjectId,
      purpose: 'member_profile_verification',
      amountInr: feeBreakdown.totalFeeInr,
      currency: 'INR',
      status: 'pending',
      idempotencyKey,
      gatewayOrderId: gatewayOrder.gatewayOrderId,
    });

    // 5. Update Verification record to payment_pending
    await this.verificationModel.findByIdAndUpdate(verif._id, {
      status: 'payment_pending',
      paymentStatus: 'payment_pending',
      paymentMethod: 'razorpay_checkout',
      activePaymentOrderId: order._id,
      attemptCount: verif.attemptCount + 1,
    });

    return {
      orderId: order._id.toString(),
      gatewayOrderId: gatewayOrder.gatewayOrderId,
      gatewayKeyId: gatewayOrder.gatewayKeyId ?? this.paymentGateway.getPublicKeyId?.(),
      amountInr: feeBreakdown.totalFeeInr,
      perMemberFeeInr: feeBreakdown.perMemberFeeInr,
      familyMembersCount: feeBreakdown.familyMembersCount,
      totalMembersCount: feeBreakdown.totalMembersCount,
      currency: 'INR',
      status: 'pending',
      purpose: 'Swasth Bharat Yojna Member Profile Verification',
    };
  }

  /**
   * Verifies Razorpay Checkout callback signature synchronously so localhost & instant UX succeed cleanly.
   */
  async confirmPayment(userId: string, dto: ConfirmPaymentDto) {
    const userObjectId = new Types.ObjectId(userId);
    const order = await this.orderModel.findOne({
      citizenUserId: userObjectId,
      gatewayOrderId: dto.gatewayOrderId,
    });

    if (!order) {
      throw new NotFoundException('Payment order not found for this citizen account.');
    }

    if (order.status === 'successful') {
      return this.getVerificationStatus(userId);
    }

    if (!this.paymentGateway.verifyCheckoutSignature) {
      throw new BadRequestException('Payment signature verification is not supported.');
    }

    const verified = await this.paymentGateway.verifyCheckoutSignature({
      gatewayOrderId: dto.gatewayOrderId,
      gatewayPaymentId: dto.gatewayPaymentId,
      signature: dto.signature,
    });

    if (!verified.isValid) {
      throw new BadRequestException('Invalid Razorpay payment signature.');
    }

    await this.finalizeOrderPayment({
      order,
      status: verified.status === 'failed' ? 'failed' : 'successful',
      gatewayPaymentId: dto.gatewayPaymentId,
      verifiedVia: 'signature',
    });

    return this.getVerificationStatus(userId);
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

    const order = verified.gatewayOrderId
      ? await this.orderModel.findOne({ gatewayOrderId: verified.gatewayOrderId })
      : null;

    if (!order) {
      if (verified.status === 'successful') {
        const autoMatched = await this.tryAutoVerifyPaymentPageWebhook(rawBody, verified.gatewayPaymentId);
        if (autoMatched) {
          return autoMatched;
        }
      }
      this.logger.warn(`[WEBHOOK] Order ${verified.gatewayOrderId || 'unknown'} not found in database`);
      return { received: true, ignored: true };
    }

    // Idempotent: If already processed, return immediately
    if (order.status === 'successful') {
      return { received: true, alreadyProcessed: true };
    }

    await this.finalizeOrderPayment({
      order,
      status: verified.status === 'successful' ? 'successful' : 'failed',
      gatewayPaymentId: verified.gatewayPaymentId,
      verifiedVia: 'webhook',
    });

    return { received: true, status: verified.status };
  }

  private async tryAutoVerifyPaymentPageWebhook(
    rawBody: string,
    gatewayPaymentId?: string,
  ): Promise<{ received: true; status: 'successful'; autoVerified: true } | null> {
    try {
      const parsed = JSON.parse(rawBody) as {
        payload?: {
          payment?: {
            entity?: {
              id?: string;
              amount?: number;
              currency?: string;
              contact?: string;
              acquirer_data?: { rrn?: string };
            };
          };
        };
      };

      const entity = parsed?.payload?.payment?.entity;
      if (!entity || entity.currency !== 'INR' || Number(entity.amount || 0) < 5000) {
        return null;
      }

      const payId = (entity.id || gatewayPaymentId || '').trim();
      const rrn = (entity.acquirer_data?.rrn || '').trim();
      const refCandidates = [payId, rrn].filter(Boolean);

      let verif: MemberVerificationDocument | null = null;
      if (refCandidates.length > 0) {
        verif = await this.verificationModel.findOne({
          manualUtrNumber: { $in: refCandidates },
        });
      }

      let citizenUserId = verif?.citizenUserId;
      if (!citizenUserId && entity.contact) {
        const digits = String(entity.contact).replace(/\D/g, '');
        const match = digits.match(/^(?:91)?([6-9]\d{9})$/);
        if (match) {
          const citizen = await this.userModel
            .findOne({ role: 'citizen', mobileNumber: match[1], deletedAt: null })
            .lean()
            .exec();
          if (citizen) {
            citizenUserId = citizen._id;
          }
        }
      }

      if (!citizenUserId) {
        return null;
      }

      const existing = await this.verificationModel.findOne({ citizenUserId });
      if (existing?.paymentStatus === 'payment_successful') {
        return { received: true, status: 'successful', autoVerified: true };
      }

      if (
        refCandidates.length > 0 &&
        existing?.processedPaymentRefs?.some((ref) => refCandidates.includes(ref))
      ) {
        return { received: true, status: 'successful', autoVerified: true };
      }

      const feeBreakdown = await this.getMemberFeeBreakdown(citizenUserId.toString());
      const paidNowInr = Math.floor(Number(entity.amount || 0) / 100);
      const previousPaidInr =
        typeof existing?.paidAmountInr === 'number' ? existing.paidAmountInr : 0;
      const newPaidAmountInr = previousPaidInr + paidNowInr;
      const coveredMembers = Math.min(
        feeBreakdown.totalMembersCount,
        Math.floor(newPaidAmountInr / feeBreakdown.perMemberFeeInr),
      );
      if (coveredMembers < 1) {
        this.logger.warn(
          `[WEBHOOK_PAYMENT_PAGE] Paid amount (${entity.amount}) too small for 1 member for User ${citizenUserId.toString()}.`,
        );
        return null;
      }

      const isFullyPaid = newPaidAmountInr >= feeBreakdown.totalFeeInr;
      const now = existing?.paidAt || new Date();
      const deadlineAt =
        existing?.deadlineAt || new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const receiptReference =
        existing?.receiptReference ||
        `REC-RZP-${Date.now().toString().slice(-6)}-${randomBytes(3).toString('hex').toUpperCase()}`;
      const insuranceCardId =
        existing?.insuranceCardId ||
        (isFullyPaid ? this.generateInsuranceCardId(now) : null);
      const insuranceIssuedAt =
        existing?.insuranceIssuedAt || (isFullyPaid ? now : null);
      const insuranceValidUntil =
        existing?.insuranceValidUntil ||
        (isFullyPaid && insuranceIssuedAt
          ? this.computeTwoYearValidity(insuranceIssuedAt)
          : null);

      await this.verificationModel.findOneAndUpdate(
        { citizenUserId },
        {
          $set: {
            status: 'under_review',
            paymentStatus: isFullyPaid ? 'payment_successful' : 'payment_pending',
            paymentMethod: 'upi_qr',
            manualUtrNumber: payId || rrn || existing?.manualUtrNumber || null,
            receiptReference,
            paidAt: now,
            deadlineAt,
            paidAmountInr: newPaidAmountInr,
            verifiedMembersCount: coveredMembers,
            rejectionReason: null,
            ...(insuranceCardId
              ? { insuranceCardId, insuranceIssuedAt, insuranceValidUntil }
              : {}),
          },
          ...(refCandidates.length > 0
            ? { $addToSet: { processedPaymentRefs: { $each: refCandidates } } }
            : {}),
        },
        { upsert: true, new: true },
      );

      this.logger.log(
        `[WEBHOOK_PAYMENT_PAGE] Recorded ₹${paidNowInr} (total ₹${newPaidAmountInr}, ${coveredMembers}/${feeBreakdown.totalMembersCount} members) (${payId || rrn}) for User ${citizenUserId.toString()}. Receipt: ${receiptReference}`,
      );
      return { received: true, status: 'successful', autoVerified: true };
    } catch {
      return null;
    }
  }

  /**
   * Retrieves official printable payment receipt
   */
  async getReceipt(userId: string) {
    const userObjectId = new Types.ObjectId(userId);
    const verif = await this.verificationModel.findOne({ citizenUserId: userObjectId });

    const feeBreakdown = await this.getMemberFeeBreakdown(userId);
    const storedPaidInr = typeof verif?.paidAmountInr === 'number' ? verif.paidAmountInr : 0;
    const paidAmountInr =
      verif?.paymentStatus === 'payment_successful'
        ? Math.max(storedPaidInr, feeBreakdown.totalFeeInr)
        : storedPaidInr;

    if (
      !verif ||
      (verif.paymentStatus !== 'payment_successful' && paidAmountInr < feeBreakdown.perMemberFeeInr) ||
      !verif.paidAt
    ) {
      throw new NotFoundException(
        'No successful Member Profile Verification payment receipt available for this account.',
      );
    }

    const verifiedMembersCount = Math.min(
      feeBreakdown.totalMembersCount,
      Math.floor(paidAmountInr / feeBreakdown.perMemberFeeInr),
    );
    const remainingMembersCount = Math.max(0, feeBreakdown.totalMembersCount - verifiedMembersCount);
    const remainingFeeInr = Math.max(0, feeBreakdown.totalFeeInr - paidAmountInr);

    const user = await this.userModel.findById(userObjectId);
    const { profile } = await this.citizensService.getProfile(userId);
    const cardMeta = await this.ensureInsuranceCardMetadata(verif);

    return {
      receiptNumber: verif.receiptReference,
      insuranceCardId: cardMeta.insuranceCardId,
      insuranceIssuedAt: cardMeta.insuranceIssuedAt,
      insuranceValidUntil: cardMeta.insuranceValidUntil,
      transactionDate: verif.paidAt,
      amountInr: paidAmountInr,
      totalFeeInr: feeBreakdown.totalFeeInr,
      paidAmountInr,
      verifiedMembersCount,
      remainingMembersCount,
      remainingFeeInr,
      perMemberFeeInr: feeBreakdown.perMemberFeeInr,
      familyMembersCount: feeBreakdown.familyMembersCount,
      totalMembersCount: feeBreakdown.totalMembersCount,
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
        'Swasth Bharat Yojna is an independent assistance platform and is not affiliated with any government or regulatory body.',
      ],
    };
  }

  private generateInsuranceCardId(issuedAt: Date = new Date()): string {
    const year = issuedAt.getUTCFullYear();
    const token = randomBytes(3).toString('hex').toUpperCase();
    return `SBY-5L-${year}-${token}`;
  }

  private computeTwoYearValidity(issuedAt: Date): Date {
    const validUntil = new Date(issuedAt.getTime());
    validUntil.setUTCFullYear(validUntil.getUTCFullYear() + 2);
    return validUntil;
  }

  private async ensureInsuranceCardMetadata(verif: MemberVerificationDocument): Promise<{
    insuranceCardId: string;
    insuranceIssuedAt: Date;
    insuranceValidUntil: Date;
  }> {
    if (verif.insuranceCardId && verif.insuranceIssuedAt && verif.insuranceValidUntil) {
      return {
        insuranceCardId: verif.insuranceCardId,
        insuranceIssuedAt: verif.insuranceIssuedAt,
        insuranceValidUntil: verif.insuranceValidUntil,
      };
    }

    const issuedAt = verif.insuranceIssuedAt || verif.paidAt || new Date();
    const insuranceCardId = verif.insuranceCardId || this.generateInsuranceCardId(issuedAt);
    const insuranceValidUntil =
      verif.insuranceValidUntil || this.computeTwoYearValidity(issuedAt);

    verif.insuranceCardId = insuranceCardId;
    verif.insuranceIssuedAt = issuedAt;
    verif.insuranceValidUntil = insuranceValidUntil;
    if (typeof verif.save === 'function') {
      await verif.save();
    }

    return {
      insuranceCardId,
      insuranceIssuedAt: issuedAt,
      insuranceValidUntil,
    };
  }

  /**
   * Retrieves the citizen's printable ₹5 Lakh Insurance Card & unique Insurance ID.
   */
  async getInsuranceCard(userId: string) {
    const userObjectId = new Types.ObjectId(userId);
    const verif = await this.verificationModel.findOne({ citizenUserId: userObjectId });

    const feeBreakdown = await this.getMemberFeeBreakdown(userId);
    const storedPaidInr = typeof verif?.paidAmountInr === 'number' ? verif.paidAmountInr : 0;
    const paidAmountInr =
      verif?.paymentStatus === 'payment_successful'
        ? Math.max(storedPaidInr, feeBreakdown.totalFeeInr)
        : storedPaidInr;

    if (
      !verif ||
      (verif.paymentStatus !== 'payment_successful' && paidAmountInr < feeBreakdown.perMemberFeeInr) ||
      !verif.paidAt
    ) {
      throw new NotFoundException(
        'Insurance Card is available after completing the ₹50/member verification payment.',
      );
    }

    const cardMeta = await this.ensureInsuranceCardMetadata(verif);
    const user = await this.userModel.findById(userObjectId);
    const [{ profile }, familyMembers] = await Promise.all([
      this.citizensService.getProfile(userId),
      this.citizensService.getFamilyMembers(userId),
    ]);

    const coveredMembersCount = Math.min(
      feeBreakdown.totalMembersCount,
      Math.max(1, Math.floor(paidAmountInr / feeBreakdown.perMemberFeeInr)),
    );

    return {
      insuranceCardId: cardMeta.insuranceCardId,
      planName: '5 Lakh Free Insurance Plan (2 Years)',
      coverageAmountInr: 500000,
      validityYears: 2,
      renewalNote: 'Renewable without any charges after 2 years',
      issuedAt: cardMeta.insuranceIssuedAt,
      validUntil: cardMeta.insuranceValidUntil,
      receiptNumber: verif.receiptReference || null,
      verificationStatus: verif.status,
      coveredMembersCount,
      totalMembersCount: feeBreakdown.totalMembersCount,
      holder: {
        fullName: profile.fullName || user?.displayName || 'Verified Citizen',
        mobileNumber: user?.mobileNumber || '',
        gender: profile.gender || '',
        dateOfBirth: profile.dateOfBirth || null,
        state: profile.stateLabel || '',
        district: profile.districtLabel || '',
      },
      familyMembers: (familyMembers || []).map((member: {
        _id?: unknown;
        id?: string;
        fullName?: string;
        relationship?: string;
        gender?: string;
        dateOfBirth?: Date | string;
      }) => ({
        id: member.id || (member._id ? String(member._id) : ''),
        fullName: member.fullName || '',
        relationship: member.relationship || '',
        gender: member.gender || '',
        dateOfBirth: member.dateOfBirth || null,
      })),
    };
  }
}
