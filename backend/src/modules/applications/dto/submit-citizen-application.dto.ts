import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class SubmitCitizenApplicationDto {
  @ApiProperty({ example: 'pm-jay-ayushman-bharat', description: 'Scheme identifier' })
  @IsString()
  @IsNotEmpty()
  schemeId: string;

  @ApiProperty({ example: 'Ayushman Bharat PM-JAY', description: 'Scheme display name' })
  @IsString()
  @IsNotEmpty()
  schemeName: string;

  @ApiPropertyOptional({ example: 'Rajesh Kumar', description: 'Applicant/beneficiary name' })
  @IsOptional()
  @IsString()
  beneficiaryName?: string;

  @ApiPropertyOptional({ example: 'delhi', description: 'State code or label' })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({ example: 'south_delhi', description: 'District code or label' })
  @IsOptional()
  @IsString()
  district?: string;

  @ApiPropertyOptional({ description: 'Attached document identifiers' })
  @IsOptional()
  documents?: { documentId: string; documentName: string; category?: string }[];
}
