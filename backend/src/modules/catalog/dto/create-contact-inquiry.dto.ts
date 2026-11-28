import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { ContactTopic } from '../schemas/contact-inquiry.schema';

export class CreateContactInquiryDto {
  @ApiProperty({ example: 'Ramesh Sharma', description: 'Citizen full name' })
  @IsString()
  @IsNotEmpty()
  @Length(2, 120)
  fullName: string;

  @ApiProperty({ example: 'ramesh.sharma@example.com', description: 'Contact email address' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiPropertyOptional({ example: '9876543210', description: 'Optional 10-digit Indian mobile number' })
  @IsOptional()
  @IsString()
  @Matches(/^[6-9]\d{9}$/, { message: 'Mobile number must be a valid 10-digit Indian mobile number' })
  mobileNumber?: string;

  @ApiProperty({
    example: 'plans',
    enum: ['plans', 'schemes', 'verification', 'security_compliance', 'general'],
    description: 'Inquiry topic',
  })
  @IsString()
  @IsIn(['plans', 'schemes', 'verification', 'security_compliance', 'general'])
  topic: ContactTopic;

  @ApiProperty({
    example: 'I would like to understand the 30-day verification deadline requirements.',
    description: 'Message content',
  })
  @IsString()
  @IsNotEmpty()
  @Length(10, 2000)
  message: string;

  @ApiPropertyOptional({ example: 'en', enum: ['en', 'hi'], description: 'Preferred language' })
  @IsOptional()
  @IsString()
  @IsIn(['en', 'hi'])
  language?: string;
}
