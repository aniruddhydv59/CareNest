import {
  Controller,
  Get,
  Post,
  Body,
  Headers,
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
import { VerificationService } from './verification.service';
import { CreatePaymentOrderDto } from './dto/create-payment-order.dto';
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
}

@ApiTags('Payment Webhooks')
@Controller('webhooks/payment')
export class PaymentWebhookController {
  constructor(private readonly verificationService: VerificationService) {}

  @Public()
  @Post()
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
    @Body() body: unknown,
    @Headers('x-razorpay-signature') signature?: string,
  ) {
    const rawBody = typeof body === 'string' ? body : JSON.stringify(body);
    const result = await this.verificationService.handlePaymentWebhook(
      rawBody,
      signature ?? '',
    );
    return result;
  }
}
