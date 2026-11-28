import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateAdminStatusDto {
  @ApiProperty({
    enum: ['active', 'inactive'],
    description: 'New administrator status',
    example: 'inactive',
  })
  @IsNotEmpty({ message: 'status is required' })
  @IsEnum(['active', 'inactive'], { message: 'status must be active or inactive' })
  status!: 'active' | 'inactive';
}
