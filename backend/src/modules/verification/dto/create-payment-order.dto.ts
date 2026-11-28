import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Length } from 'class-validator';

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
