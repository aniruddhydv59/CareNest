import { IsEnum, IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ApplicationStatus } from '../schemas/application.schema';

export class QueryApplicationsDto {
  @ApiPropertyOptional({ description: 'Search by reference ID, citizen name, or mobile' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    enum: [
      'submitted',
      'under_review',
      'additional_documents_required',
      'documents_resubmitted',
      'approved',
      'rejected',
    ],
  })
  @IsOptional()
  @IsEnum([
    'submitted',
    'under_review',
    'additional_documents_required',
    'documents_resubmitted',
    'approved',
    'rejected',
  ])
  status?: ApplicationStatus;

  @ApiPropertyOptional({ description: 'Filter by scheme slug' })
  @IsOptional()
  @IsString()
  schemeId?: string;

  @ApiPropertyOptional({ description: 'Filter by submission date from (ISO 8601)' })
  @IsOptional()
  @IsString()
  dateFrom?: string;

  @ApiPropertyOptional({ description: 'Filter by submission date to (ISO 8601)' })
  @IsOptional()
  @IsString()
  dateTo?: string;

  @ApiPropertyOptional({
    description: 'Sort field',
    enum: ['submittedAt', 'referenceId', 'citizenName', 'status', 'createdAt', 'updatedAt'],
    default: 'submittedAt',
  })
  @IsOptional()
  @IsString()
  @IsIn(['submittedAt', 'referenceId', 'citizenName', 'status', 'createdAt', 'updatedAt'])
  sortBy?: string = 'submittedAt';

  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortDir?: 'asc' | 'desc' = 'desc';

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageSize?: number = 20;
}
