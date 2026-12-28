import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { VerificationService } from './verification.service';
import { MemberVerification } from './schemas/member-verification.schema';
import { PaymentOrder } from './schemas/payment-order.schema';
import { User } from '@/modules/auth/schemas/user.schema';
import { PAYMENT_GATEWAY_PORT } from '@/infrastructure/integrations/ports/payment-gateway.port';
import { CitizensService } from '@/modules/citizens/citizens.service';

describe('VerificationService', () => {
  let service: VerificationService;

  const mockUserId = '507f1f77bcf86cd799439011';
  const mockUserObjectId = new Types.ObjectId(mockUserId);

  const mockVerificationModel = {
    findOne: jest.fn(),
    create: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findOneAndUpdate: jest.fn(),
    countDocuments: jest.fn().mockResolvedValue(0),
  };

  const mockOrderModel = {
    findOne: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  };

  const mockUserModel = {
    findById: jest.fn(),
  };

  const mockPaymentGateway = {
    getPublicKeyId: jest.fn().mockReturnValue('rzp_test_mock_key'),
    createOrder: jest.fn(),
    verifyCheckoutSignature: jest.fn(),
    fetchOrderPaymentStatus: jest.fn().mockResolvedValue(null),
    verifyWebhook: jest.fn(),
  };

  const mockCitizensService = {
    getProfile: jest.fn(),
    getFamilyMembers: jest.fn().mockResolvedValue([]),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VerificationService,
        {
          provide: getModelToken(MemberVerification.name),
          useValue: mockVerificationModel,
        },
        {
          provide: getModelToken(PaymentOrder.name),
          useValue: mockOrderModel,
        },
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
        {
          provide: PAYMENT_GATEWAY_PORT,
          useValue: mockPaymentGateway,
        },
        {
          provide: CitizensService,
          useValue: mockCitizensService,
        },
      ],
    }).compile();

    service = module.get<VerificationService>(VerificationService);
  });

  describe('getVerificationStatus', () => {
    it('should initialize status as not_started if no record exists', async () => {
      mockVerificationModel.findOne.mockResolvedValue(null);
      mockVerificationModel.create.mockResolvedValue({
        citizenUserId: mockUserObjectId,
        status: 'not_started',
        paymentStatus: 'not_started',
        attemptCount: 0,
      });

      const result = await service.getVerificationStatus(mockUserId);

      expect(result.status).toBe('not_started');
      expect(result.paymentStatus).toBe('not_started');
      expect(result.fixedFeeInr).toBe(50);
      expect(result.remainingDays).toBeNull();
    });

    it('should calculate remaining days accurately from deadlineAt', async () => {
      const futureDeadline = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000);
      mockVerificationModel.findOne.mockResolvedValue({
        citizenUserId: mockUserObjectId,
        status: 'under_review',
        paymentStatus: 'payment_successful',
        deadlineAt: futureDeadline,
        attemptCount: 1,
        receiptReference: 'REC-TEST-1234',
      });

      const result = await service.getVerificationStatus(mockUserId);

      expect(result.status).toBe('under_review');
      expect(result.remainingDays).toBeGreaterThanOrEqual(14);
      expect(result.remainingDays).toBeLessThanOrEqual(16);
    });

    it('should mark status as expired if deadline has passed', async () => {
      const pastDeadline = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
      mockVerificationModel.findOne.mockResolvedValue({
        citizenUserId: mockUserObjectId,
        status: 'under_review',
        paymentStatus: 'payment_successful',
        deadlineAt: pastDeadline,
        attemptCount: 1,
      });

      const result = await service.getVerificationStatus(mockUserId);

      expect(result.status).toBe('expired');
      expect(result.remainingDays).toBe(0);
    });
    it('should scale verification fee by total members (Self + Family Members)', async () => {
      mockVerificationModel.findOne.mockResolvedValue({
        citizenUserId: mockUserObjectId,
        status: 'not_started',
        paymentStatus: 'not_started',
        attemptCount: 0,
      });
      mockCitizensService.getFamilyMembers.mockResolvedValueOnce([
        { _id: 'fam1', fullName: 'Spouse' },
        { _id: 'fam2', fullName: 'Child' },
      ]);

      const status = await service.getVerificationStatus(mockUserId);
      expect(status.familyMembersCount).toBe(2);
      expect(status.totalMembersCount).toBe(3);
      expect(status.perMemberFeeInr).toBe(50);
      expect(status.totalFeeInr).toBe(150);
    });
  });

  describe('createPaymentOrder', () => {
    it('should reject payment order creation if profile readiness < 7/7', async () => {
      mockCitizensService.getProfile.mockResolvedValue({
        readiness: { isReady: false, completedCount: 5, totalRequired: 7 },
      });

      await expect(service.createPaymentOrder(mockUserId, 'idem_key_1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should reject payment order if fee has already been paid successfully', async () => {
      mockCitizensService.getProfile.mockResolvedValue({
        readiness: { isReady: true, completedCount: 7, totalRequired: 7 },
      });
      mockVerificationModel.findOne.mockResolvedValue({
        citizenUserId: mockUserObjectId,
        paymentStatus: 'payment_successful',
      });

      await expect(service.createPaymentOrder(mockUserId, 'idem_key_2')).rejects.toThrow(
        ConflictException,
      );
    });

    it('should successfully create order and lock attempt for ₹50 fee', async () => {
      mockCitizensService.getProfile.mockResolvedValue({
        readiness: { isReady: true, completedCount: 7, totalRequired: 7 },
      });
      const verifRecord = {
        _id: new Types.ObjectId(),
        citizenUserId: mockUserObjectId,
        paymentStatus: 'not_started',
        attemptCount: 0,
      };
      mockVerificationModel.findOne.mockResolvedValue(verifRecord);
      mockPaymentGateway.createOrder.mockResolvedValue({
        gatewayOrderId: 'order_rzp_mock_123',
        amountInr: 50,
        currency: 'INR',
        status: 'created',
      });
      const mockCreatedOrder = {
        _id: new Types.ObjectId(),
        gatewayOrderId: 'order_rzp_mock_123',
        amountInr: 50,
        currency: 'INR',
        status: 'pending',
      };
      mockOrderModel.create.mockResolvedValue(mockCreatedOrder);

      const result = await service.createPaymentOrder(mockUserId, 'idem_key_3');

      expect(mockPaymentGateway.createOrder).toHaveBeenCalledWith({
        userId: mockUserId,
        amountInr: 50,
        currency: 'INR',
        idempotencyKey: 'idem_key_3',
      });
      expect(result.amountInr).toBe(50);
      expect(result.gatewayOrderId).toBe('order_rzp_mock_123');
      expect(mockVerificationModel.findByIdAndUpdate).toHaveBeenCalled();
    });
  });

  describe('handlePaymentWebhook', () => {
    it('should reject webhook with invalid HMAC signature', async () => {
      mockPaymentGateway.verifyWebhook.mockResolvedValue({ isValid: false });

      await expect(
        service.handlePaymentWebhook('raw_body', 'invalid_signature'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should compute strictly server-derived 30-day deadline on payment.captured', async () => {
      mockPaymentGateway.verifyWebhook.mockResolvedValue({
        isValid: true,
        gatewayOrderId: 'order_rzp_mock_123',
        gatewayPaymentId: 'pay_rzp_mock_456',
        eventType: 'payment.captured',
        status: 'successful',
      });

      const mockOrder = {
        _id: new Types.ObjectId(),
        citizenUserId: mockUserObjectId,
        gatewayOrderId: 'order_rzp_mock_123',
        status: 'pending',
      };
      mockOrderModel.findOne.mockResolvedValue(mockOrder);

      const result = await service.handlePaymentWebhook('raw_body', 'valid_signature');

      expect(result.received).toBe(true);
      expect(result.status).toBe('successful');
      expect(mockOrderModel.findByIdAndUpdate).toHaveBeenCalledWith(
        mockOrder._id,
        expect.objectContaining({
          status: 'successful',
          gatewayPaymentId: 'pay_rzp_mock_456',
          receiptNumber: expect.stringMatching(/^REC-/),
        }),
      );
      expect(mockVerificationModel.findOneAndUpdate).toHaveBeenCalledWith(
        { citizenUserId: mockOrder.citizenUserId },
        expect.objectContaining({
          status: 'under_review',
          paymentStatus: 'payment_successful',
          deadlineAt: expect.any(Date),
        }),
      );
    });
  });

  describe('getReceipt', () => {
    it('should throw NotFoundException if payment was not completed', async () => {
      mockVerificationModel.findOne.mockResolvedValue(null);

      await expect(service.getReceipt(mockUserId)).rejects.toThrow(NotFoundException);
    });

    it('should return receipt details with non-insurance disclosures', async () => {
      const paidDate = new Date();
      const deadlineDate = new Date(paidDate.getTime() + 30 * 24 * 60 * 60 * 1000);

      mockVerificationModel.findOne.mockResolvedValue({
        citizenUserId: mockUserObjectId,
        paymentStatus: 'payment_successful',
        paidAt: paidDate,
        deadlineAt: deadlineDate,
        receiptReference: 'REC-2026-9999',
      });
      mockUserModel.findById.mockResolvedValue({
        displayName: 'Aarav Sharma',
        mobileNumber: '9876543210',
      });
      mockCitizensService.getProfile.mockResolvedValue({
        profile: {
          fullName: 'Aarav Sharma',
          stateLabel: 'Maharashtra',
          districtLabel: 'Pune',
        },
      });

      const receipt = await service.getReceipt(mockUserId);

      expect(receipt.receiptNumber).toBe('REC-2026-9999');
      expect(receipt.amountInr).toBe(50.0);
      expect(receipt.disclosures).toContain(
        'This receipt confirms payment of the one-time ₹50.00 Member Profile Verification fee only.',
      );
      expect(receipt.disclosures).toContain(
        'This fee is strictly separate from any insurance premiums.',
      );
    });
  });

  describe('confirmPayment & pending order reconciliation', () => {
    it('should reject invalid Razorpay checkout signature', async () => {
      mockOrderModel.findOne.mockResolvedValue({
        _id: new Types.ObjectId(),
        citizenUserId: mockUserObjectId,
        gatewayOrderId: 'order_rzp_123',
        status: 'pending',
      });
      mockPaymentGateway.verifyCheckoutSignature.mockResolvedValue({ isValid: false });

      await expect(
        service.confirmPayment(mockUserId, {
          gatewayOrderId: 'order_rzp_123',
          gatewayPaymentId: 'pay_rzp_456',
          signature: 'bad_sig',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should verify valid Razorpay checkout signature and finalize 30-day deadline', async () => {
      const orderId = new Types.ObjectId();
      mockOrderModel.findOne.mockResolvedValue({
        _id: orderId,
        citizenUserId: mockUserObjectId,
        gatewayOrderId: 'order_rzp_123',
        status: 'pending',
      });
      mockPaymentGateway.verifyCheckoutSignature.mockResolvedValue({
        isValid: true,
        status: 'successful',
      });
      mockVerificationModel.findOne.mockResolvedValue({
        citizenUserId: mockUserObjectId,
        status: 'under_review',
        paymentStatus: 'payment_successful',
        paidAt: new Date(),
        deadlineAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        receiptReference: 'REC-CN-1234',
        attemptCount: 1,
      });

      const status = await service.confirmPayment(mockUserId, {
        gatewayOrderId: 'order_rzp_123',
        gatewayPaymentId: 'pay_rzp_456',
        signature: 'valid_hmac_sig',
      });

      expect(mockOrderModel.findByIdAndUpdate).toHaveBeenCalledWith(
        orderId,
        expect.objectContaining({
          status: 'successful',
          gatewayPaymentId: 'pay_rzp_456',
          verifiedVia: 'signature',
        }),
      );
      expect(status.paymentStatus).toBe('payment_successful');
      expect(status.remainingDays).toBe(30);
    });

    it('should expose activeOrder for pending payment so UI can resume Checkout', async () => {
      const orderId = new Types.ObjectId();
      mockVerificationModel.findOne.mockResolvedValue({
        citizenUserId: mockUserObjectId,
        status: 'payment_pending',
        paymentStatus: 'payment_pending',
        activePaymentOrderId: orderId,
        attemptCount: 1,
      });
      mockOrderModel.findById.mockResolvedValue({
        _id: orderId,
        gatewayOrderId: 'order_rzp_pending_1',
        amountInr: 50,
        currency: 'INR',
        status: 'pending',
      });

      const status = await service.getVerificationStatus(mockUserId);

      expect(status.paymentStatus).toBe('payment_pending');
      expect((status as { activeOrder?: { gatewayOrderId: string; gatewayKeyId?: string } }).activeOrder).toEqual({
        orderId: orderId.toString(),
        gatewayOrderId: 'order_rzp_pending_1',
        gatewayKeyId: 'rzp_test_mock_key',
        amountInr: 50,
        currency: 'INR',
      });
    });
  });

  describe('daily 500-user payment limit', () => {
    it('flags paymentLimitReached in getVerificationStatus when 500 users paid in last 24h', async () => {
      mockVerificationModel.findOne.mockResolvedValue({
        citizenUserId: mockUserObjectId,
        status: 'not_started',
        paymentStatus: 'not_started',
        attemptCount: 0,
      });
      mockVerificationModel.countDocuments.mockResolvedValueOnce(500);

      const status = await service.getVerificationStatus(mockUserId);
      expect(status).toMatchObject({
        dailyPaymentLimit: 500,
        dailyPaidUsersCount: 500,
        paymentLimitReached: true,
      });
      expect((status as { paymentBlockedMessage?: string | null }).paymentBlockedMessage).toContain('24 hours');
    });

    it('throws ServiceUnavailableException on createPaymentOrder when 500 users/day limit is reached', async () => {
      mockCitizensService.getProfile.mockResolvedValue({
        readiness: { isReady: true, completedCount: 7 },
      });
      mockVerificationModel.findOne.mockResolvedValue({
        citizenUserId: mockUserObjectId,
        status: 'not_started',
        paymentStatus: 'not_started',
      });
      mockVerificationModel.countDocuments.mockResolvedValueOnce(500);

      await expect(
        service.createPaymentOrder(mockUserId, 'idem-daily-limit-1'),
      ).rejects.toThrow(ServiceUnavailableException);
    });

    it('returns default 500 limit and paymentsEnabled=true in getPaymentLimitSettings', async () => {
      mockVerificationModel.countDocuments.mockResolvedValueOnce(12);
      const settings = await service.getPaymentLimitSettings();
      expect(settings).toEqual({
        dailyPaymentUserLimit: 500,
        paymentsEnabled: true,
        dailyPaidUsersCount: 12,
      });
    });
  });

  describe('getInsuranceCard', () => {
    it('throws NotFoundException when citizen has not paid', async () => {
      mockVerificationModel.findOne.mockResolvedValue(null);
      mockCitizensService.getFamilyMembers = jest.fn().mockResolvedValue([]);

      await expect(service.getInsuranceCard(mockUserId)).rejects.toThrow(NotFoundException);
    });

    it('generates and returns persistent SBY-5L Insurance ID with 2-year validity and family members', async () => {
      const paidAt = new Date('2026-06-01T10:00:00.000Z');
      const verifDoc = {
        citizenUserId: mockUserObjectId,
        status: 'under_review',
        paymentStatus: 'payment_successful',
        receiptReference: 'REC-2026-9999',
        paidAt,
        paidAmountInr: 100,
        insuranceCardId: null as string | null,
        insuranceIssuedAt: null as Date | null,
        insuranceValidUntil: null as Date | null,
        save: jest.fn().mockResolvedValue(true),
      };
      mockVerificationModel.findOne.mockResolvedValue(verifDoc);
      mockUserModel.findById.mockResolvedValue({
        _id: mockUserObjectId,
        displayName: 'Test Citizen',
        mobileNumber: '9876543210',
      });
      mockCitizensService.getProfile.mockResolvedValue({
        profile: {
          fullName: 'Test Citizen',
          gender: 'male',
          dateOfBirth: '1990-01-01',
          stateLabel: 'Delhi',
          districtLabel: 'New Delhi',
        },
      });
      mockCitizensService.getFamilyMembers = jest.fn().mockResolvedValue([
        {
          _id: new Types.ObjectId(),
          fullName: 'Spouse Citizen',
          relationship: 'spouse',
          gender: 'female',
          dateOfBirth: '1992-05-10',
        },
      ]);

      const card = await service.getInsuranceCard(mockUserId);

      expect(card.insuranceCardId).toMatch(/^SBY-5L-2026-[A-F0-9]{6}$/);
      expect(card.coverageAmountInr).toBe(500000);
      expect(card.validityYears).toBe(2);
      expect(card.holder.fullName).toBe('Test Citizen');
      expect(card.familyMembers).toHaveLength(1);
      expect(card.familyMembers[0].fullName).toBe('Spouse Citizen');
      expect(verifDoc.save).toHaveBeenCalled();
    });
  });
});
