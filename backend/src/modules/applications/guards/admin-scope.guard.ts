import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  AdminAssignment,
  AdminAssignmentDocument,
} from '@/modules/super-admin/schemas/admin-assignment.schema';

export interface AdminScope {
  districtCodes: string[];
  schemeIds: string[];
}

@Injectable()
export class AdminScopeGuard implements CanActivate {
  constructor(
    @InjectModel(AdminAssignment.name)
    private readonly assignmentModel: Model<AdminAssignmentDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    // Super Admin has platform-wide oversight
    if (user.role === 'super_admin') {
      request.adminScope = {
        districtCodes: ['*'],
        schemeIds: ['*'],
      };
      return true;
    }

    if (user.role !== 'admin') {
      throw new ForbiddenException('Access restricted to administrative personnel');
    }

    const assignment = await this.assignmentModel.findOne({
      adminUserId: new Types.ObjectId(user.userId),
    });

    if (
      !assignment ||
      (!assignment.districtCodes?.length && !assignment.schemeIds?.length)
    ) {
      throw new ForbiddenException(
        'ADMIN_SCOPE_FORBIDDEN: Admin account has not been assigned to any District or Scheme scope.',
      );
    }

    request.adminScope = {
      districtCodes: assignment.districtCodes || [],
      schemeIds: assignment.schemeIds || [],
    };

    return true;
  }
}
