import { IsEnum, IsNotEmpty, IsString, Length, ValidateIf } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApplicationStatus } from '../schemas/application.schema';

export class TransitionStatusDto {
  @ApiProperty({
    enum: [
      'submitted',
      'under_review',
      'additional_documents_required',
      'documents_resubmitted',
      'approved',
      'rejected',
    ],
    description: 'Target application status',
    example: 'under_review',
  })
  @IsEnum(
    [
      'submitted',
      'under_review',
      'additional_documents_required',
      'documents_resubmitted',
      'approved',
      'rejected',
    ],
    { message: 'Invalid target status' },
  )
  toStatus!: ApplicationStatus;

  @ApiPropertyOptional({
    description: 'Mandatory if target status is rejected (5-300 characters)',
    example: 'Applicant annual income exceeds state eligibility threshold of ₹1,20,000.',
  })
  @ValidateIf((o) => o.toStatus === 'rejected')
  @IsNotEmpty({ message: 'reason is mandatory when rejecting an application' })
  @IsString()
  @Length(5, 300, { message: 'reason must be between 5 and 300 characters' })
  reason?: string;
}
