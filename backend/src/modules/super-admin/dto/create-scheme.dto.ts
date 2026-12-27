import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';
import type { HealthSchemeCategory } from '@/modules/catalog/schemas/health-scheme.schema';

const ALLOWED_CATEGORIES: readonly HealthSchemeCategory[] = [
  'preventive_care',
  'maternal_child',
  'senior_support',
  'chronic_care',
  'rural_access',
];

export class CreateSuperAdminSchemeDto {
  @ApiProperty({ example: 'SBY-SCH-01' })
  @IsString()
  @IsNotEmpty()
  @Length(2, 32)
  code!: string;

  @ApiProperty({ example: 'Family Preventive Health Support' })
  @IsString()
  @IsNotEmpty()
  @Length(3, 120)
  name!: string;

  @ApiProperty({ enum: ALLOWED_CATEGORIES, example: 'preventive_care' })
  @IsIn(ALLOWED_CATEGORIES)
  category!: HealthSchemeCategory;

  @ApiPropertyOptional({ example: 'Health coverage assistance for eligible households.' })
  @IsOptional()
  @IsString()
  @Length(0, 500)
  summary?: string;

  @ApiPropertyOptional({ example: 500000, minimum: 0, maximum: 5000000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(5000000)
  indicativeBenefitCapInr?: number;
}
