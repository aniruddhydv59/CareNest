import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches, IsIn } from 'class-validator';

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
}

export class VerifyOtpDto {
  @ApiProperty({ example: 'ch_179580...', description: 'Challenge ID returned from request-otp' })
  @IsString()
  @IsNotEmpty()
  challengeId: string;

  @ApiProperty({ example: '123456', description: '6-digit OTP code' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{6}$/, { message: 'otpCode must be a 6-digit numeric string' })
  otpCode: string;
}
