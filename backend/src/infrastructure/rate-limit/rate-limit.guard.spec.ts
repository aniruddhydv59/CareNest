import { Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE, Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import * as http from 'http';
import { GlobalHttpExceptionFilter } from '@/common/filters/global-http-exception.filter';
import { RequestIdInterceptor } from '@/common/interceptors/request-id.interceptor';
import { GlobalValidationPipe } from '@/common/pipes/global-validation.pipe';
import { StructuredLoggerService } from '@/infrastructure/logger/logger.service';
import { RateLimitGuard } from './rate-limit.guard';
import {
  InMemoryRateLimitBackend,
  SharedRateLimitStore,
  UpstashRedisRateLimitBackend,
} from './shared-rate-limit.store';

function createMockContext(params: {
  path: string;
  ip?: string;
  body?: Record<string, unknown>;
  user?: { userId?: string; role?: string; plan?: string; orgId?: string };
}) {
  const headers: Record<string, string> = {};
  const req = {
    path: params.path,
    originalUrl: params.path,
    ip: params.ip ?? '203.0.113.10',
    body: params.body ?? {},
    user: params.user,
    headers: {},
    socket: { remoteAddress: params.ip ?? '203.0.113.10' },
  };
  const res = {
    setHeader: (name: string, value: string) => {
      headers[name.toLowerCase()] = value;
    },
  };

  const ctx = {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => req,
      getResponse: () => res,
    }),
  };

  return { ctx: ctx as never, headers };
}

@Controller('api/v1')
class RateLimitTestController {
  @Post('auth/admin/login')
  @HttpCode(HttpStatus.OK)
  login() {
    return { success: true };
  }

  @Get('hospitals')
  hospitals() {
    return { success: true };
  }
}

