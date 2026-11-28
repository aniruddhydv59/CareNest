import { IsOptional, IsString, Length } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSuperAdminProfileDto {
  @ApiPropertyOptional({ example: 'Platform Administrator', minLength: 2, maxLength: 80 })
  @IsOptional()
  @IsString()
  @Length(2, 80, { message: 'displayName must be between 2 and 80 characters' })
  displayName?: string;

  @ApiPropertyOptional({ example: 'Executive Office / Operations Head', maxLength: 100 })
  @IsOptional()
  @IsString()
  @Length(2, 100, { message: 'contactDisplay must be between 2 and 100 characters' })
  contactDisplay?: string;
}
