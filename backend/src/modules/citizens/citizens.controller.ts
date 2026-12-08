import {
  Controller,
  Get,
  Put,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Optional,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Req,
  Res,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request, Response } from 'express';
import { clearAuthCookies } from '../auth/auth-cookies.util';
import type { ConsentType } from '../auth/schemas/consent-log.schema';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import { CitizensService } from './citizens.service';
import { UpdateCitizenProfileDto } from './dto/update-profile.dto';
import {
  CreateFamilyMemberDto,
  UpdateFamilyMemberDto,
} from './dto/family-member.dto';
import { UploadDocumentMetadataDto } from './dto/upload-document.dto';
import { sendDocumentDownloadResponse } from '@/infrastructure/storage/document-stream.util';

@ApiTags('Citizen Portal')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('citizen')
@Controller('citizen')
export class CitizensController {
  constructor(
    private readonly citizensService: CitizensService,
    @Optional() private readonly configService?: ConfigService,
  ) {}

  // -------------------------------------------------------------
  // PROFILE ENDPOINTS
  // -------------------------------------------------------------
  @Get('profile')
  @ApiOperation({
    summary: 'Get citizen personal profile & 7-field readiness status',
    description: 'Returns profile details and computes profile readiness for the ₹50 verification workflow.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Citizen profile retrieved' })
  async getProfile(@CurrentUser() user: AuthenticatedUser) {
    const result = await this.citizensService.getProfile(user.userId);
    return { success: true, data: result };
  }

