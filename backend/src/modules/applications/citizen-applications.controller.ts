import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import { ApplicationsService } from './applications.service';
import { SubmitCitizenApplicationDto } from './dto/submit-citizen-application.dto';

@ApiTags('Citizen Applications')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('citizen')
@Controller('citizen/applications')
export class CitizenApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all scheme applications submitted by the authenticated citizen',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Citizen applications retrieved' })
  async getMyApplications(@CurrentUser() user: AuthenticatedUser) {
    const data = await this.applicationsService.getCitizenApplications(user.userId);
    return { success: true, data };
  }

  @Get(':id/receipt')
  @ApiOperation({
    summary: 'Get printable acknowledgement receipt for a submitted scheme application',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Application receipt retrieved' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Application receipt not found' })
  async getApplicationReceipt(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const data = await this.applicationsService.getCitizenApplicationReceipt(user.userId, id);
    return { success: true, data };
  }

  @Post(':id/resubmit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Resubmit a document for an application requesting additional documents',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Document resubmitted successfully' })
  async resubmitApplication(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: { documentId: string; documentName: string; category?: string; note?: string },
  ) {
    const data = await this.applicationsService.resubmitCitizenApplication(
      user.userId,
      id,
      dto,
      user,
    );
    return { success: true, data };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Submit a new citizen application for a health scheme',
  })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Application submitted successfully' })
  async submitApplication(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: SubmitCitizenApplicationDto,
  ) {
    const data = await this.applicationsService.createCitizenApplication(user.userId, dto, user);
    return { success: true, data };
  }
}
