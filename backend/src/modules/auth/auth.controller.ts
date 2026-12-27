import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Req,
  Res,
  UseGuards,
  HttpStatus,
  HttpCode,
  Optional,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { CheckCitizenMobileDto, RequestOtpDto, VerifyOtpDto } from './dto/citizen-auth.dto';
import {
  AdminLoginDto,
  SuperAdminLoginDto,
  RefreshTokenDto,
  ChangePasswordDto,
} from './dto/admin-auth.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import {
  clearAuthCookies,
  extractRefreshTokenFromCookie,
  setAuthCookies,
} from './auth-cookies.util';

@ApiTags('Citizen Auth')
@Controller('auth/citizen')
export class CitizenAuthController {
  constructor(
    private readonly authService: AuthService,
    @Optional() private readonly configService?: ConfigService,
  ) {}

  @Get('otp/widget-config')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get public MSG91 browser OTP widget bootstrap config',
    description:
      'Returns non-secret widgetId and tokenAuth so the SPA can initialize the MSG91 OTP widget dynamically.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Public OTP widget configuration' })
  getOtpWidgetConfig() {
    const tokenAuth = process.env.MSG91_TOKEN_AUTH?.trim() || null;
    const explicitWidgetId = process.env.MSG91_WIDGET_ID?.trim() || null;
    const fallbackWidgetId =
      !explicitWidgetId && tokenAuth ? process.env.MSG91_OTP_TEMPLATE_ID?.trim() || null : null;
    return {
      success: true,
      data: {
        widgetId: explicitWidgetId || fallbackWidgetId,
        tokenAuth,
      },
    };
  }

  @Post('check-mobile')
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Check whether a citizen mobile number is already registered',
    description: 'Returns { registered: boolean } before dispatching registration OTP.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Registration availability checked' })
  async checkMobile(@Body() dto: CheckCitizenMobileDto) {
    const registered = await this.authService.isCitizenMobileRegistered(dto.mobileNumber);
    return { success: true, data: { registered } };
  }

  @Post('otp/request')
  @Throttle({ default: { limit: 45, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Request citizen mobile OTP challenge',
    description: 'Dispatches a 4-digit OTP challenge to a 10-digit Indian mobile number via OtpProviderPort.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'OTP challenge generated' })
  async requestOtp(@Body() dto: RequestOtpDto) {
    const result = await this.authService.requestCitizenOtp(dto);
    return { success: true, data: result };
  }

  @Post('otp/verify')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verify OTP and issue Citizen JWT tokens',
    description: 'Verifies the OTP code and returns short-lived JWT access token + rotating refresh token.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Authentication successful' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Invalid or expired OTP' })
  async verifyOtp(
    @Body() dto: VerifyOtpDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.verifyCitizenOtp(dto, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    setAuthCookies(req, res, result, this.configService);
    return { success: true, data: result };
  }
}

@ApiTags('Admin Portal')
@Controller('auth/admin')
export class AdminAuthController {
  constructor(
    private readonly authService: AuthService,
    @Optional() private readonly configService?: ConfigService,
  ) {}

  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Admin portal login',
    description: 'Authenticates an active Admin using email or adminCode + Argon2id password hash.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Admin authentication successful' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Invalid credentials' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Admin account is inactive' })
  async login(
    @Body() dto: AdminLoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.loginAdmin(dto, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    setAuthCookies(req, res, result, this.configService);
    return { success: true, data: result };
  }
}

@ApiTags('Super Admin')
@Controller('auth/super-admin')
export class SuperAdminAuthController {
  constructor(
    private readonly authService: AuthService,
    @Optional() private readonly configService?: ConfigService,
  ) {}

  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Super Admin portal login',
    description: 'Authenticates a Super Admin with Argon2id password hash.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Super Admin authentication successful' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Invalid credentials' })
  async login(
    @Body() dto: SuperAdminLoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.loginSuperAdmin(dto, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    setAuthCookies(req, res, result, this.configService);
    return { success: true, data: result };
  }
}

@ApiTags('Citizen Auth')
@Controller('auth')
export class SessionAuthController {
  constructor(
    private readonly authService: AuthService,
    @Optional() private readonly configService?: ConfigService,
  ) {}

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Rotate session tokens',
    description: 'Exchanges a valid refresh token for a new token pair. Detects token reuse attacks.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Tokens successfully refreshed' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Compromised or expired token' })
  async refresh(
    @Body() dto: RefreshTokenDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = dto?.refreshToken || extractRefreshTokenFromCookie(req) || '';
    const result = await this.authService.refreshSession(
      { refreshToken },
      {
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip,
      },
    );
    setAuthCookies(req, res, result, this.configService);
    return { success: true, data: result };
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Logout current session',
    description: 'Revokes the current session and clears HttpOnly auth cookies.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Logged out successfully' })
  async logout(
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.logout(user.sessionId);
    clearAuthCookies(req, res, this.configService);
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

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  @ApiBearerAuth('JWT-auth')
  @Patch('change-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Change Admin or Super Admin password',
    description: 'Verifies current password with Argon2id and updates passwordHash.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Password updated successfully' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Current password is incorrect' })
  async changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ChangePasswordDto,
    @Req() req: Request,
  ) {
    return this.authService.changeStaffPassword(
      user.userId,
      dto.currentPassword,
      dto.newPassword,
      {
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      },
    );
  }
}
