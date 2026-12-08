import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  Res,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { Response } from 'express';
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
import { CurrentAdminScope } from '@/common/decorators/current-admin-scope.decorator';
import { AdminScopeGuard, AdminScope } from './guards/admin-scope.guard';
import { ApplicationsService } from './applications.service';
import { QueryApplicationsDto } from './dto/query-applications.dto';
import { ReviewDocumentDto } from './dto/review-document.dto';
import { AdditionalDocRequestDto } from './dto/additional-doc-request.dto';
import { TransitionStatusDto } from './dto/transition-status.dto';
import { sendDocumentDownloadResponse } from '@/infrastructure/storage/document-stream.util';

@ApiTags('Admin Applications & Operations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, AdminScopeGuard)
@Roles('admin', 'super_admin')
@Controller('admin')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Get('dashboard')
  @ApiOperation({
    summary: 'Get operational dashboard metrics',
    description: 'Returns application counts by status and recent submissions strictly scoped to assigned District + Scheme.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Dashboard metrics retrieved' })
  async getDashboard(@CurrentAdminScope() scope: AdminScope) {
    const data = await this.applicationsService.getDashboardMetrics(scope);
    return { success: true, data };
  }

  @Get('profile')
  @ApiOperation({
    summary: 'Get Admin profile and scope',
    description: 'Returns administrator details and their effective assigned District and Scheme codes.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Profile and assignments retrieved' })
  async getProfile(@CurrentUser() user: AuthenticatedUser) {
    const data = await this.applicationsService.getAdminProfile(user.userId);
    return { success: true, data };
  }

  @Get('applications')
  @ApiOperation({
    summary: 'Query scoped applications',
    description: 'Returns paginated applications strictly filtered by admin assigned District + Scheme combination.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Applications retrieved' })
  async getApplications(
    @Query() query: QueryApplicationsDto,
    @CurrentAdminScope() scope: AdminScope,
  ) {
    const result = await this.applicationsService.getApplications(scope, query);
    return { success: true, ...result };
  }

  @Get('applications/:id')
  @ApiOperation({
    summary: 'Get application details',
    description: 'Returns single application with document reviews, audit notes, and workflow history.',
  })
  @ApiParam({ name: 'id', description: 'Application ObjectId or referenceId' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Application found' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'ADMIN_SCOPE_FORBIDDEN' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Application not found' })
  async getApplicationById(
    @Param('id') id: string,
    @CurrentAdminScope() scope: AdminScope,
  ) {
    const data = await this.applicationsService.getApplicationById(id, scope);
    return { success: true, data };
  }

  @Get('applications/:id/documents/:docId/stream')
  @ApiOperation({
    summary: 'Stream/download an attached citizen document for Admin or Super Admin review',
    description:
      'Enforces District + Scheme AdminScope (or Super Admin oversight) and streams the file from GridFS or local storage.',
  })
  @ApiParam({ name: 'id', description: 'Application ObjectId or referenceId' })
  @ApiParam({ name: 'docId', description: 'CitizenDocument ObjectId' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Document binary stream' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'ADMIN_SCOPE_FORBIDDEN' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Document or file not found' })
  async streamApplicationDocument(
    @Param('id') id: string,
    @Param('docId') docId: string,
    @CurrentAdminScope() scope: AdminScope,
    @Res() res: Response,
  ) {
    const payload = await this.applicationsService.getApplicationDocumentDownloadPayload(
      id,
      docId,
      scope,
    );
    sendDocumentDownloadResponse(res, payload);
  }

  @Post('applications/:id/documents/:docId/review')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Review an uploaded application document',
    description: 'Accept or request correction for a specific uploaded document with mandatory explanation.',
  })
  @ApiParam({ name: 'id', description: 'Application ID or referenceId' })
  @ApiParam({ name: 'docId', description: 'Document ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Document review recorded' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Document already reviewed with this decision' })
  async reviewDocument(
    @Param('id') id: string,
    @Param('docId') docId: string,
    @Body() dto: ReviewDocumentDto,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentAdminScope() scope: AdminScope,
  ) {
    const data = await this.applicationsService.reviewDocument(
      id,
      docId,
      dto,
      user,
      scope,
    );
    return { success: true, data };
  }

  @Post('applications/:id/additional-document-requests')
  @ApiOperation({
    summary: 'Request additional document from citizen',
    description: 'Appends an additional document request and auto-transitions application to additional_documents_required.',
  })
  @ApiParam({ name: 'id', description: 'Application ID or referenceId' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Additional document request issued' })
  async requestAdditionalDocument(
    @Param('id') id: string,
    @Body() dto: AdditionalDocRequestDto,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentAdminScope() scope: AdminScope,
  ) {
    const data = await this.applicationsService.requestAdditionalDocument(
      id,
      dto,
      user,
      scope,
    );
    return { success: true, data };
  }

  @Patch('applications/:id/status')
  @ApiOperation({
    summary: 'Transition application workflow status',
    description: 'Transitions status strictly following Swasth Bharat Yojna ALLOWED_STATUS_TRANSITIONS state machine.',
  })
  @ApiParam({ name: 'id', description: 'Application ID or referenceId' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Status transitioned successfully' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'INVALID_TRANSITION' })
  async transitionStatus(
    @Param('id') id: string,
    @Body() dto: TransitionStatusDto,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentAdminScope() scope: AdminScope,
  ) {
    const data = await this.applicationsService.transitionStatus(
      id,
      dto,
      user,
      scope,
    );
    return { success: true, data };
  }
}
