import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  Optional,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';
import {
  parsePlanOverridesFromEnv,
  resolvePlanLimits,
  type RateLimitCategory,
  type RateLimitPlan,
} from './rate-limit-policy';
import { SharedRateLimitStore } from './shared-rate-limit.store';

export const RATE_LIMIT_CATEGORY_KEY = 'carenest:rate_limit_category';
export const SKIP_RATE_LIMIT_KEY = 'carenest:skip_rate_limit';

export const RateLimitCategoryMeta = (category: RateLimitCategory) =>
  SetMetadata(RATE_LIMIT_CATEGORY_KEY, category);

export const SkipRateLimit = () => SetMetadata(SKIP_RATE_LIMIT_KEY, true);

/**
 * Multi-instance shared rate-limiting guard enforcing per-IP, per-email/mobile,
 * per-user/org, and configurable per-plan limits with standard Retry-After headers.
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly overrides = parsePlanOverridesFromEnv(
    process.env.RATE_LIMIT_PLAN_CONFIG,
  );

  constructor(
    private readonly store: SharedRateLimitStore,
    @Optional() private readonly reflector?: Reflector,
  ) {}

  private inferCategory(req: Request, context: ExecutionContext): RateLimitCategory {
    const decorated = this.reflector?.getAllAndOverride<RateLimitCategory>(
      RATE_LIMIT_CATEGORY_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (decorated) {
      return decorated;
    }

    const path = req.path || req.originalUrl || '';
    if (/\/auth\/(citizen\/otp\/(request|verify)|admin\/login|super-admin\/login|password-reset)/.test(path)) {
      return 'auth';
    }
    if (/\/citizen\/(data-export|documents|verification\/payment-orders)/.test(path)) {
      return 'expensive';
    }
    if (/^\/api\/v1\/(citizen|admin|super-admin)\b/.test(path)) {
      return 'general_api';
    }
    return 'public';
  }

  private resolvePlan(req: Request): RateLimitPlan {
    const reqAny = req as unknown as {
      user?: { role?: string; plan?: string };
      headers: Record<string, string | string[] | undefined>;
    };
    const explicitPlan = reqAny.user?.plan;
    if (
      explicitPlan === 'citizen' ||
      explicitPlan === 'verified_member' ||
      explicitPlan === 'admin' ||
      explicitPlan === 'super_admin' ||
      explicitPlan === 'enterprise'
    ) {
      return explicitPlan;
    }
    if (reqAny.user?.role === 'super_admin') return 'super_admin';
    if (reqAny.user?.role === 'admin') return 'admin';
    return 'citizen';
  }

  private buildKeys(req: Request, category: RateLimitCategory): string[] {
    const ip =
      (typeof req.ip === 'string' && req.ip) ||
      (typeof req.socket?.remoteAddress === 'string' && req.socket.remoteAddress) ||
      'unknown-ip';

    const reqUser = (req as unknown as { user?: { userId?: string; orgId?: string } }).user;
    const body = (req.body ?? {}) as Record<string, unknown>;

    if (category === 'auth') {
      const keys = [`rl:auth:ip:${ip}`];
      const identifier =
        (typeof body.email === 'string' && body.email.trim().toLowerCase()) ||
        (typeof body.mobileNumber === 'string' && body.mobileNumber.trim()) ||
        (typeof body.adminCode === 'string' && body.adminCode.trim().toLowerCase());
      if (identifier) {
        keys.push(`rl:auth:id:${identifier}`);
      }
      return keys;
    }

    if (category === 'expensive') {
      const orgOrUser = reqUser?.orgId || reqUser?.userId || ip;
      return [`rl:expensive:org:${orgOrUser}`];
    }

    if (category === 'general_api') {
      const userKey = reqUser?.userId || ip;
      return [`rl:api:user:${userKey}`];
    }

    return [`rl:public:ip:${ip}`];
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (process.env.DISABLE_RATE_LIMIT === 'true') {
      return true;
    }

    const skip = this.reflector?.getAllAndOverride<boolean>(SKIP_RATE_LIMIT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (skip) {
      return true;
    }

    const http = context.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();

    // Never throttle Kubernetes/Render liveness & readiness probes
    const path = req.path || req.originalUrl || '';
    if (/\/health(\/live)?$/.test(path)) {
      return true;
    }

    const category = this.inferCategory(req, context);
    const plan = this.resolvePlan(req);
    const { limit, windowMs } = resolvePlanLimits(plan, category, this.overrides);
    const keys = this.buildKeys(req, category);

    let maxCount = 0;
    let maxTtlMs = windowMs;

    for (const key of keys) {
      const result = await this.store.increment(key, windowMs);
      if (result.count > maxCount) {
        maxCount = result.count;
        maxTtlMs = result.ttlMs;
      }
    }

    const retryAfterSeconds = Math.max(1, Math.ceil(maxTtlMs / 1000));
    const remaining = Math.max(0, limit - maxCount);

    if (typeof res?.setHeader === 'function') {
      res.setHeader('X-RateLimit-Limit', String(limit));
      res.setHeader('X-RateLimit-Remaining', String(remaining));
      res.setHeader('X-RateLimit-Reset', String(retryAfterSeconds));
    }

    if (maxCount > limit) {
      if (typeof res?.setHeader === 'function') {
        res.setHeader('Retry-After', String(retryAfterSeconds));
      }
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          error: 'TOO_MANY_REQUESTS',
          message: `Rate limit exceeded for ${category}. Please retry after ${retryAfterSeconds} seconds.`,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }
}
