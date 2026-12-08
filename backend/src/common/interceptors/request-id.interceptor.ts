import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Optional,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import type { Request, Response } from 'express';
import { StructuredLoggerService } from '@/infrastructure/logger/logger.service';
import { updateRequestContext } from '@/infrastructure/logger/request-context';

@Injectable()
export class RequestIdInterceptor implements NestInterceptor {
  private readonly logger: StructuredLoggerService;

  constructor(@Optional() logger?: StructuredLoggerService) {
    this.logger = logger ?? new StructuredLoggerService();
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const startedAt = Date.now();
    const ctx = context.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    const existingId = req.headers['x-request-id'] as string;
    const requestId =
      existingId || `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    req.headers['x-request-id'] = requestId;
    res.setHeader('X-Request-Id', requestId);

    const reqUser = (
      req as unknown as {
        user?: { userId?: string; orgId?: string; adminCode?: string };
      }
    ).user;
    updateRequestContext({
      request_id: requestId,
      user_id: reqUser?.userId,
      organization_id: reqUser?.orgId ?? reqUser?.adminCode,
    });

    return next.handle().pipe(
      tap(() => {
        this.logger.info('HTTP request completed', {
          method: req.method,
          path: req.originalUrl || req.url,
          statusCode: res.statusCode,
          latencyMs: Date.now() - startedAt,
        });
      }),
    );
  }
}
