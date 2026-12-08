import { Inject, Injectable, LoggerService as NestLoggerService, Optional } from '@nestjs/common';
import pino from 'pino';
import { maskSensitiveFields } from '@/common/utils/pii-masker';
import { getRequestContext } from './request-context';

export const LOGGER_DESTINATION = 'LOGGER_DESTINATION';

@Injectable()
export class StructuredLoggerService implements NestLoggerService {
  private readonly logger: pino.Logger;

  constructor(
    @Optional() @Inject(LOGGER_DESTINATION) destination?: pino.DestinationStream,
  ) {
    const isProd = process.env.NODE_ENV === 'production';
    this.logger = pino(
      {
        level: isProd ? 'info' : 'debug',
        formatters: {
          level: (label) => ({ level: label }),
        },
        timestamp: pino.stdTimeFunctions.isoTime,
        transport:
          !destination && process.env.LOG_FORMAT === 'pretty' && !isProd
            ? {
                target: 'pino-pretty',
                options: {
                  colorize: true,
                  translateTime: 'SYS:standard',
                  ignore: 'pid,hostname',
                },
              }
            : undefined,
      },
      destination,
    );
  }

  private buildPayload(context?: unknown, extra?: Record<string, unknown>) {
    const reqCtx = getRequestContext();
    const payload: Record<string, unknown> = {
      ...(reqCtx?.request_id ? { request_id: reqCtx.request_id } : {}),
      ...(reqCtx?.user_id ? { user_id: reqCtx.user_id } : {}),
      ...(reqCtx?.organization_id ? { organization_id: reqCtx.organization_id } : {}),
      ...(extra ?? {}),
    };

    if (context !== undefined) {
      if (typeof context === 'string') {
        payload.context = context;
      } else {
        payload.meta = maskSensitiveFields(context);
      }
    }

    return payload;
  }

  info(message: string, context?: unknown) {
    this.logger.info(this.buildPayload(context), message);
  }

  log(message: string, context?: unknown) {
    this.info(message, context);
  }

  error(message: string, trace?: string, context?: unknown) {
    this.logger.error(this.buildPayload(context, trace ? { trace } : undefined), message);
  }

  warn(message: string, context?: unknown) {
    this.logger.warn(this.buildPayload(context), message);
  }

  debug(message: string, context?: unknown) {
    this.logger.debug(this.buildPayload(context), message);
  }

  verbose(message: string, context?: unknown) {
    this.logger.trace(this.buildPayload(context), message);
  }
}
