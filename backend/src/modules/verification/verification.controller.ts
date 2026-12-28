import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Headers,
  Req,
  RawBodyRequest,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiHeader,
} from '@nestjs/swagger';
import { Request } from 'express';
import { SkipThrottle } from '@nestjs/throttler';
import { VerificationService } from './verification.service';
import {
  ConfirmPaymentDto,
  CreatePaymentOrderDto,
  SubmitUtrDto,
  UpdatePaymentLimitSettingsDto,
  VerifyManualUtrDto,
} from './dto/create-payment-order.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import {
  CurrentUser,
  AuthenticatedUser,
} from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Citizen Portal')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('citizen')
@Controller('citizen/verification')
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  @Get()
  @ApiOperation({
    summary: 'Get Member Profile Verification status and 30-day deadline',
    description:
      'Returns verification stage, payment state, paid timestamp, remaining days, and deadline.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Verification status retrieved' })
  async getStatus(@CurrentUser() user: AuthenticatedUser) {
    const result = await this.verificationService.getVerificationStatus(user.userId);
    return { success: true, data: result };
  }

  @Post('payment-orders')
  @ApiOperation({
    summary: 'Initiate ₹50 Member Profile Verification payment order',
    description:
      'Requires complete profile (7/7 readiness). Enforces duplicate attempt prevention (409 Conflict).',
  })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Payment order created' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Profile incomplete (<7/7 fields)' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Payment already pending or already paid' })
  async createOrder(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreatePaymentOrderDto,
    @Headers('idempotency-key') idempotencyHeader?: string,
  ) {
    const key =
      dto?.idempotencyKey ||
      idempotencyHeader ||
      `idem_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const order = await this.verificationService.createPaymentOrder(
      user.userId,
      key,
    );
    return { success: true, message: 'Payment order initiated successfully', data: order };
  }

  @Post('confirm')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Confirm Razorpay Checkout payment via HMAC-SHA256 signature',
    description:
      'Cryptographically verifies razorpay_order_id|razorpay_payment_id signature and transitions verification to under_review.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Payment confirmed and verified' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid Razorpay signature' })
  async confirmPayment(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ConfirmPaymentDto,
  ) {
    const status = await this.verificationService.confirmPayment(user.userId, dto);
    return { success: true, message: 'Payment verified successfully', data: status };
  }

  @Post('submit-utr')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Submit UPI UTR / Transaction ID for static Razorpay QR payment',
    description:
      'Records a 12-24 character UPI UTR reference for manual verification by Super Admin.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'UTR submitted for verification' })
  async submitManualUtr(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: SubmitUtrDto,
  ) {
    const status = await this.verificationService.submitManualUtr(user.userId, dto.utrNumber);
    return { success: true, message: 'UTR submitted for verification', data: status };
  }

  @Get('receipt')
  @ApiOperation({
    summary: 'Get printable ₹50 verification payment receipt',
    description: 'Returns receipt reference, 30-day window, and non-insurance fee disclosures.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Receipt details retrieved' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Receipt not found or not paid' })
  async getReceipt(@CurrentUser() user: AuthenticatedUser) {
    const receipt = await this.verificationService.getReceipt(user.userId);
    return { success: true, data: receipt };
  }

  @Get('insurance-card')
  @ApiOperation({
    summary: 'Get printable ₹5 Lakh Insurance Card & unique Insurance ID',
    description: 'Returns persistent SBY-5L Insurance ID, 2-year validity, holder and family member details.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Insurance card details retrieved' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Insurance card not unlocked yet' })
  async getInsuranceCard(@CurrentUser() user: AuthenticatedUser) {
    const card = await this.verificationService.getInsuranceCard(user.userId);
    return { success: true, data: card };
  }
}

@SkipThrottle()
@ApiTags('Payment Webhooks')
@Controller()
export class PaymentWebhookController {
  constructor(private readonly verificationService: VerificationService) {}

  private extractRawBody(req: RawBodyRequest<Request>, body: unknown): string {
    return req.rawBody
      ? req.rawBody.toString('utf8')
      : typeof body === 'string'
        ? body
        : JSON.stringify(body);
  }

  @Public()
  @Post('webhooks/payment')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Ingest cryptographically signed Razorpay payment webhook',
    description:
      'Verifies X-Razorpay-Signature HMAC-SHA256 signature and calculates 30-day deadline on payment.captured.',
  })
  @ApiHeader({ name: 'x-razorpay-signature', description: 'HMAC-SHA256 signature header' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Webhook processed' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Signature invalid' })
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Body() body: unknown,
    @Headers('x-razorpay-signature') signature?: string,
  ) {
    return this.verificationService.handlePaymentWebhook(
      this.extractRawBody(req, body),
      signature ?? '',
    );
  }

  @Public()
  @Post('citizen/verification/webhook')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Razorpay payment webhook endpoint (/citizen/verification/webhook)',
    description:
      'Receives Razorpay webhook events using raw HTTP payload HMAC-SHA256 verification.',
  })
  async handleCitizenVerificationWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Body() body: unknown,
    @Headers('x-razorpay-signature') signature?: string,
  ) {
    return this.verificationService.handlePaymentWebhook(
      this.extractRawBody(req, body),
      signature ?? '',
    );
  }
}

@ApiTags('Super Admin Governance & Audit')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('super_admin')
@Controller('super-admin/utr-payments')
export class SuperAdminUtrPaymentsController {
  constructor(private readonly verificationService: VerificationService) {}

  @Get()
  @ApiOperation({ summary: 'List manual UPI QR UTR submissions for ₹50 verification' })
  async listUtrPayments() {
    const items = await this.verificationService.listUtrPayments();
    return { success: true, items };
  }

  @Patch(':citizenUserId/verify')
  @ApiOperation({ summary: 'Approve or reject a citizen manual UPI QR UTR submission' })
  async verifyManualUtr(
    @Param('citizenUserId') citizenUserId: string,
    @Body() dto: VerifyManualUtrDto,
  ) {
    const data = await this.verificationService.verifyManualUtr(
      citizenUserId,
      dto.decision,
      dto.reason,
    );
    return { success: true, data };
  }
}

@ApiTags('Admin Payment Limit Settings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'super_admin')
@Controller('admin/payment-settings')
export class AdminPaymentSettingsController {
  constructor(private readonly verificationService: VerificationService) {}

  @Get()
  @ApiOperation({
    summary: 'Get daily payment user limit and portal payment status',
  })
  async getPaymentSettings() {
    const data = await this.verificationService.getPaymentLimitSettings();
    return { success: true, data };
  }

  @Patch()
  @ApiOperation({
    summary: 'Update daily payment user limit or pause/resume payments',
  })
  async updatePaymentSettings(@Body() dto: UpdatePaymentLimitSettingsDto) {
    const data = await this.verificationService.updatePaymentLimitSettings(dto);
    return { success: true, data };
  }
}
