import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateAdminDto {
  @ApiProperty({ example: 'District Officer Verma' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  displayName: string;

  @ApiProperty({ example: 'admin.pune@swasthbharatyojna.info' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'ADM-MH-01' })
  @IsString()
  @MinLength(3)
  @MaxLength(40)
  @Matches(/^[A-Za-z0-9_-]+$/, {
    message: 'adminCode may only contain letters, numbers, hyphens, and underscores',
  })
  adminCode: string;

  @ApiProperty({ example: 'StrongAdminPass2026!', minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;

  @ApiPropertyOptional({ example: '+91 98765 43210' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  contactDisplay?: string;
}
