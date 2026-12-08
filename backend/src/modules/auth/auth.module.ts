import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User, UserSchema } from './schemas/user.schema';
import { Session, SessionSchema } from './schemas/session.schema';
import { ConsentLog, ConsentLogSchema } from './schemas/consent-log.schema';
import { AuthService } from './auth.service';
import {
  CitizenAuthController,
  AdminAuthController,
  SuperAdminAuthController,
  SessionAuthController,
} from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { OTP_PROVIDER_PORT } from '../../infrastructure/integrations/ports/otp-provider.port';
import { SmsOtpProviderAdapter } from '../../infrastructure/integrations/otp/dev-otp-provider.adapter';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Session.name, schema: SessionSchema },
      { name: ConsentLog.name, schema: ConsentLogSchema },
    ]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_ACCESS_SECRET'),
        signOptions: {
          expiresIn: (config.get<string>('JWT_ACCESS_TTL') || '365d') as any,
        },
      }),
    }),
  ],
  controllers: [
    CitizenAuthController,
    AdminAuthController,
    SuperAdminAuthController,
    SessionAuthController,
  ],
  providers: [
    AuthService,
    JwtStrategy,
    {
      provide: OTP_PROVIDER_PORT,
      useClass: SmsOtpProviderAdapter,
    },
  ],
  exports: [AuthService, JwtModule, PassportModule],
})
export class AuthModule {}
