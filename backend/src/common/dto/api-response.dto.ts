import { ApiProperty } from '@nestjs/swagger';

export class ApiResponseDto<T = unknown> {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Operation completed successfully' })
  message?: string;

  @ApiProperty({ required: false })
  data?: T;

  @ApiProperty({ example: 'req_01j7...' })
  requestId?: string;

  @ApiProperty({ example: '2026-11-28T00:00:00.000Z' })
  timestamp: string;

  constructor(partial: Partial<ApiResponseDto<T>>) {
    this.success = partial.success ?? true;
    this.message = partial.message;
    this.data = partial.data;
    this.requestId = partial.requestId;
    this.timestamp = partial.timestamp || new Date().toISOString();
  }
}

export class ApiErrorResponseDto {
  @ApiProperty({ example: false })
  success: false;

  @ApiProperty({ example: 400 })
  statusCode: number;

  @ApiProperty({ example: 'VALIDATION_ERROR' })
  errorCode: string;

  @ApiProperty({ example: 'Invalid input parameters provided' })
  message: string;

  @ApiProperty({ required: false })
  details?: unknown;

  @ApiProperty({ example: 'req_01j7...' })
  requestId: string;

  @ApiProperty({ example: '2026-11-28T00:00:00.000Z' })
  timestamp: string;
}