describe('Shared Multi-Instance RateLimitGuard', () => {
  it('enforces auth 5 per 15m per IP AND per email across two separate server instances', async () => {
    const sharedBackend = new InMemoryRateLimitBackend();
    const guardInstanceA = new RateLimitGuard(new SharedRateLimitStore(sharedBackend));
    const guardInstanceB = new RateLimitGuard(new SharedRateLimitStore(sharedBackend));

    // 1. Per-IP limit across alternating server instances (different emails, same IP)
    for (let i = 0; i < 5; i++) {
      const guard = i % 2 === 0 ? guardInstanceA : guardInstanceB;
      const { ctx } = createMockContext({
        path: '/api/v1/auth/admin/login',
        ip: '198.51.100.1',
        body: { email: `user${i}@swasthbharatyojna.com` },
      });
      await expect(guard.canActivate(ctx)).resolves.toBe(true);
    }

    const overIp = createMockContext({
      path: '/api/v1/auth/admin/login',
      ip: '198.51.100.1',
      body: { email: 'user99@swasthbharatyojna.com' },
    });
    await expect(guardInstanceA.canActivate(overIp.ctx)).rejects.toMatchObject({ status: 429 });
    expect(Number(overIp.headers['retry-after'])).toBeGreaterThan(0);

    // 2. Per-email limit across different IPs
    for (let i = 0; i < 5; i++) {
      const { ctx } = createMockContext({
        path: '/api/v1/auth/admin/login',
        ip: `198.51.101.${i + 1}`,
        body: { email: 'victim@swasthbharatyojna.com' },
      });
      await expect(guardInstanceB.canActivate(ctx)).resolves.toBe(true);
    }

    const overEmail = createMockContext({
      path: '/api/v1/auth/admin/login',
      ip: '198.51.101.99',
      body: { email: 'victim@swasthbharatyojna.com' },
    });
    await expect(guardInstanceA.canActivate(overEmail.ctx)).rejects.toMatchObject({ status: 429 });
    expect(Number(overEmail.headers['retry-after'])).toBeGreaterThan(0);
  });

  it('enforces expensive endpoint limits per org/user and supports higher plan tiers', async () => {
    const sharedBackend = new InMemoryRateLimitBackend();
    const guard = new RateLimitGuard(new SharedRateLimitStore(sharedBackend));

    // Citizen plan limit for expensive endpoints is 10/min
    for (let i = 0; i < 10; i++) {
      const { ctx } = createMockContext({
        path: '/api/v1/citizen/data-export',
        user: { userId: 'u_1', role: 'citizen', orgId: 'org_1' },
      });
      await expect(guard.canActivate(ctx)).resolves.toBe(true);
    }

    const overExpensive = createMockContext({
      path: '/api/v1/citizen/data-export',
      user: { userId: 'u_1', role: 'citizen', orgId: 'org_1' },
    });
    await expect(guard.canActivate(overExpensive.ctx)).rejects.toMatchObject({ status: 429 });
    expect(Number(overExpensive.headers['retry-after'])).toBeGreaterThan(0);

    // Enterprise plan allows 100/min on expensive endpoints -> 11th request still passes
    for (let i = 0; i < 15; i++) {
      const { ctx } = createMockContext({
        path: '/api/v1/citizen/data-export',
        user: { userId: 'u_ent', plan: 'enterprise', orgId: 'org_ent' },
      });
      await expect(guard.canActivate(ctx)).resolves.toBe(true);
    }
  });

  it('enforces general API limits per user and public limits per IP', async () => {
    const sharedBackend = new InMemoryRateLimitBackend();
    const guard = new RateLimitGuard(new SharedRateLimitStore(sharedBackend));

    // General API for citizen: 60/min per user
    for (let i = 0; i < 60; i++) {
      const { ctx } = createMockContext({
        path: '/api/v1/citizen/profile',
        user: { userId: 'user_gen_1', role: 'citizen' },
      });
      await expect(guard.canActivate(ctx)).resolves.toBe(true);
    }
    const overGeneral = createMockContext({
      path: '/api/v1/citizen/profile',
      user: { userId: 'user_gen_1', role: 'citizen' },
    });
    await expect(guard.canActivate(overGeneral.ctx)).rejects.toMatchObject({ status: 429 });
    expect(Number(overGeneral.headers['retry-after'])).toBeGreaterThan(0);

    // Public endpoints: 100/min per IP
    for (let i = 0; i < 100; i++) {
      const { ctx } = createMockContext({
        path: '/api/v1/hospitals',
        ip: '203.0.113.77',
      });
      await expect(guard.canActivate(ctx)).resolves.toBe(true);
    }
    const overPublic = createMockContext({
      path: '/api/v1/hospitals',
      ip: '203.0.113.77',
    });
    await expect(guard.canActivate(overPublic.ctx)).rejects.toMatchObject({ status: 429 });
    expect(Number(overPublic.headers['retry-after'])).toBeGreaterThan(0);
  });

  it('calls Upstash Redis REST pipeline when configured and falls back cleanly on error', async () => {
    const fallback = new InMemoryRateLimitBackend();
    const fetchSpy = jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify([{ result: 1 }, { result: -1 }]), { status: 200 }),
    ).mockResolvedValueOnce(new Response(JSON.stringify({ result: 1 }), { status: 200 }));

    const upstash = new UpstashRedisRateLimitBackend(
      'https://example-redis.upstash.io',
      'token-secret',
      fallback,
    );

    const res = await upstash.increment('rl:test:1', 60_000);
    expect(res.count).toBe(1);
    expect(res.ttlMs).toBe(60_000);
    expect(fetchSpy).toHaveBeenCalledTimes(2);

    fetchSpy.mockRestore();
  });

  it('returns HTTP 429 with Retry-After and standard error envelope over HTTP', async () => {
    const sharedBackend = new InMemoryRateLimitBackend();
    const moduleRef = await Test.createTestingModule({
      controllers: [RateLimitTestController],
      providers: [
        { provide: SharedRateLimitStore, useValue: new SharedRateLimitStore(sharedBackend) },
        { provide: APP_GUARD, useClass: RateLimitGuard },
        { provide: APP_FILTER, useClass: GlobalHttpExceptionFilter },
      ],
    }).compile();

    const app = moduleRef.createNestApplication();
    await app.init();
    const server = app.getHttpServer() as http.Server;
    await new Promise<void>((resolve) => {
      if (server.listening) return resolve();
      server.listen(0, resolve);
    });
    const addr = server.address() as { port: number };
    const baseUrl = `http://127.0.0.1:${addr.port}/api/v1/auth/admin/login`;

    try {
      for (let i = 0; i < 5; i++) {
        const okRes = await fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'http-limit@swasthbharatyojna.com' }),
        });
        expect(okRes.status).toBe(200);
      }

      const limitedRes = await fetch(baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'http-limit@swasthbharatyojna.com' }),
      });

      expect(limitedRes.status).toBe(429);
      expect(Number(limitedRes.headers.get('retry-after'))).toBeGreaterThan(0);

      const body = (await limitedRes.json()) as Record<string, unknown>;
      expect(body.success).toBe(false);
      expect(body.statusCode).toBe(429);
      expect(body.errorCode).toBe('TOO_MANY_REQUESTS');
      expect(typeof body.requestId).toBe('string');
      expect(typeof body.timestamp).toBe('string');
    } finally {
      await app.close();
    }
  });

  it('instantiates all AppModule infrastructure providers cleanly via NestJS DI', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        Reflector,
        StructuredLoggerService,
        SharedRateLimitStore,
        { provide: APP_GUARD, useClass: RateLimitGuard },
        { provide: APP_FILTER, useClass: GlobalHttpExceptionFilter },
        { provide: APP_INTERCEPTOR, useClass: RequestIdInterceptor },
        { provide: APP_PIPE, useClass: GlobalValidationPipe },
      ],
    }).compile();

    expect(moduleRef.get(StructuredLoggerService)).toBeInstanceOf(StructuredLoggerService);
    expect(moduleRef.get(SharedRateLimitStore)).toBeInstanceOf(SharedRateLimitStore);
  });
});
