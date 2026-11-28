import { IsArray, IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AssignAdminDto {
  @ApiProperty({
    description: 'List of district codes assigned to the administrator',
    example: ['pune', 'mumbai_suburban'],
    type: [String],
  })
  @IsArray({ message: 'districtCodes must be an array of district code strings' })
  @IsString({ each: true, message: 'Each district code must be a string' })
  @IsNotEmpty({ message: 'At least one district code is required' })
  districtCodes!: string[];

  @ApiProperty({
    description: 'List of health scheme slugs assigned to the administrator',
    example: ['pm-jay-ayushman-bharat', 'mjpjay-maharashtra'],
    type: [String],
  })
  @IsArray({ message: 'schemeIds must be an array of scheme slug strings' })
  @IsString({ each: true, message: 'Each scheme slug must be a string' })
  @IsNotEmpty({ message: 'At least one scheme slug is required' })
  schemeIds!: string[];

  @ApiPropertyOptional({
    description: 'Explicit confirmation flag required if assigning overlapping District + Scheme combination',
    example: true,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  confirmOverlap?: boolean = false;
}
