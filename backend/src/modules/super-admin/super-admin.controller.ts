import {
  Controller,
  Get,
  Post,
  Patch,
  Put,
  Param,
  Body,
  Query,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import { SuperAdminService } from './super-admin.service';
import { QueryAdminsDto } from './dto/query-admins.dto';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminStatusDto } from './dto/update-admin-status.dto';
import { AssignAdminDto } from './dto/assign-admin.dto';
import { QueryAuditLogsDto } from './dto/query-audit-logs.dto';
import { UpdatePlatformSettingsDto } from './dto/update-platform-settings.dto';
import { UpdateSuperAdminProfileDto } from './dto/update-super-admin-profile.dto';
import { CreateSuperAdminSchemeDto } from './dto/create-scheme.dto';

@ApiTags('Super Admin Governance & Audit')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('super_admin')
@Controller('super-admin')
export class SuperAdminController {
  constructor(private readonly superAdminService: SuperAdminService) {}

  @Get('dashboard')
  @ApiOperation({
    summary: 'Platform-wide oversight dashboard metrics',
    description: 'Retrieves user volumes, administrator statuses, application counts, and recent audit activity.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Dashboard metrics retrieved' })
  async getDashboard() {
    const data = await this.superAdminService.getDashboard();
    return { success: true, data };
  }

  @Get('admins')
  @ApiOperation({
    summary: 'List administrators directory',
    description: 'Returns paginated list of administrators enriched with their assigned districts and schemes.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Admin directory retrieved' })
  async getAdmins(@Query() query: QueryAdminsDto): Promise<{ success: boolean; items: any[]; pagination: any }> {
    const result = await this.superAdminService.getAdmins(query);
    return { success: true, ...result };
  }

  @Post('admins')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new District Admin account',
    description: 'Creates an active administrator with Argon2id password hashing and emits an audit log.',
  })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Administrator created' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Email or Staff ID already exists' })
  async createAdmin(
    @Body() dto: CreateAdminDto,
    @CurrentUser() superAdmin: AuthenticatedUser,
  ) {
    const data = await this.superAdminService.createAdmin(dto, superAdmin);
    return { success: true, data };
  }

  @Get('admins/:id')
  @ApiOperation({
    summary: 'Get administrator details',
    description: 'Retrieves admin user details along with active district & scheme assignments.',
  })
  @ApiParam({ name: 'id', description: 'Admin user ObjectId' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Admin details retrieved' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Admin not found' })
  async getAdminById(@Param('id') id: string): Promise<{ success: boolean; data: any }> {
    const data = await this.superAdminService.getAdminById(id);
    return { success: true, data };
  }

  @Patch('admins/:id/status')
  @ApiOperation({
    summary: 'Toggle administrator active/inactive status',
    description: 'Toggles status. Inactive admins are blocked from login and assignment. Emits immutable audit log.',
  })
  @ApiParam({ name: 'id', description: 'Admin user ObjectId' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Status updated' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Admin not found' })
  async updateAdminStatus(
    @Param('id') id: string,
    @Body() dto: UpdateAdminStatusDto,
    @CurrentUser() superAdmin: AuthenticatedUser,
  ) {
    const data = await this.superAdminService.updateAdminStatus(id, dto.status, superAdmin);
    return { success: true, data };
  }

  @Put('assignments/:adminId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Assign districts and schemes to administrator',
    description: 'Assigns authority. Performs overlap detection; requires confirmOverlap=true if conflicting with existing active admins.',
  })
  @ApiParam({ name: 'adminId', description: 'Admin user ObjectId' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Assignment persisted' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Overlap detected without confirmation flag' })
  async assignAdmin(
    @Param('adminId') adminId: string,
    @Body() dto: AssignAdminDto,
    @CurrentUser() superAdmin: AuthenticatedUser,
  ) {
    const data = await this.superAdminService.assignAdmin(adminId, dto, superAdmin);
    return { success: true, data };
  }

  @Get('audit-logs')
  @ApiOperation({
    summary: 'Query immutable platform audit trail',
    description: 'Multi-parameter chronological audit log query across admin status, workflows, assignments, and settings.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Audit logs retrieved' })
  async queryAuditLogs(@Query() query: QueryAuditLogsDto) {
    const result = await this.superAdminService.queryAuditLogs(query);
    return { success: true, ...result };
  }

  @Get('settings')
  @ApiOperation({
    summary: 'Get platform singleton settings',
    description: 'Retrieves Swasth Bharat Yojna platform disclosures, languages, and contact parameters.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Settings retrieved' })
  async getPlatformSettings() {
    const data = await this.superAdminService.getPlatformSettings();
    return { success: true, data };
  }

  @Patch('settings')
  @ApiOperation({
    summary: 'Update platform singleton settings',
    description: 'Updates configuration. Strictly rejects illegal claims to government authority or insurance card issuance.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Settings updated' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Prohibited government or insurer authority claim' })
  async updatePlatformSettings(
    @Body() dto: UpdatePlatformSettingsDto,
    @CurrentUser() superAdmin: AuthenticatedUser,
  ) {
    const data = await this.superAdminService.updatePlatformSettings(dto, superAdmin);
    return { success: true, data };
  }

  @Get('profile')
  @ApiOperation({
    summary: 'Get Super Admin profile',
    description: 'Retrieves authenticated Super Admin user profile.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Profile retrieved' })
  async getProfile(@CurrentUser() superAdmin: AuthenticatedUser) {
    const data = await this.superAdminService.getProfile(superAdmin.userId);
    return { success: true, data };
  }

  @Patch('profile')
  @ApiOperation({
    summary: 'Update Super Admin profile',
    description: 'Updates display name and contact display info. Emits audit log.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Profile updated' })
  async updateProfile(
    @Body() dto: UpdateSuperAdminProfileDto,
    @CurrentUser() superAdmin: AuthenticatedUser,
  ) {
    const data = await this.superAdminService.updateProfile(superAdmin.userId, dto, superAdmin);
    return { success: true, data };
  }

  @Get('schemes')
  @ApiOperation({
    summary: 'List owner-approved schemes for admin assignments',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Schemes retrieved' })
  async getSchemes() {
    const items = await this.superAdminService.listSchemes();
    return { success: true, items };
  }

  @Post('schemes')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new owner-approved scheme for admin assignments',
  })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Scheme created' })
  async createScheme(
    @Body() dto: CreateSuperAdminSchemeDto,
    @CurrentUser() superAdmin: AuthenticatedUser,
  ) {
    const data = await this.superAdminService.createScheme(dto, superAdmin);
    return { success: true, data };
  }
}
