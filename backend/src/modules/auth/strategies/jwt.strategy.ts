import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from '@/modules/auth/schemas/user.schema';
import { Session, SessionDocument } from '@/modules/auth/schemas/session.schema';
import { AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import { extractAccessTokenFromCookie } from '@/modules/auth/auth-cookies.util';

export interface JwtPayload {
  sub: string;
  role: 'citizen' | 'admin' | 'super_admin';
  sessionId: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    @InjectModel(Session.name)
    private readonly sessionModel: Model<SessionDocument>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        extractAccessTokenFromCookie,
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_ACCESS_SECRET')!,
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    if (!payload.sessionId || !Types.ObjectId.isValid(payload.sessionId)) {
      throw new UnauthorizedException('Invalid or missing session identifier');
    }

    const session = await this.sessionModel.findById(payload.sessionId).lean();
    if (!session) {
      throw new UnauthorizedException('Session not found or has expired');
    }
    if (session.revokedAt) {
      throw new UnauthorizedException('Session has been revoked');
    }
    if (session.expiresAt && new Date(session.expiresAt).getTime() < Date.now()) {
      throw new UnauthorizedException('Session has expired');
    }

    const user = await this.userModel.findById(payload.sub).select('+status').lean();

    if (!user) {
      throw new UnauthorizedException('User account not found');
    }

    if (user.status !== 'active') {
      throw new UnauthorizedException('User account is inactive or locked');
    }

    // Citizens may only hold a session when bound to an OTP-verified mobile number;
    // reject any random/unverified citizen record so it cannot stay logged in.
    if (user.role === 'citizen' && !user.mobileNumber?.trim()) {
      throw new UnauthorizedException('Citizen account has no OTP-verified mobile number');
    }

    return {
      userId: user._id.toString(),
      role: user.role,
      sessionId: payload.sessionId,
      mobileNumber: user.mobileNumber || undefined,
      email: user.email || undefined,
      adminCode: user.adminCode || undefined,
      superAdminCode: user.superAdminCode || undefined,
    };
  }
}
