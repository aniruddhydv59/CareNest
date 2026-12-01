import {
  Controller,
  Get,
  Put,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Res,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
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

@ApiTags('Citizen Portal')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('citizen')
@Controller('citizen')
export class CitizensController {
  constructor(private readonly citizensService: CitizensService) {}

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
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Upload document with server-side magic-byte inspection',
    description: 'Uploads <= 5 MB PDF/JPG/PNG file; verifies binary file header magic bytes.',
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
    const { filePath, fileName, mimeType } = await this.citizensService.getLocalFilePath(
      user.userId,
      documentId,
    );

    const safeFileName = (fileName || 'document').replace(/["\r\n\\]/g, '_');
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${safeFileName}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');

    res.sendFile(filePath);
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
}
