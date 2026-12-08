import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class RegistrationConsentsDto {
  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  termsAccepted?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  privacyAccepted?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  marketingAccepted?: boolean;

  @ApiPropertyOptional({ example: '2026-12-08' })
  @IsOptional()
  @IsString()
  policyVersion?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  parentalConsentAccepted?: boolean;

  @ApiPropertyOptional({ example: 'Rajesh Kumar' })
  @IsOptional()
  @IsString()
  guardianName?: string;

  @ApiPropertyOptional({ example: '9876543210' })
  @IsOptional()
  @IsString()
  guardianMobile?: string;
}

export class RequestOtpDto {
  @ApiProperty({ example: '9876543210', description: '10-digit Indian mobile number starting with 6-9' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[6-9]\d{9}$/, { message: 'mobileNumber must be a valid 10-digit Indian mobile number' })
  mobileNumber: string;

  @ApiProperty({ example: 'login', enum: ['login', 'register'], description: 'Auth purpose' })
  @IsString()
  @IsIn(['login', 'register'])
  purpose: 'login' | 'register';

  @ApiPropertyOptional({
    example: '366b427046744b4b546c7264',
    description: 'MSG91 Widget request ID when OTP was already dispatched from browser widget',
  })
  @IsOptional()
  @IsString()
  widgetRequestId?: string;
}

export class CheckCitizenMobileDto {
  @ApiProperty({ example: '9876543210', description: '10-digit Indian mobile number starting with 6-9' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[6-9]\d{9}$/, { message: 'mobileNumber must be a valid 10-digit Indian mobile number' })
  mobileNumber: string;
}

export class VerifyOtpDto {
  @ApiProperty({ example: 'ch_179580...', description: 'Challenge ID returned from request-otp' })
  @IsString()
  @IsNotEmpty()
  challengeId: string;

  @ApiProperty({ example: '123456', description: '6-digit OTP code or verification access token' })
  @IsString()
  @IsNotEmpty()
  otpCode: string;

  @ApiPropertyOptional({ type: RegistrationConsentsDto })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => RegistrationConsentsDto)
  consents?: RegistrationConsentsDto;
}
