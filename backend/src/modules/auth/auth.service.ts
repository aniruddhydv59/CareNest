import {
  Injectable,
  Inject,
  OnModuleInit,
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
  NotFoundException,
  HttpException,
  HttpStatus,
  Optional,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import * as argon2 from 'argon2';
import { User, UserDocument } from './schemas/user.schema';
import { Session, SessionDocument } from './schemas/session.schema';
import { ConsentLog, ConsentLogDocument, ConsentType } from './schemas/consent-log.schema';
import { bulkUpsertInChunks } from '@/infrastructure/database/bulk-write.util';
import {
  OTP_PROVIDER_PORT,
  OtpProviderPort,
} from '@/infrastructure/integrations/ports/otp-provider.port';
import { RequestOtpDto, VerifyOtpDto } from './dto/citizen-auth.dto';
import {
  AdminLoginDto,
  SuperAdminLoginDto,
  RefreshTokenDto,
} from './dto/admin-auth.dto';

/**
 * Normalizes a raw mobile value into a bare 10-digit Indian mobile number (6-9 prefix).
 * Accepts an optional leading `91` country code; returns null when no valid Indian
 * mobile can be extracted. Used to bind citizen accounts strictly to OTP-verified numbers.
 */
function normalizeIndianMobile(raw: unknown): string | null {
  if (typeof raw !== 'string' && typeof raw !== 'number') {
    return null;
  }
  const digits = String(raw).replace(/\D/g, '');
  const match = digits.match(/^(?:91)?([6-9]\d{9})$/);
  return match ? match[1] : null;
}

@Injectable()
export class AuthService implements OnModuleInit {
  private static readonly STAFF_MAX_FAILED_ATTEMPTS = 5;
  private static readonly STAFF_LOCKOUT_MS = 15 * 60 * 1000;
  private readonly staffLoginFailures = new Map<
    string,
    { count: number; lockedUntil: number }
  >();

  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    @InjectModel(Session.name)
    private readonly sessionModel: Model<SessionDocument>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @Inject(OTP_PROVIDER_PORT)
    private readonly otpProvider: OtpProviderPort,
    @Optional()
    @InjectModel(ConsentLog.name)
    private readonly consentLogModel?: Model<ConsentLogDocument>,
  ) {}

  /**
   * Automatically migrates legacy `@carenest.invalid` and `@swasthbharatyojna.info`
   * staff login emails to `@swasthbharatyojna.com` on backend startup.
   */
  async onModuleInit(): Promise<void> {
    if (typeof this.userModel.updateOne !== 'function') {
      return;
    }

    const migrations: ReadonlyArray<readonly [string, string, 'admin' | 'super_admin']> = [
      ['admin.delhi@carenest.invalid', 'admin.delhi@swasthbharatyojna.com', 'admin'],
      ['admin.delhi@swasthbharatyojna.info', 'admin.delhi@swasthbharatyojna.com', 'admin'],
      ['admin.inactive@carenest.invalid', 'admin.inactive@swasthbharatyojna.com', 'admin'],
      ['admin.inactive@swasthbharatyojna.info', 'admin.inactive@swasthbharatyojna.com', 'admin'],
      ['superadmin@carenest.invalid', 'superadmin@swasthbharatyojna.com', 'super_admin'],
      ['superadmin@swasthbharatyojna.info', 'superadmin@swasthbharatyojna.com', 'super_admin'],
    ];

    for (const [legacyEmail, nextEmail, role] of migrations) {
      await this.userModel
        .updateOne({ role, email: legacyEmail }, { $set: { email: nextEmail } })
        .catch(() => undefined);
    }
  }

  /**
   * Hashes a password using Argon2id.
   */
  async hashPassword(password: string): Promise<string> {
    return argon2.hash(password, { type: argon2.argon2id });
  }

  /**
   * Hashes an opaque refresh token using SHA-256 for secure DB storage.
   */
  /**
   * Hashes a refresh token using HMAC-SHA256 keyed with JWT_REFRESH_SECRET
   * (falls back to SHA-256 only when JWT_REFRESH_SECRET is not provided in unit tests).
   */
  hashToken(token: string): string {
    const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET');
    if (refreshSecret) {
      return crypto.createHmac('sha256', refreshSecret).update(token).digest('hex');
    }
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  /**
   * Generates a pair of short-lived JWT access token and rotating refresh token.
   */
  private async createSessionAndTokens(
    user: UserDocument,
    meta?: { userAgent?: string; ipAddress?: string },
  ) {
    const sessionId = new Types.ObjectId();
    const rawRefreshToken = `ref_${Date.now()}_${crypto.randomBytes(32).toString('hex')}`;
    const refreshTokenHash = this.hashToken(rawRefreshToken);

    const refreshTtlRaw = this.configService.get<string>('JWT_REFRESH_TTL', '365d');
    const parsedRefreshDays = /^(\d+)d$/i.test(refreshTtlRaw)
      ? Number(refreshTtlRaw.slice(0, -1))
      : 365;
    const ttlDays =
      user.role === 'citizen' ? parsedRefreshDays : user.role === 'admin' ? 1 : 0.5;
    const expiresAt = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000);

    // Save session in DB
    await this.sessionModel.create({
      _id: sessionId,
      userId: user._id,
      role: user.role,
      refreshTokenHash,
      expiresAt,
      userAgent: meta?.userAgent || null,
      ipAddress: meta?.ipAddress || null,
    });

    // Update user last login
    await this.userModel.findByIdAndUpdate(user._id, { lastLoginAt: new Date() });

    // Sign JWT access token
    const accessToken = this.jwtService.sign(
      {
        sub: user._id.toString(),
        role: user.role,
        sessionId: sessionId.toString(),
      },
      {
        secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
        expiresIn: (this.configService.get<string>('JWT_ACCESS_TTL') || '15m') as any,
      },
    );

    return {
      accessToken,
      refreshToken: rawRefreshToken,
      tokenType: 'Bearer',
      expiresIn: this.configService.get<string>('JWT_ACCESS_TTL', '15m'),
      user: {
        id: user._id.toString(),
        role: user.role,
        displayName: user.displayName || 'Swasth Bharat Yojna User',
        mobileNumber: user.mobileNumber || undefined,
        email: user.email || undefined,
        adminCode: user.adminCode || undefined,
        superAdminCode: user.superAdminCode || undefined,
      },
    };
  }

  /**
   * Checks whether a Citizen account already exists for the given Indian mobile number.
   */
  async isCitizenMobileRegistered(mobileNumber: string): Promise<boolean> {
    const normalized = normalizeIndianMobile(mobileNumber);
    if (!normalized) {
      return false;
    }
    const existing = await this.userModel.findOne({
      role: 'citizen',
      mobileNumber: normalized,
      deletedAt: null,
    });
    return Boolean(existing);
  }

  /**
   * Citizen OTP Request
   */
  async requestCitizenOtp(dto: RequestOtpDto) {
    if (dto.purpose === 'register') {
      const alreadyRegistered = await this.isCitizenMobileRegistered(dto.mobileNumber);
      if (alreadyRegistered) {
        throw new ConflictException({
          statusCode: 409,
          error: 'ALREADY_REGISTERED',
          message: 'This mobile number is already registered. Please log in instead.',
        });
      }
    } else if (dto.purpose === 'login') {
      const isRegistered = await this.isCitizenMobileRegistered(dto.mobileNumber);
      if (!isRegistered) {
        throw new NotFoundException({
          statusCode: 404,
          error: 'NOT_REGISTERED',
          message: 'This mobile number is not registered yet. Please register first.',
        });
      }
    }

    const result = await this.otpProvider.requestOtp(
      dto.mobileNumber,
      dto.purpose,
      dto.widgetRequestId ? { widgetRequestId: dto.widgetRequestId } : undefined,
    );
    return {
      challengeId: result.challengeId,
      message: 'One-time verification code dispatched to mobile number.',
      expiresInSeconds: 300,
    };
  }

  /**
   * Citizen OTP Verification & Login/Registration
   */
  async verifyCitizenOtp(
    dto: VerifyOtpDto,
    meta?: { userAgent?: string; ipAddress?: string },
  ) {
    const verification = await this.otpProvider.verifyOtp(dto.challengeId, dto.otpCode);
    const isValid =
      verification === true ||
      (typeof verification === 'object' && verification !== null && verification.verified === true);
    if (!isValid) {
      throw new UnauthorizedException('Invalid, expired, or already used OTP verification code');
    }

    // Mobile number proven by the verified OTP challenge; registration ('register') and login ('login') share it.
    // A bare `true` result proves a code matched but carries NO proof of WHICH mobile number was verified.
    // We must never fall back to an arbitrary/random existing citizen or create an account without a
    // verified mobile number — login requires a real OTP-verified number.
    let verifiedMobile: string | null = null;

    if (verification === true) {
      // Bare boolean success - we don't know which mobile was verified.
      // This should not happen with proper OTP providers, but we handle it safely.
      // The challenge was created with a specific mobile number, so we need to look it up.
      // However, the challengeId alone doesn't tell us the mobile without the provider.
      // We throw an error to force proper provider implementation.
      throw new UnauthorizedException(
        'OTP verification provider returned incomplete result. Please request a new OTP and try again.',
      );
    }

    // verification is an object with verified: true, mobileNumber, and purpose
    verifiedMobile = normalizeIndianMobile((verification as any).mobileNumber);
    if (!verifiedMobile) {
      throw new UnauthorizedException(
        'OTP verification did not confirm a verified mobile number. Please request a new OTP and try again.',
      );
    }

    // Find-or-create Citizen keyed strictly by the verified mobile number.
    let user = await this.userModel.findOne({
      role: 'citizen',
      mobileNumber: verifiedMobile,
      deletedAt: null,
    });

    if (user && user.status !== 'active') {
      throw new ForbiddenException('Citizen account is inactive or locked.');
    }

    const purpose =
      typeof verification === 'object' && verification !== null ? verification.purpose : undefined;
    if (purpose === 'register' && user) {
      throw new ConflictException({
        statusCode: 409,
        error: 'ALREADY_REGISTERED',
        message: 'This mobile number is already registered. Please log in instead.',
      });
    }

    if (purpose === 'login' && !user) {
      throw new NotFoundException({
        statusCode: 404,
        error: 'NOT_REGISTERED',
        message: 'This mobile number is not registered yet. Please register first.',
      });
    }

    if (!user) {
      user = await this.userModel.create({
        role: 'citizen',
        status: 'active',
        mobileNumber: verifiedMobile,
        displayName: 'Citizen',
      });
    }

    if (dto.consents && this.consentLogModel) {
      const now = new Date();
      const policyVersion = dto.consents.policyVersion?.trim() || '2026-12-08';
      const consentEntries: Array<{
        type: ConsentType;
        granted: boolean;
        guardianName?: string | null;
        guardianMobile?: string | null;
      }> = [
        { type: 'terms_of_service', granted: Boolean(dto.consents.termsAccepted) },
        { type: 'privacy_policy', granted: Boolean(dto.consents.privacyAccepted) },
        { type: 'marketing', granted: Boolean(dto.consents.marketingAccepted) },
      ];
      if (dto.consents.parentalConsentAccepted) {
        consentEntries.push({
          type: 'parental_consent',
          granted: true,
          guardianName: dto.consents.guardianName?.trim() || null,
          guardianMobile: dto.consents.guardianMobile?.trim() || null,
        });
      }
      await bulkUpsertInChunks(this.consentLogModel, consentEntries, (entry) => ({
        updateOne: {
          filter: { userId: user!._id, consentType: entry.type },
          update: {
            $set: {
              granted: entry.granted,
              policyVersion,
              grantedAt: now,
              withdrawnAt: entry.granted ? null : now,
              ipAddress: meta?.ipAddress || null,
              userAgent: meta?.userAgent || null,
              ...(entry.guardianName !== undefined ? { guardianName: entry.guardianName } : {}),
              ...(entry.guardianMobile !== undefined
                ? { guardianMobile: entry.guardianMobile }
                : {}),
            },
          },
          upsert: true,
        },
      }));
    }

    return this.createSessionAndTokens(user, meta);
  }

  private checkStaffAccountLockout(accountKey: string): void {
    const entry = this.staffLoginFailures.get(accountKey);
    if (!entry) return;
    if (entry.lockedUntil > Date.now()) {
      throw new HttpException(
        'Too many failed login attempts for this account. Please try again after 15 minutes.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    if (entry.lockedUntil > 0 && entry.lockedUntil <= Date.now()) {
      this.staffLoginFailures.delete(accountKey);
    }
  }

  private recordStaffLoginFailure(accountKey: string): void {
    const prev = this.staffLoginFailures.get(accountKey);
    const nextCount = (prev?.count ?? 0) + 1;
    const lockedUntil =
      nextCount >= AuthService.STAFF_MAX_FAILED_ATTEMPTS
        ? Date.now() + AuthService.STAFF_LOCKOUT_MS
        : 0;
    this.staffLoginFailures.set(accountKey, { count: nextCount, lockedUntil });
  }

  private clearStaffLoginFailures(accountKey: string): void {
    this.staffLoginFailures.delete(accountKey);
  }

  /**
   * Admin Login (Argon2id + Active Check + Per-Account Lockout)
   */
  async loginAdmin(
    dto: AdminLoginDto,
    meta?: { userAgent?: string; ipAddress?: string },
  ) {
    if (!dto.email && !dto.adminCode) {
      throw new BadRequestException('Either email or adminCode must be provided');
    }

    const query: Record<string, unknown> = { role: 'admin' };
    if (dto.email) query.email = dto.email.toLowerCase().trim();
    if (dto.adminCode) query.adminCode = dto.adminCode.trim();

    const user = await this.userModel.findOne(query).select('+passwordHash');
    if (!user) {
      throw new UnauthorizedException('Invalid administrator credentials');
    }

    if (user.status !== 'active') {
      throw new ForbiddenException('Admin account is inactive or disabled. Contact Super Admin.');
    }

    const accountKey = `admin:${user._id.toString()}`;
    this.checkStaffAccountLockout(accountKey);

    if (!user.passwordHash) {
      throw new UnauthorizedException('Password authentication not configured for this account');
    }

    const isMatch = await argon2.verify(user.passwordHash, dto.password);
    if (!isMatch) {
      this.recordStaffLoginFailure(accountKey);
      throw new UnauthorizedException('Invalid administrator credentials');
    }

    this.clearStaffLoginFailures(accountKey);
    return this.createSessionAndTokens(user, meta);
  }

  /**
   * Super Admin Login (Argon2id + Active Check + Per-Account Lockout)
   */
  async loginSuperAdmin(
    dto: SuperAdminLoginDto,
    meta?: { userAgent?: string; ipAddress?: string },
  ) {
    const user = await this.userModel
      .findOne({ email: dto.email.toLowerCase().trim(), role: 'super_admin' })
      .select('+passwordHash');

    if (!user) {
      throw new UnauthorizedException('Invalid super administrator credentials');
    }

    if (user.status !== 'active') {
      throw new ForbiddenException('Super Admin account is inactive or locked');
    }

    const accountKey = `super_admin:${user._id.toString()}`;
    this.checkStaffAccountLockout(accountKey);

    if (!user.passwordHash) {
      throw new UnauthorizedException('Password authentication not configured for this account');
    }

    const isMatch = await argon2.verify(user.passwordHash, dto.password);
    if (!isMatch) {
      this.recordStaffLoginFailure(accountKey);
      throw new UnauthorizedException('Invalid super administrator credentials');
    }

    this.clearStaffLoginFailures(accountKey);
    return this.createSessionAndTokens(user, meta);
  }

  /**
   * Refresh Token Rotation with Reuse Detection
   */
  async refreshSession(
    dto: RefreshTokenDto,
    meta?: { userAgent?: string; ipAddress?: string },
  ) {
    if (!dto.refreshToken || !dto.refreshToken.trim()) {
      throw new UnauthorizedException('Refresh token is required');
    }
    const tokenHash = this.hashToken(dto.refreshToken);
    const legacyHash = crypto.createHash('sha256').update(dto.refreshToken).digest('hex');
    const hashCandidates = tokenHash === legacyHash ? tokenHash : { $in: [tokenHash, legacyHash] };

    const session = await this.sessionModel.findOne({ refreshTokenHash: hashCandidates });

    if (!session) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // REUSE DETECTION: If this refresh token was already revoked, a token replay attack is occurring!
    if (session.revokedAt !== null) {
      // Revoke all active sessions for this user immediately
      await this.sessionModel.updateMany(
        { userId: session.userId, revokedAt: null },
        { revokedAt: new Date() },
      );
      throw new UnauthorizedException(
        'Security Alert: Compromised refresh token detected. All active sessions have been terminated.',
      );
    }

    if (new Date() > session.expiresAt) {
      await this.sessionModel.findByIdAndUpdate(session._id, { revokedAt: new Date() });
      throw new UnauthorizedException('Refresh token has expired. Please log in again.');
    }

    // Revoke old session
    await this.sessionModel.findByIdAndUpdate(session._id, { revokedAt: new Date() });

    const user = await this.userModel.findById(session.userId);
    if (!user || user.status !== 'active') {
      throw new UnauthorizedException('User account no longer active');
    }

    // Citizens may only refresh when bound to an OTP-verified mobile number;
    // reject any random/unverified citizen record so it cannot stay logged in.
    if (user.role === 'citizen' && !user.mobileNumber?.trim()) {
      throw new UnauthorizedException('Citizen account has no OTP-verified mobile number');
    }

    // Defense in depth: for citizens, ensure the session's userId matches the OTP-verified mobile
    // The session was found by refreshTokenHash which is unique per session and tied to userId,
    // so this is already enforced. But we explicitly verify the user has a verified mobile
    // to prevent any edge case where a session could be misattributed.
    if (user.role === 'citizen') {
      const normalizedMobile = normalizeIndianMobile(user.mobileNumber);
      if (!normalizedMobile || normalizedMobile !== user.mobileNumber?.trim()) {
        throw new UnauthorizedException('Citizen session mobile number mismatch');
      }
    }

    // Issue new pair
    return this.createSessionAndTokens(user, meta);
  }

  /**
   * Logout (revokes session)
   */
  async logout(sessionId: string) {
    if (Types.ObjectId.isValid(sessionId)) {
      await this.sessionModel.findByIdAndUpdate(sessionId, { revokedAt: new Date() });
    }
    return { success: true, message: 'Logged out successfully' };
  }

  /**
   * Changes password for an authenticated Admin or Super Admin after verifying current password.
   */
  async changeStaffPassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    meta?: { ipAddress?: string; userAgent?: string },
  ) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new UnauthorizedException('Invalid user session.');
    }

    const user = await this.userModel.findById(userId);
    if (!user || user.status !== 'active' || (user.role !== 'admin' && user.role !== 'super_admin')) {
      throw new UnauthorizedException('Staff account is not active.');
    }

    if (!user.passwordHash) {
      throw new UnauthorizedException('Password credentials are not configured for this account.');
    }

    const matchesCurrent = await argon2.verify(user.passwordHash, currentPassword);
    if (!matchesCurrent) {
      throw new UnauthorizedException('Current password is incorrect.');
    }

    const minLength = user.role === 'super_admin' ? 10 : 8;
    if (newPassword.length < minLength) {
      throw new BadRequestException(
        `New password must be at least ${minLength} characters long.`,
      );
    }

    if (newPassword === currentPassword) {
      throw new BadRequestException('New password must be different from your current password.');
    }

    const nextHash = await this.hashPassword(newPassword);
    await this.userModel.findByIdAndUpdate(user._id, {
      $set: { passwordHash: nextHash },
    });

    return {
      success: true,
      message: 'Password updated successfully.',
    };
  }
}
