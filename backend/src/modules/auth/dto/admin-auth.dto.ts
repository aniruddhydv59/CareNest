import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class AdminLoginDto {
  @ApiPropertyOptional({ example: 'admin.delhi@swasthbharatyojna.com', description: 'Admin registered email' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 'ADM-DL-01', description: 'Admin unique system code' })
  @IsOptional()
  @IsString()
  adminCode?: string;

  @ApiProperty({ example: 'AdminP@ssword2026', description: 'Admin password' })
  @IsString()
  @IsNotEmpty()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  password: string;
}

export class SuperAdminLoginDto {
  @ApiProperty({ example: 'superadmin@swasthbharatyojna.com', description: 'Super Admin official email' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'SuperAdminP@ss2026!', description: 'Super Admin password' })
  @IsString()
  @IsNotEmpty()
  @MinLength(10, { message: 'Super admin password must be at least 10 characters long' })
  password: string;
}

export class RefreshTokenDto {
  @ApiPropertyOptional({
    example: 'ref_tok_...',
    description: 'Opaque refresh token string (optional when sent via HttpOnly refresh cookie)',
  })
  @IsOptional()
  @IsString()
  refreshToken?: string;
}

export class ChangePasswordDto {
  @ApiProperty({ description: 'Current staff password' })
  @IsString()
  @IsNotEmpty({ message: 'Current password is required' })
  currentPassword: string;

  @ApiProperty({ description: 'New staff password (min 8 chars for Admin, 10 chars for Super Admin)' })
  @IsString()
  @IsNotEmpty({ message: 'New password is required' })
  @MinLength(8, { message: 'New password must be at least 8 characters long' })
  newPassword: string;
}
