import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import pino from 'pino';
import { maskSensitiveFields } from '@/common/utils/pii-masker';

@Injectable()
export class StructuredLoggerService implements NestLoggerService {
  private readonly logger: pino.Logger;

  constructor() {
    this.logger = pino({
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
      transport:
        process.env.NODE_ENV !== 'production'
          ? {
              target: 'pino-pretty',
              options: {
                colorize: true,
                translateTime: 'SYS:standard',
                ignore: 'pid,hostname',
              },
            }
          : undefined,
    });
  }

  log(message: string, context?: unknown) {
    this.logger.info({ context: maskSensitiveFields(context) }, message);
  }

  error(message: string, trace?: string, context?: unknown) {
    this.logger.error(
      { trace, context: maskSensitiveFields(context) },
      message,
    );
  }

  warn(message: string, context?: unknown) {
    this.logger.warn({ context: maskSensitiveFields(context) }, message);
  }

  debug(message: string, context?: unknown) {
    this.logger.debug({ context: maskSensitiveFields(context) }, message);
  }

  verbose(message: string, context?: unknown) {
    this.logger.trace({ context: maskSensitiveFields(context) }, message);
  }
}
