import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Application, ApplicationSchema } from './schemas/application.schema';
import {
  AdminAssignment,
  AdminAssignmentSchema,
} from '@/modules/super-admin/schemas/admin-assignment.schema';
import { User, UserSchema } from '@/modules/auth/schemas/user.schema';
import {
  CitizenDocument,
  CitizenDocumentSchema,
} from '@/modules/citizens/schemas/citizen-document.schema';
import {
  HealthScheme,
  HealthSchemeSchema,
} from '@/modules/catalog/schemas/health-scheme.schema';
import {
  MemberVerification,
  MemberVerificationSchema,
} from '@/modules/verification/schemas/member-verification.schema';
import { CitizensModule } from '@/modules/citizens/citizens.module';
import { ContactMailService } from '@/infrastructure/mail/contact-mail.service';
import { ApplicationsService } from './applications.service';
import { ApplicationsController } from './applications.controller';
import { CitizenApplicationsController } from './citizen-applications.controller';
import { AdminScopeGuard } from './guards/admin-scope.guard';

@Module({
  imports: [
    CitizensModule,
    MongooseModule.forFeature([
      { name: Application.name, schema: ApplicationSchema },
      { name: AdminAssignment.name, schema: AdminAssignmentSchema },
      { name: User.name, schema: UserSchema },
      { name: CitizenDocument.name, schema: CitizenDocumentSchema },
      { name: HealthScheme.name, schema: HealthSchemeSchema },
      { name: MemberVerification.name, schema: MemberVerificationSchema },
    ]),
  ],
  controllers: [ApplicationsController, CitizenApplicationsController],
  providers: [ApplicationsService, AdminScopeGuard, ContactMailService],
  exports: [ApplicationsService, AdminScopeGuard],
})
export class ApplicationsModule {}
