import { IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AdditionalDocRequestDto {
  @ApiProperty({
    description: 'Name of the requested additional document (2-120 chars)',
    example: 'Income Certificate (FY 2025-26)',
  })
  @IsString()
  @Length(2, 120, { message: 'Document name must be between 2 and 120 characters' })
  documentName: string;

  @ApiProperty({
    description: 'Specific instructions for citizen to fulfill request (5-300 chars)',
    example: 'Please provide valid Tehsildar or District Revenue Authority issued certificate.',
  })
  @IsString()
  @Length(5, 300, { message: 'Instruction must be between 5 and 300 characters' })
  instruction: string;
}
