import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length, IsIn, IsOptional } from 'class-validator';
import { DocumentCategory } from '../schemas/citizen-document.schema';

export class UploadDocumentMetadataDto {
  @ApiProperty({ example: 'Aadhaar Card Front & Back', description: 'Display name of document' })
  @IsString()
  @IsNotEmpty()
  @Length(2, 120)
  name: string;

  @ApiProperty({
    example: 'identity_proof',
    enum: [
      'identity_proof',
      'address_proof',
      'age_proof',
      'photograph',
      'medical_documents',
      'income_proof',
      'other_documents',
    ],
    description: 'Approved document category',
  })
  @IsString()
  @IsIn([
    'identity_proof',
    'address_proof',
    'age_proof',
    'photograph',
    'medical_documents',
    'income_proof',
    'other_documents',
  ])
  category: DocumentCategory;

  @ApiProperty({ example: 'self', enum: ['self', 'family_member'] })
  @IsString()
  @IsIn(['self', 'family_member'])
  associatedPersonType: 'self' | 'family_member';

  @ApiPropertyOptional({ example: '507f1f77bcf86cd799439011', description: 'Family member ID when associatedPersonType is family_member' })
  @IsOptional()
  @IsString()
  associatedPersonId?: string;

  @ApiPropertyOptional({ example: 'Self identity document for verification', description: 'Optional notes' })
  @IsOptional()
  @IsString()
  description?: string;
}
