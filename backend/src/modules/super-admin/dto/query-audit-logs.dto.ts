import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  AuditCategory,
  AuditActorRole,
  AuditStatus,
} from '@/modules/audit/schemas/audit-log.schema';

export class QueryAuditLogsDto {
  @ApiPropertyOptional({ description: 'Search event, actor, or description' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    enum: ['citizen', 'admin', 'super_admin', 'system'],
    description: 'Filter by actor role',
  })
  @IsOptional()
  @IsEnum(['citizen', 'admin', 'super_admin', 'system'])
  actorRole?: AuditActorRole;

  @ApiPropertyOptional({
    enum: [
      'admin_status',
      'assignment',
      'application_workflow',
      'document_review',
      'settings',
      'profile',
      'auth',
      'payment',
    ],
    description: 'Filter by category',
  })
  @IsOptional()
  @IsEnum([
    'admin_status',
    'assignment',
    'application_workflow',
    'document_review',
    'settings',
    'profile',
    'auth',
    'payment',
  ])
  category?: AuditCategory;

  @ApiPropertyOptional({
    enum: ['completed', 'conflict_confirmed', 'correction_requested', 'rejected', 'info'],
    description: 'Filter by status',
  })
  @IsOptional()
  @IsEnum(['completed', 'conflict_confirmed', 'correction_requested', 'rejected', 'info'])
  status?: AuditStatus;

  @ApiPropertyOptional({ description: 'Filter created from (ISO 8601)' })
  @IsOptional()
  @IsString()
  dateFrom?: string;

  @ApiPropertyOptional({ description: 'Filter created to (ISO 8601)' })
  @IsOptional()
  @IsString()
  dateTo?: string;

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
