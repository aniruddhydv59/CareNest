import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdatePlatformSettingsDto {
  @ApiPropertyOptional({ example: 'Swasth Bharat Yojna' })
  @IsOptional()
  @IsString()
  @Length(2, 50)
  platformDisplayName?: string;

  @ApiPropertyOptional({ example: 'Independent Public Health Assistance Platform' })
  @IsOptional()
  @IsString()
  @Length(5, 120)
  platformTagline?: string;

  @ApiPropertyOptional({ enum: ['en', 'hi'], example: 'en' })
  @IsOptional()
  @IsEnum(['en', 'hi'])
  defaultLanguage?: 'en' | 'hi';

  @ApiPropertyOptional({ example: ['en', 'hi'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  supportedLanguages?: string[];

  @ApiPropertyOptional({ example: 15, minimum: 5, maximum: 120 })
  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(120)
  sessionTimeoutMinutesInfo?: number;

  @ApiPropertyOptional({ example: 'support.sbyhealthservices@gmail.com' })
  @IsOptional()
  @IsEmail()
  supportContactEmail?: string;

  @ApiPropertyOptional({ example: '+91 1800 123 4567' })
  @IsOptional()
  @IsString()
  @Length(8, 25)
  supportContactPhone?: string;

  @ApiPropertyOptional({ example: 500, minimum: 0, maximum: 1000000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000000)
  dailyPaymentUserLimit?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  paymentsEnabled?: boolean;
}
