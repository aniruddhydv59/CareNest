import { ValidationPipe, ValidationPipeOptions } from '@nestjs/common';

export const globalValidationOptions: ValidationPipeOptions = {
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
  transformOptions: {
    enableImplicitConversion: true,
  },
  stopAtFirstError: false,
};

export class GlobalValidationPipe extends ValidationPipe {
  constructor(options?: ValidationPipeOptions) {
    super({
      ...globalValidationOptions,
      ...options,
    });
  }
}
