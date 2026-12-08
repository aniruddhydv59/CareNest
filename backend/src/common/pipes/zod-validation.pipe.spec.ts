import { BadRequestException } from '@nestjs/common';
import { z } from 'zod';
import { ZodValidationPipe } from './zod-validation.pipe';

describe('ZodValidationPipe', () => {
  const schema = z.object({
    limit: z.coerce.number().int().min(1).max(50),
    pinCode: z.string().regex(/^\d{6}$/, 'must be 6 digits'),
  });

  it('parses and returns validated boundary data', () => {
    const pipe = new ZodValidationPipe(schema);
    expect(pipe.transform({ limit: '20', pinCode: '110001' })).toEqual({
      limit: 20,
      pinCode: '110001',
    });
  });

  it('throws BadRequestException with VALIDATION_ERROR details on invalid input', () => {
    const pipe = new ZodValidationPipe(schema);
    expect(() => pipe.transform({ limit: 999, pinCode: 'abc' })).toThrow(BadRequestException);

    try {
      pipe.transform({ limit: 999, pinCode: 'abc' });
    } catch (err) {
      const response = (err as BadRequestException).getResponse() as Record<string, unknown>;
      expect(response.error).toBe('VALIDATION_ERROR');
      expect(Array.isArray(response.message)).toBe(true);
    }
  });
});
