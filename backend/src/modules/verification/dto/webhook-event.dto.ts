import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsObject } from 'class-validator';

export class PaymentWebhookDto {
  @ApiProperty({ example: 'payment.captured' })
  @IsString()
  @IsNotEmpty()
  event: string;

  @ApiProperty({
    example: {
      payment: {
        entity: {
          id: 'pay_01j7...',
          order_id: 'order_01j7...',
          amount: 5000,
          currency: 'INR',
          status: 'captured',
        },
      },
    },
  })
  @IsObject()
  @IsNotEmpty()
  payload: Record<string, any>;
}
