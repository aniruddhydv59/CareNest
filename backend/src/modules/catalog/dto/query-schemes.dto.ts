import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class QuerySchemesDto {
  @ApiPropertyOptional({ description: 'Filter by scheme category' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ description: 'Filter by region scope' })
  @IsOptional()
  @IsString()
  region?: string;

  @ApiPropertyOptional({ description: 'Case-insensitive search query' })
  @IsOptional()
  @IsString()
  search?: string;
}
