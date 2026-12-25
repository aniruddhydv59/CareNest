import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePaymentOrderDto {
  @ApiPropertyOptional({
    example: 'idem_user_123_verif_01',
    description: 'Unique idempotency key to prevent duplicate payment order creation',
  })
  @IsOptional()
  @IsString()
  @Length(4, 120)
  idempotencyKey?: string;
}

export class ConfirmPaymentDto {
  @ApiProperty({ example: 'order_Qz1234567890', description: 'Razorpay gateway order ID' })
  @IsString()
  @IsNotEmpty()
  gatewayOrderId: string;

  @ApiProperty({ example: 'pay_Qz1234567890', description: 'Razorpay gateway payment ID' })
  @IsString()
  @IsNotEmpty()
  gatewayPaymentId: string;

  @ApiProperty({ description: 'HMAC-SHA256 Razorpay Checkout signature' })
  @IsString()
  @IsNotEmpty()
  signature: string;
}

export class SubmitUtrDto {
  @ApiProperty({ example: '434012345678', description: '10 to 32 character UPI UTR or Razorpay Payment ID' })
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{10,32}$/, {
    message: 'UTR / Payment ID must be 10 to 32 valid characters (letters, numbers, _ or -)',
  })
  utrNumber: string;
}

export class VerifyManualUtrDto {
  @ApiProperty({ enum: ['approved', 'rejected'] })
  @IsIn(['approved', 'rejected'])
  decision: 'approved' | 'rejected';

  @ApiPropertyOptional({ example: 'UTR not found in Razorpay settlement' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  reason?: string;
}

export class UpdatePaymentLimitSettingsDto {
  @ApiPropertyOptional({ example: 500, minimum: 0, maximum: 1000000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000000)
  dailyPaymentUserLimit?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  paymentsEnabled?: boolean;
}
