import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AdminScope } from '@/modules/applications/guards/admin-scope.guard';

export const CurrentAdminScope = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AdminScope => {
    const request = ctx.switchToHttp().getRequest();
    return request.adminScope || { districtCodes: [], schemeIds: [] };
  },
);
