import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches, IsIn, IsOptional } from 'class-validator';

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
}
