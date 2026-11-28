import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '@/modules/auth/schemas/user.schema';
import { AuthenticatedUser } from '@/common/decorators/current-user.decorator';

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
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_ACCESS_SECRET')!,
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    const user = await this.userModel.findById(payload.sub).select('+status').lean();

    if (!user) {
      throw new UnauthorizedException('User account not found');
    }

    if (user.status !== 'active') {
      throw new UnauthorizedException('User account is inactive or locked');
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
