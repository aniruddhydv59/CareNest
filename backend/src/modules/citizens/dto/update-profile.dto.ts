import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  Length,
  IsIn,
  Matches,
} from 'class-validator';
import { GenderType } from '../schemas/citizen-profile.schema';

export class UpdateCitizenProfileDto {
  @ApiPropertyOptional({ example: 'Ramesh Sharma', description: 'Citizen full name' })
  @IsOptional()
  @IsString()
  @Length(2, 120)
  fullName?: string;

  @ApiPropertyOptional({ example: '1988-06-15', description: 'Date of birth YYYY-MM-DD' })
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'dateOfBirth must be YYYY-MM-DD format' })
  dateOfBirth?: string;

  @ApiPropertyOptional({ example: 'male', enum: ['female', 'male', 'other', 'prefer_not_to_say', ''] })
  @IsOptional()
  @IsString()
  @IsIn(['female', 'male', 'other', 'prefer_not_to_say', ''])
  gender?: GenderType;

  @ApiPropertyOptional({ example: 'DL', description: 'State code' })
  @IsOptional()
  @IsString()
  stateCode?: string;

  @ApiPropertyOptional({ example: 'Delhi', description: 'State display label' })
  @IsOptional()
  @IsString()
  stateLabel?: string;

  @ApiPropertyOptional({ example: 'DL_CENTRAL', description: 'District code' })
  @IsOptional()
  @IsString()
  districtCode?: string;

  @ApiPropertyOptional({ example: 'Central Delhi', description: 'District display label' })
  @IsOptional()
  @IsString()
  districtLabel?: string;

  @ApiPropertyOptional({ example: 'Plot 42, Barakhamba Road, New Delhi', description: 'Full residential address' })
  @IsOptional()
  @IsString()
  @Length(10, 400)
  fullAddress?: string;
}
