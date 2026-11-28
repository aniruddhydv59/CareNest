import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  Length,
  IsIn,
  Matches,
  IsOptional,
  IsEmail,
  ValidateIf,
} from 'class-validator';
import { FamilyRelationship } from '../schemas/family-member.schema';

export class CreateFamilyMemberDto {
  @ApiProperty({ example: 'Sunita Sharma', description: 'Member full name' })
  @IsString()
  @IsNotEmpty()
  @Length(2, 120)
  fullName: string;

  @ApiProperty({
    example: 'spouse',
    enum: ['spouse', 'child', 'parent', 'sibling'],
    description: 'Strict relationship (self is primary citizen profile)',
  })
  @IsString()
  @IsIn(['spouse', 'child', 'parent', 'sibling'], {
    message: 'relationship must be strictly one of: spouse, child, parent, sibling',
  })
  relationship: FamilyRelationship;

  @ApiProperty({ example: '1992-04-20', description: 'Date of birth YYYY-MM-DD' })
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'dateOfBirth must be YYYY-MM-DD format' })
  dateOfBirth: string;

  @ApiProperty({
    example: 'female',
    enum: ['female', 'male', 'other', 'prefer_not_to_say'],
  })
  @IsString()
  @IsIn(['female', 'male', 'other', 'prefer_not_to_say'])
  gender: string;

  @ApiPropertyOptional({ example: '9876543211', description: 'Optional 10-digit mobile number' })
  @IsOptional()
  @IsString()
  @ValidateIf((_, value) => typeof value === 'string' && value.trim().length > 0)
  @Matches(/^[6-9]\d{9}$/, { message: 'mobileNumber must be a valid 10-digit Indian mobile number' })
  mobileNumber?: string;

  @ApiPropertyOptional({ example: 'sunita@example.com', description: 'Optional email' })
  @IsOptional()
  @IsString()
  @ValidateIf((_, value) => typeof value === 'string' && value.trim().length > 0)
  @IsEmail({}, { message: 'email must be a valid email address' })
  email?: string;
}

export class UpdateFamilyMemberDto extends CreateFamilyMemberDto {}