  @Put('profile')
  @ApiOperation({
    summary: 'Update citizen personal profile',
    description: 'Updates demographic and address fields; recalculates readiness score.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Citizen profile updated' })
  async updateProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateCitizenProfileDto,
  ) {
    const result = await this.citizensService.updateProfile(user.userId, dto);
    return { success: true, message: 'Profile updated successfully', data: result };
  }

  // -------------------------------------------------------------
  // FAMILY MEMBERS ENDPOINTS
  // -------------------------------------------------------------
  @Get('family')
  @ApiOperation({
    summary: 'List household family members',
    description: 'Returns active family members (strictly spouse, child, parent, sibling).',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Family members list retrieved' })
  async getFamily(@CurrentUser() user: AuthenticatedUser) {
    const members = await this.citizensService.getFamilyMembers(user.userId);
    return { success: true, data: members };
  }

  @Post('family')
  @ApiOperation({
    summary: 'Add family member to household roster',
    description: 'Enforces strict relationship constraint: spouse, child, parent, or sibling.',
  })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Family member added' })
  async addFamilyMember(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateFamilyMemberDto,
  ) {
    const member = await this.citizensService.addFamilyMember(user.userId, dto);
    return { success: true, message: 'Family member added successfully', data: member };
  }

  @Get('family/:memberId')
  @ApiOperation({ summary: 'Get single family member details' })
  async getFamilyMember(
    @CurrentUser() user: AuthenticatedUser,
    @Param('memberId') memberId: string,
  ) {
    const member = await this.citizensService.getFamilyMemberById(user.userId, memberId);
    return { success: true, data: member };
  }

  @Put('family/:memberId')
  @ApiOperation({ summary: 'Update family member details' })
  async updateFamilyMember(
    @CurrentUser() user: AuthenticatedUser,
    @Param('memberId') memberId: string,
    @Body() dto: UpdateFamilyMemberDto,
  ) {
    const member = await this.citizensService.updateFamilyMember(user.userId, memberId, dto);
    return { success: true, message: 'Family member updated successfully', data: member };
  }

  @Delete('family/:memberId')
  @ApiOperation({ summary: 'Soft-delete family member' })
  async removeFamilyMember(
    @CurrentUser() user: AuthenticatedUser,
    @Param('memberId') memberId: string,
  ) {
    const result = await this.citizensService.removeFamilyMember(user.userId, memberId);
    return result;
  }

  // -------------------------------------------------------------
  // DOCUMENT MANAGEMENT ENDPOINTS
  // -------------------------------------------------------------
  @Get('documents')
  @ApiOperation({
    summary: 'List citizen uploaded documents',
    description: 'Returns active document metadata without exposing internal storage keys.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Documents list retrieved' })
  async getDocuments(@CurrentUser() user: AuthenticatedUser) {
    const docs = await this.citizensService.getDocuments(user.userId);
    return { success: true, data: docs };
  }

  @Post('documents')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Upload document with server-side magic-byte inspection',
    description: 'Uploads <= 2 MB PDF/JPG/PNG file; verifies binary file header magic bytes.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        name: { type: 'string', example: 'Aadhaar Card' },
        category: { type: 'string', example: 'identity_proof' },
        associatedPersonType: { type: 'string', example: 'self' },
        associatedPersonId: { type: 'string' },
        description: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Document uploaded' })
  async uploadDocument(
    @CurrentUser() user: AuthenticatedUser,
    @UploadedFile() file: any,
    @Body() dto: UploadDocumentMetadataDto,
  ) {
    const doc = await this.citizensService.uploadDocument(user.userId, file, dto);
    return { success: true, message: 'Document uploaded successfully', data: doc };
  }

  @Get('documents/:documentId')
  @ApiOperation({ summary: 'Get document metadata' })
  async getDocument(
    @CurrentUser() user: AuthenticatedUser,
    @Param('documentId') documentId: string,
  ) {
    const doc = await this.citizensService.getDocumentById(user.userId, documentId);
    return {
      success: true,
      data: {
        id: doc._id.toString(),
        name: doc.name,
        category: doc.category,
        fileName: doc.fileName,
        mimeType: doc.mimeType,
        fileSizeBytes: doc.fileSizeBytes,
        status: doc.status,
        sha256: doc.sha256,
        createdAt: doc.createdAt,
      },
    };
  }

  @Delete('documents/:documentId')
  @ApiOperation({ summary: 'Soft-delete document' })
  async removeDocument(
    @CurrentUser() user: AuthenticatedUser,
    @Param('documentId') documentId: string,
  ) {
    const result = await this.citizensService.removeDocument(user.userId, documentId);
    return result;
  }

  @Get('documents/:documentId/stream')
  @ApiOperation({
    summary: 'Download/stream private document file',
    description: 'Streams file strictly to the authenticated document owner.',
  })
  async streamDocument(
    @CurrentUser() user: AuthenticatedUser,
    @Param('documentId') documentId: string,
    @Res() res: Response,
  ) {
    const payload = await this.citizensService.getDocumentDownloadPayload(
      user.userId,
      documentId,
    );
    sendDocumentDownloadResponse(res, payload);
  }

  // -------------------------------------------------------------
  // PREFERRED HOSPITALS ENDPOINTS
  // -------------------------------------------------------------
  @Get('hospitals/preferred')
  @ApiOperation({ summary: 'Get citizen saved preferred hospitals' })
  async getPreferredHospitals(@CurrentUser() user: AuthenticatedUser) {
    const hospitals = await this.citizensService.getPreferredHospitals(user.userId);
    return { success: true, data: hospitals };
  }

  @Post('hospitals/preferred/:hospitalId')
  @ApiOperation({ summary: 'Save hospital to citizen preferred list' })
  async addPreferredHospital(
    @CurrentUser() user: AuthenticatedUser,
    @Param('hospitalId') hospitalId: string,
  ) {
    const result = await this.citizensService.addPreferredHospital(user.userId, hospitalId);
    return result;
  }

  @Delete('hospitals/preferred/:hospitalId')
  @ApiOperation({ summary: 'Remove hospital from preferences' })
  async removePreferredHospital(
    @CurrentUser() user: AuthenticatedUser,
    @Param('hospitalId') hospitalId: string,
  ) {
    const result = await this.citizensService.removePreferredHospital(user.userId, hospitalId);
    return result;
  }

  // -------------------------------------------------------------
  // CONSENT MANAGEMENT & ACCOUNT DELETION (DPDP COMPLIANCE)
  // -------------------------------------------------------------
  @Get('consents')
  @ApiOperation({ summary: 'Get citizen consent logs' })
  async getConsents(@CurrentUser() user: AuthenticatedUser) {
    const consents = await this.citizensService.getConsents(user.userId);
    return { success: true, data: consents };
  }

  @Patch('consents')
  @ApiOperation({ summary: 'Grant or withdraw a specific consent' })
  async updateConsent(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: { consentType: ConsentType; granted: boolean },
  ) {
    const result = await this.citizensService.updateConsent(
      user.userId,
      body.consentType,
      Boolean(body.granted),
    );
    return { success: true, data: result };
  }

  @Get('data-export')
  @ApiOperation({
    summary: 'Export citizen personal data as JSON',
    description: 'Returns a portable JSON export of the authenticated citizen profile, family members, documents metadata, consents, processors, and applications.',
  })
  async exportData(@CurrentUser() user: AuthenticatedUser) {
    const data = await this.citizensService.exportPersonalData(user.userId);
    return { success: true, data };
  }

  @Put('nominee')
  @ApiOperation({
    summary: 'Record or update Data Rights Nominee (DPDP Section 14)',
    description: 'Allows a citizen to nominate someone to exercise their data rights in case of death or incapacity.',
  })
  async updateNominee(
    @CurrentUser() user: AuthenticatedUser,
    @Body()
    body: {
      nomineeName: string;
      nomineeRelationship: string;
      nomineeContact: string;
    },
  ) {
    const data = await this.citizensService.updateNominee(user.userId, body);
    return { success: true, data };
  }

  @Get('grievances')
  @ApiOperation({
    summary: 'List citizen DPDP data grievances (Section 13)',
  })
  async listGrievances(@CurrentUser() user: AuthenticatedUser) {
    const data = await this.citizensService.listGrievances(user.userId);
    return { success: true, data };
  }

  @Post('grievances')
  @ApiOperation({
    summary: 'Submit a DPDP data privacy / correction grievance (Section 13)',
  })
  async createGrievance(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: { category: string; subject: string; description: string },
  ) {
    const data = await this.citizensService.createGrievance(user.userId, body);
    return { success: true, data };
  }

  @Delete('account')
  @ApiOperation({
    summary: 'Permanently delete citizen account and all personal data',
  })
  async deleteAccount(
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.citizensService.deleteAccount(user.userId);
    clearAuthCookies(req, res, this.configService);
    return result;
  }
}
