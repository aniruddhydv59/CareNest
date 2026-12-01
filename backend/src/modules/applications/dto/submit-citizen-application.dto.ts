import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, IsOptional, IsString, ValidateNested } from 'class-validator';

export class AttachedApplicationDocumentDto {
  @ApiProperty({ example: 'doc_123', description: 'Document identifier' })
  @IsString()
  @IsNotEmpty()
  documentId!: string;

  @ApiProperty({ example: 'Aadhaar Card', description: 'Document display name' })
  @IsString()
  @IsNotEmpty()
  documentName!: string;

  @ApiPropertyOptional({ example: 'identity_proof', description: 'Document category' })
  @IsOptional()
  @IsString()
  category?: string;
}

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

  @ApiPropertyOptional({ description: 'Attached document identifiers', type: [AttachedApplicationDocumentDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttachedApplicationDocumentDto)
  documents?: AttachedApplicationDocumentDto[];
}
