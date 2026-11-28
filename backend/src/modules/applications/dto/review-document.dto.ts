import { IsEnum, IsString, Length, ValidateIf } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReviewDocumentDto {
  @ApiProperty({
    enum: ['accepted', 'correction_required'],
    description: 'Document review decision',
    example: 'correction_required',
  })
  @IsEnum(['accepted', 'correction_required'], {
    message: 'Decision must be either accepted or correction_required',
  })
  decision: 'accepted' | 'correction_required';

  @ApiPropertyOptional({
    description: 'Required if decision is correction_required (5-300 chars)',
    example: 'Aadhaar copy is blurry; please upload a clear, legible scanned copy.',
  })
  @ValidateIf((o) => o.decision === 'correction_required')
  @IsString()
  @Length(5, 300, {
    message: 'Correction reason must be between 5 and 300 characters',
  })
  reason?: string;
}
