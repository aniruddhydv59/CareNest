import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthService } from './auth.service';
import { RequestOtpDto, VerifyOtpDto } from './dto/citizen-auth.dto';
import {
  AdminLoginDto,
  SuperAdminLoginDto,
  RefreshTokenDto,
} from './dto/admin-auth.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '@/common/decorators/current-user.decorator';

@ApiTags('Citizen Auth')
@Controller('auth/citizen')
export class CitizenAuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('otp/request')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Request citizen mobile OTP challenge',
    description: 'Dispatches a 6-digit OTP challenge to a 10-digit Indian mobile number via OtpProviderPort.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'OTP challenge generated' })
  async requestOtp(@Body() dto: RequestOtpDto) {
    const result = await this.authService.requestCitizenOtp(dto);
    return { success: true, data: result };
  }

  @Post('otp/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verify OTP and issue Citizen JWT tokens',
    description: 'Verifies the OTP code and returns short-lived JWT access token + rotating refresh token.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Authentication successful' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Invalid or expired OTP' })
  async verifyOtp(@Body() dto: VerifyOtpDto, @Req() req: Request) {
    const result = await this.authService.verifyCitizenOtp(dto, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    return { success: true, data: result };
  }
}

@ApiTags('Admin Portal')
@Controller('auth/admin')
export class AdminAuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Admin portal login',
    description: 'Authenticates an active Admin using email or adminCode + Argon2id password hash.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Admin authentication successful' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Invalid credentials' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Admin account is inactive' })
  async login(@Body() dto: AdminLoginDto, @Req() req: Request) {
    const result = await this.authService.loginAdmin(dto, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    return { success: true, data: result };
  }
}

@ApiTags('Super Admin')
@Controller('auth/super-admin')
export class SuperAdminAuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Super Admin portal login',
    description: 'Authenticates a Super Admin with Argon2id password hash.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Super Admin authentication successful' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Invalid credentials' })
  async login(@Body() dto: SuperAdminLoginDto, @Req() req: Request) {
    const result = await this.authService.loginSuperAdmin(dto, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    return { success: true, data: result };
  }
}

@ApiTags('Citizen Auth')
@Controller('auth')
export class SessionAuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Rotate session tokens',
    description: 'Exchanges a valid refresh token for a new token pair. Detects token reuse attacks.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Tokens successfully refreshed' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Compromised or expired token' })
  async refresh(@Body() dto: RefreshTokenDto, @Req() req: Request) {
    const result = await this.authService.refreshSession(dto, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    return { success: true, data: result };
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Logout current session',
    description: 'Revokes the current session and refresh token in the database.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Logged out successfully' })
  async logout(@CurrentUser() user: AuthenticatedUser) {
    const result = await this.authService.logout(user.sessionId);
    return result;
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Get('me')
  @ApiOperation({
    summary: 'Get current authenticated user profile',
    description: 'Returns identity anchor, role, and active session context.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Current profile retrieved' })
  getMe(@CurrentUser() user: AuthenticatedUser) {
    return { success: true, data: user };
  }
}
