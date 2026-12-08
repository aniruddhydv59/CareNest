import { Inject, Injectable, Optional, ValidationPipe, ValidationPipeOptions } from '@nestjs/common';

export const GLOBAL_VALIDATION_OPTIONS = 'GLOBAL_VALIDATION_OPTIONS';

export const globalValidationOptions: ValidationPipeOptions = {
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
  transformOptions: {
    enableImplicitConversion: true,
  },
  stopAtFirstError: false,
};

@Injectable()
export class GlobalValidationPipe extends ValidationPipe {
  constructor(
    @Optional() @Inject(GLOBAL_VALIDATION_OPTIONS) options?: ValidationPipeOptions,
  ) {
    super({
      ...globalValidationOptions,
      ...options,
    });
  }
}
