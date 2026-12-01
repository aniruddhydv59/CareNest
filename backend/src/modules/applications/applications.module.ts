import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Application, ApplicationSchema } from './schemas/application.schema';
import {
  AdminAssignment,
  AdminAssignmentSchema,
} from '@/modules/super-admin/schemas/admin-assignment.schema';
import { User, UserSchema } from '@/modules/auth/schemas/user.schema';
import { ApplicationsService } from './applications.service';
import { ApplicationsController } from './applications.controller';
import { CitizenApplicationsController } from './citizen-applications.controller';
import { AdminScopeGuard } from './guards/admin-scope.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Application.name, schema: ApplicationSchema },
      { name: AdminAssignment.name, schema: AdminAssignmentSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [ApplicationsController, CitizenApplicationsController],
  providers: [ApplicationsService, AdminScopeGuard],
  exports: [ApplicationsService, AdminScopeGuard],
})
export class ApplicationsModule {}
