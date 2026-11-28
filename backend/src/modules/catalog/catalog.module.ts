import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  InsurancePlan,
  InsurancePlanSchema,
} from './schemas/insurance-plan.schema';
import {
  HealthScheme,
  HealthSchemeSchema,
} from './schemas/health-scheme.schema';
import {
  ContactInquiry,
  ContactInquirySchema,
} from './schemas/contact-inquiry.schema';
import { CatalogService } from './catalog.service';
import { CatalogController, ContactController } from './catalog.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: InsurancePlan.name, schema: InsurancePlanSchema },
      { name: HealthScheme.name, schema: HealthSchemeSchema },
      { name: ContactInquiry.name, schema: ContactInquirySchema },
    ]),
  ],
  controllers: [CatalogController, ContactController],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
