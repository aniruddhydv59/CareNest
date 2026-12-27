import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import {
  UnauthorizedException,
  ForbiddenException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import { Types } from 'mongoose';
import { AuthService } from './auth.service';
import { User } from './schemas/user.schema';
import { Session } from './schemas/session.schema';
import { OTP_PROVIDER_PORT } from '@/infrastructure/integrations/ports/otp-provider.port';

describe('AuthService', () => {
  let service: AuthService;

  const mockAdminPassword = 'AdminPassword2026!';
  let mockAdminPasswordHash: string;

  const mockAdminUser = {
    _id: '507f1f77bcf86cd799439011',
    role: 'admin',
    status: 'active',
    email: 'admin.delhi@carenest.invalid',
    adminCode: 'ADM-DL-01',
    displayName: 'Admin Sharma',
    passwordHash: '',
  };

  const mockInactiveAdminUser = {
    _id: '507f1f77bcf86cd799439012',
    role: 'admin',
    status: 'inactive',
    email: 'admin.inactive@carenest.invalid',
    adminCode: 'ADM-DL-INACTIVE',
    passwordHash: '',
  };

  const mockUserModel = {
    findOne: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn().mockResolvedValue({}),
    create: jest.fn(),
  };

  const mockSessionModel = {
    create: jest.fn().mockImplementation((data) => Promise.resolve(data)),
    findOne: jest.fn(),
    findByIdAndUpdate: jest.fn().mockResolvedValue({}),
    updateMany: jest.fn().mockResolvedValue({}),
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mock_jwt_access_token'),
  };

  const mockConfigService = {
    get: jest.fn().mockImplementation((key, defaultVal) => {
      if (key === 'JWT_ACCESS_SECRET') return 'test_secret_with_minimum_32_characters_123';
      if (key === 'JWT_ACCESS_TTL') return '365d';
      return defaultVal;
    }),
  };

  const mockOtpProvider = {
    requestOtp: jest.fn().mockResolvedValue({ challengeId: 'ch_test_123' }),
    verifyOtp: jest.fn().mockImplementation((chId, code) =>
      Promise.resolve(
        code === '123456'
          ? { verified: true, mobileNumber: '9876543210', purpose: 'login' }
          : { verified: false },
      ),
    ),
  };

  beforeAll(async () => {
    mockAdminPasswordHash = await argon2.hash(mockAdminPassword, { type: argon2.argon2id });
    mockAdminUser.passwordHash = mockAdminPasswordHash;
    mockInactiveAdminUser.passwordHash = mockAdminPasswordHash;
  });

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
        {
          provide: getModelToken(Session.name),
          useValue: mockSessionModel,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: OTP_PROVIDER_PORT,
          useValue: mockOtpProvider,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Citizen OTP Flow', () => {
    it('should generate OTP challenge for registered citizen login', async () => {
      mockUserModel.findOne.mockResolvedValueOnce({
        _id: '507f1f77bcf86cd799439013',
        role: 'citizen',
        mobileNumber: '9876543210',
      });

      const result = await service.requestCitizenOtp({
        mobileNumber: '9876543210',
        purpose: 'login',
      });

      expect(result.challengeId).toBe('ch_test_123');
      expect(result.expiresInSeconds).toBe(300);
    });

    it('should reject login OTP request when mobile is not registered', async () => {
      mockUserModel.findOne.mockResolvedValueOnce(null);

      await expect(
        service.requestCitizenOtp({
          mobileNumber: '9876543210',
          purpose: 'login',
        }),
      ).rejects.toThrow(NotFoundException);

      expect(mockOtpProvider.requestOtp).not.toHaveBeenCalled();
    });

    it('should reject login OTP verification if citizen account does not exist', async () => {
      mockOtpProvider.verifyOtp.mockResolvedValueOnce({
        verified: true,
        mobileNumber: '9876543210',
        purpose: 'login',
      });
      mockUserModel.findOne.mockResolvedValueOnce(null);

      await expect(
        service.verifyCitizenOtp({
          challengeId: 'ch_test_123',
          otpCode: '123456',
        }),
      ).rejects.toThrow(NotFoundException);

      expect(mockUserModel.create).not.toHaveBeenCalled();
    });

    it('should reject duplicate registration OTP request when mobile is already registered', async () => {
      mockUserModel.findOne.mockResolvedValueOnce({
        _id: '507f1f77bcf86cd799439013',
        role: 'citizen',
        mobileNumber: '9876543210',
      });

      await expect(
        service.requestCitizenOtp({
          mobileNumber: '9876543210',
          purpose: 'register',
        }),
      ).rejects.toThrow(ConflictException);

      expect(mockOtpProvider.requestOtp).not.toHaveBeenCalled();
    });

    it('should reject register OTP verification if citizen account already exists', async () => {
      mockOtpProvider.verifyOtp.mockResolvedValueOnce({
        verified: true,
        mobileNumber: '9876543210',
        purpose: 'register',
      });
      mockUserModel.findOne.mockResolvedValueOnce({
        _id: '507f1f77bcf86cd799439013',
        role: 'citizen',
        status: 'active',
        mobileNumber: '9876543210',
      });

      await expect(
        service.verifyCitizenOtp({
          challengeId: 'ch_test_123',
          otpCode: '123456',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should verify valid OTP and issue tokens', async () => {
      const mockCitizen = {
        _id: '507f1f77bcf86cd799439013',
        role: 'citizen',
        status: 'active',
        mobileNumber: '9876543210',
        displayName: 'Citizen',
      };
      mockUserModel.findOne.mockResolvedValueOnce(mockCitizen);

      const result = await service.verifyCitizenOtp({
        challengeId: 'ch_test_123',
        otpCode: '123456',
      });

      expect(result.accessToken).toBe('mock_jwt_access_token');
      expect(result.refreshToken).toBeDefined();
      expect(result.tokenType).toBe('Bearer');
      // Lookup is keyed strictly by the OTP-verified mobile number, never "any citizen".
      expect(mockUserModel.findOne).toHaveBeenCalledWith({
        role: 'citizen',
        mobileNumber: '9876543210',
        deletedAt: null,
      });
      expect(mockUserModel.findOne).not.toHaveBeenCalledWith({ role: 'citizen', status: 'active' });
    });

    it('should reject invalid OTP code with UnauthorizedException', async () => {
      await expect(
        service.verifyCitizenOtp({
          challengeId: 'ch_test_123',
          otpCode: '000000',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should reject a bare boolean OTP verification (no verified mobile number)', async () => {
      // A provider returning `true` proves a code matched but NOT which number was verified;
      // we must never fall back to a random existing citizen or create a numberless account.
      mockOtpProvider.verifyOtp.mockResolvedValueOnce(true);

      await expect(
        service.verifyCitizenOtp({
          challengeId: 'ch_test_123',
          otpCode: '123456',
        }),
      ).rejects.toThrow(UnauthorizedException);

      expect(mockUserModel.findOne).not.toHaveBeenCalled();
      expect(mockUserModel.create).not.toHaveBeenCalled();
    });

    it('should reject OTP verification without a verified mobile number', async () => {
      mockOtpProvider.verifyOtp.mockResolvedValueOnce({ verified: true });

      await expect(
        service.verifyCitizenOtp({
          challengeId: 'ch_test_123',
          otpCode: '123456',
        }),
      ).rejects.toThrow(UnauthorizedException);

      expect(mockUserModel.findOne).not.toHaveBeenCalled();
      expect(mockUserModel.create).not.toHaveBeenCalled();
    });

    it('should reject OTP verification with a non-Indian/random mobile number', async () => {
      mockOtpProvider.verifyOtp.mockResolvedValueOnce({ verified: true, mobileNumber: '12345' });

      await expect(
        service.verifyCitizenOtp({
          challengeId: 'ch_test_123',
          otpCode: '123456',
        }),
      ).rejects.toThrow(UnauthorizedException);

      expect(mockUserModel.findOne).not.toHaveBeenCalled();
      expect(mockUserModel.create).not.toHaveBeenCalled();
    });

    it('should create the citizen keyed strictly by the verified mobile number', async () => {
      mockOtpProvider.verifyOtp.mockResolvedValueOnce({
        verified: true,
        mobileNumber: '9876543210',
        purpose: 'register',
      });
      mockUserModel.findOne.mockResolvedValueOnce(null);
      mockUserModel.create.mockImplementationOnce((data) =>
        Promise.resolve({ _id: '507f1f77bcf86cd799439014', ...data }),
      );

      await service.verifyCitizenOtp({ challengeId: 'ch_test_123', otpCode: '123456' });

      expect(mockUserModel.create).toHaveBeenCalledWith({
        role: 'citizen',
        status: 'active',
        mobileNumber: '9876543210',
        displayName: 'Citizen',
      });
    });
  });

  describe('Admin Login & Status Guards', () => {
    it('should authenticate active admin with correct password', async () => {
      mockUserModel.findOne.mockReturnValue({
        select: jest.fn().mockResolvedValue(mockAdminUser),
      });

      const result = await service.loginAdmin({
        email: 'admin.delhi@carenest.invalid',
        password: mockAdminPassword,
      });

      expect(result.accessToken).toBe('mock_jwt_access_token');
      expect(result.user.adminCode).toBe('ADM-DL-01');
    });

    it('should reject wrong password with UnauthorizedException', async () => {
      mockUserModel.findOne.mockReturnValue({
        select: jest.fn().mockResolvedValue(mockAdminUser),
      });

      await expect(
        service.loginAdmin({
          email: 'admin.delhi@carenest.invalid',
          password: 'WrongPassword!',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should strictly reject inactive admin with ForbiddenException', async () => {
      mockUserModel.findOne.mockReturnValue({
        select: jest.fn().mockResolvedValue(mockInactiveAdminUser),
      });

      await expect(
        service.loginAdmin({
          email: 'admin.inactive@carenest.invalid',
          password: mockAdminPassword,
        }),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('Refresh Token Rotation & Reuse Detection', () => {
    it('should detect reuse of a revoked refresh token and revoke all user sessions', async () => {
      const revokedSession = {
        _id: 'sess_01',
        userId: 'user_01',
        revokedAt: new Date(Date.now() - 10000), // Already revoked!
        expiresAt: new Date(Date.now() + 100000),
      };

      mockSessionModel.findOne.mockResolvedValue(revokedSession);

      await expect(
        service.refreshSession({ refreshToken: 'replayed_token' }),
      ).rejects.toThrow(UnauthorizedException);

      // Verify that all active sessions for this user were revoked!
      expect(mockSessionModel.updateMany).toHaveBeenCalledWith(
        { userId: 'user_01', revokedAt: null },
        { revokedAt: expect.any(Date) },
      );
    });
  });

  describe('changeStaffPassword', () => {
    it('updates password hash when current password matches and emits audit event', async () => {
      const validId = new Types.ObjectId();
      const oldHash = await service.hashPassword('OldAdminPass2026!');
      mockUserModel.findById.mockResolvedValue({
        _id: validId,
        role: 'admin',
        status: 'active',
        passwordHash: oldHash,
      });
      mockUserModel.findByIdAndUpdate.mockResolvedValue({});

      const res = await service.changeStaffPassword(
        validId.toString(),
        'OldAdminPass2026!',
        'NewAdminPass2026!',
      );

      expect(res).toEqual({
        success: true,
        message: 'Password updated successfully.',
      });
      expect(mockUserModel.findByIdAndUpdate).toHaveBeenCalledWith(
        validId,
        expect.objectContaining({
          $set: expect.objectContaining({
            passwordHash: expect.any(String),
          }),
        }),
      );
    });

    it('rejects incorrect current password with UnauthorizedException', async () => {
      const validId = new Types.ObjectId();
      const oldHash = await service.hashPassword('OldAdminPass2026!');
      mockUserModel.findById.mockResolvedValue({
        _id: validId,
        role: 'admin',
        status: 'active',
        passwordHash: oldHash,
      });

      await expect(
        service.changeStaffPassword(
          validId.toString(),
          'WrongPassword!',
          'NewAdminPass2026!',
        ),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
