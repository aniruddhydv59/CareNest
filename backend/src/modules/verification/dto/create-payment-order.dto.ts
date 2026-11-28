import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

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
