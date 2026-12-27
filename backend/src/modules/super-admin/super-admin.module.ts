import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '@/modules/auth/schemas/user.schema';
import {
  AdminAssignment,
  AdminAssignmentSchema,
} from './schemas/admin-assignment.schema';
import {
  PlatformSettings,
  PlatformSettingsSchema,
} from './schemas/platform-settings.schema';
import {
  Application,
  ApplicationSchema,
} from '@/modules/applications/schemas/application.schema';
import {
  HealthScheme,
  HealthSchemeSchema,
} from '@/modules/catalog/schemas/health-scheme.schema';
import { SuperAdminService } from './super-admin.service';
import { SuperAdminController } from './super-admin.controller';
import { AuditModule } from '@/modules/audit/audit.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: AdminAssignment.name, schema: AdminAssignmentSchema },
      { name: PlatformSettings.name, schema: PlatformSettingsSchema },
      { name: Application.name, schema: ApplicationSchema },
      { name: HealthScheme.name, schema: HealthSchemeSchema },
    ]),
    AuditModule,
  ],
  controllers: [SuperAdminController],
  providers: [SuperAdminService],
  exports: [SuperAdminService],
})
export class SuperAdminModule {}
