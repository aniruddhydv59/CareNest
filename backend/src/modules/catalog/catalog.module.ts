import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  InsurancePlan,
  InsurancePlanSchema,
} from './schemas/insurance-plan.schema';
import {
  ContactInquiry,
  ContactInquirySchema,
} from './schemas/contact-inquiry.schema';
import {
  HealthScheme,
  HealthSchemeSchema,
} from './schemas/health-scheme.schema';
import {
  MemberVerification,
  MemberVerificationSchema,
} from '@/modules/verification/schemas/member-verification.schema';
import {
  Application,
  ApplicationSchema,
} from '@/modules/applications/schemas/application.schema';
import { User, UserSchema } from '@/modules/auth/schemas/user.schema';
import { CatalogService } from './catalog.service';
import { CatalogController, ContactController } from './catalog.controller';
import { PublicFragmentCacheService } from '@/infrastructure/cache/public-fragment-cache.service';
import { ContactMailService } from '@/infrastructure/mail/contact-mail.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: InsurancePlan.name, schema: InsurancePlanSchema },
      { name: ContactInquiry.name, schema: ContactInquirySchema },
      { name: HealthScheme.name, schema: HealthSchemeSchema },
      { name: MemberVerification.name, schema: MemberVerificationSchema },
      { name: Application.name, schema: ApplicationSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [CatalogController, ContactController],
  providers: [CatalogService, PublicFragmentCacheService, ContactMailService],
  exports: [CatalogService, PublicFragmentCacheService],
})
export class CatalogModule {}
