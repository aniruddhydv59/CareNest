import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ZodSchema } from 'zod';

/**
 * Boundary validation pipe using Zod schemas, producing the standard
 * GlobalHttpExceptionFilter VALIDATION_ERROR envelope on invalid inputs.
 */
@Injectable()
export class ZodValidationPipe<T = unknown> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodSchema<T>) {}

  transform(value: unknown): T {
    const parsed = this.schema.safeParse(value);
    if (parsed.success) {
      return parsed.data;
    }

    const details = parsed.error.issues.map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join('.') : 'input';
      return `${path}: ${issue.message}`;
    });

    throw new BadRequestException({
      statusCode: 400,
      error: 'VALIDATION_ERROR',
      message: details,
    });
  }
}
