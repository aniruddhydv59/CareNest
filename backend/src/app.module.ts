import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { validateEnv } from '@/config/env.validation';
import { appConfig } from '@/config/app.config';
import { databaseConfig } from '@/config/database.config';
import { DatabaseModule } from '@/infrastructure/database/database.module';
import { HealthModule } from '@/modules/health/health.module';
import { CatalogModule } from '@/modules/catalog/catalog.module';
import { HospitalsModule } from '@/modules/hospitals/hospitals.module';
import { AuthModule } from '@/modules/auth/auth.module';
import { CitizensModule } from '@/modules/citizens/citizens.module';
import { VerificationModule } from '@/modules/verification/verification.module';
import { AuditModule } from '@/modules/audit/audit.module';
import { ApplicationsModule } from '@/modules/applications/applications.module';
import { SuperAdminModule } from '@/modules/super-admin/super-admin.module';
import { GlobalHttpExceptionFilter } from '@/common/filters/global-http-exception.filter';
import { RequestIdInterceptor } from '@/common/interceptors/request-id.interceptor';
import { GlobalValidationPipe } from '@/common/pipes/global-validation.pipe';
import { StructuredLoggerService } from '@/infrastructure/logger/logger.service';
import { SharedRateLimitStore } from '@/infrastructure/rate-limit/shared-rate-limit.store';
import { RateLimitGuard } from '@/infrastructure/rate-limit/rate-limit.guard';

@Module({
  imports: [
    // Configuration Module with fail-fast Zod validation
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
      load: [appConfig, databaseConfig],
      envFilePath: ['.env.local', '.env'],
    }),

    // Rate Limiting Protection
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.get<number>('app.throttleTtl', 60) * 1000,
          limit: config.get<number>('app.throttleLimit', 300),
        },
      ],
    }),

    // MongoDB Mongoose Connection
    DatabaseModule,

    // Health and Liveness Probes
    HealthModule,

    // Public Catalog & Contact Inquiries
    CatalogModule,

    // Verified Hospitals Finder
    HospitalsModule,

    // Authentication & Role Session Management
    AuthModule,

    // Citizen Profiles, Family & Document Management
    CitizensModule,

    // Member Profile Verification & ₹50 Payment Gateway
    VerificationModule,

    // Immutable Global Audit Trail
    AuditModule,

    // Admin Operational Portal & Application Processing
    ApplicationsModule,

    // Super Admin Governance & Global Audit Trail
    SuperAdminModule,
  ],
  providers: [
    StructuredLoggerService,
    SharedRateLimitStore,
    // Global Multi-Instance Shared Rate Limiting Guard
    {
      provide: APP_GUARD,
      useClass: RateLimitGuard,
    },
    // Global Sanitized Error Envelope Filter
    {
      provide: APP_FILTER,
      useClass: GlobalHttpExceptionFilter,
    },
    // Global Request-ID Interceptor
    {
      provide: APP_INTERCEPTOR,
      useClass: RequestIdInterceptor,
    },
    // Global Strict DTO Validation Pipe
    {
      provide: APP_PIPE,
      useClass: GlobalValidationPipe,
    },
  ],
})
export class AppModule {}
