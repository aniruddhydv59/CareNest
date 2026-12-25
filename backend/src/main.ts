import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { StructuredLoggerService } from './infrastructure/logger/logger.service';
import { runWithRequestContext } from './infrastructure/logger/request-context';
import { createCompressionMiddleware } from './infrastructure/http/compression.middleware';
import { AUTH_COOKIE_NAMES, cookieParserMiddleware } from './modules/auth/auth-cookies.util';

async function bootstrap() {
  const logger = new StructuredLoggerService();
  const app = await NestFactory.create(AppModule, {
    logger,
    rawBody: true,
  });

  const configService = app.get(ConfigService);
  const port = configService.get<number>('app.port', 4000);
  const apiPrefix = configService.get<string>('app.apiPrefix', 'api/v1');
  const corsOrigins = configService.get<string[]>('app.corsOrigins', [
    'http://localhost:5173',
    'http://localhost:3000',
  ]);

  // Security Headers via Helmet
  // Trust the platform proxy (Render/Vercel) so req.ip + protocol are correct.
  app.getHttpAdapter().getInstance().set('trust proxy', 1);
  app.use(cookieParserMiddleware);
  app.use(createCompressionMiddleware());

  // Request-ID correlation & no-store caching policy for private/authenticated routes
  app.use((req: Request, res: Response, next: NextFunction) => {
    const incomingId = req.headers['x-request-id'];
    const requestId =
      typeof incomingId === 'string' && incomingId.trim().length > 0
        ? incomingId.trim()
        : `req_${crypto.randomUUID()}`;
    req.headers['x-request-id'] = requestId;
    res.setHeader('X-Request-Id', requestId);

    if (/^\/api\/v1\/(auth|citizen|admin|super-admin)\b/.test(req.path)) {
      res.setHeader('Cache-Control', 'private, no-store');
      res.setHeader('Pragma', 'no-cache');
    }
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noai, noimageai');
    const ua = String(req.headers['user-agent'] || '');
    if (
      /\b(GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-Web|anthropic-ai|Google-Extended|CCBot|PerplexityBot|Bytespider|Applebot-Extended|Meta-ExternalAgent|Amazonbot|cohere-ai|Diffbot|YouBot|ia_archiver)\b/i.test(
        ua,
      )
    ) {
      res.status(403).json({
        success: false,
        message: 'Automated AI scraping is not permitted.',
      });
      return;
    }
    runWithRequestContext({ request_id: requestId }, () => next());
  });

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
    }),
  );

  // Strict CORS Configuration
  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);
      if (corsOrigins.includes(origin) || corsOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by Swasth Bharat Yojna CORS policy`), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id', 'Idempotency-Key'],
  });

  // Root info endpoint (avoids 404 on GET /)
  app
    .getHttpAdapter()
    .getInstance()
    .get('/', (_req: unknown, res: { json: (body: unknown) => void }) => {
      res.json({
        success: true,
        service: 'carenest-backend',
        status: 'running',
        version: '0.1.0',
        health: `/${apiPrefix}/health`,
        docs: '/api/docs',
      });
    });

  // Global API Prefix & Graceful Shutdown
  app.setGlobalPrefix(apiPrefix);
  app.enableShutdownHooks();

  // Swagger OpenAPI Documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Swasth Bharat Yojna API')
    .setDescription(
      'Swasth Bharat Yojna Independent Healthcare & Insurance Assistance Platform — Modular Monolith REST API Documentation',
    )
    .setVersion('0.1.0')
    .addTag('Health', 'Liveness & readiness probes')
    .addTag('Public Catalog', 'Informational plans, owner-approved schemes, and legal content')
    .addTag('Hospitals', 'Verified hospitals discovery & hierarchy')
    .addTag('Citizen Auth', 'Citizen mobile OTP verification and sessions')
    .addTag('Citizen Portal', 'Profile, family, documents, verification, and payments')
    .addTag('Admin Portal', 'Assigned District + Scheme application operational reviews')
    .addTag('Super Admin', 'Platform governance, admin assignment, and audit trails')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Enter your JWT access token',
        in: 'header',
      },
      'JWT-auth',
    )
    .addCookieAuth(AUTH_COOKIE_NAMES.ACCESS_TOKEN)
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'Swasth Bharat Yojna API Documentation',
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'list',
      filter: true,
    },
  });

  const server = await app.listen(port);
  // Keep-alive timeouts > 60s prevent 502 Bad Gateway behind Render/Nginx load balancers
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;

  process.on('unhandledRejection', (reason) => {
    logger.error(
      `Unhandled Promise Rejection: ${reason instanceof Error ? reason.message : String(reason)}`,
      reason instanceof Error ? reason.stack : undefined,
    );
  });

  process.on('uncaughtException', (err) => {
    logger.error(`Uncaught Exception: ${err.message}`, err.stack);
  });

  logger.log(
    `🚀 Swasth Bharat Yojna Backend successfully started on port ${port} [${process.env.NODE_ENV || 'development'}]`,
  );
  logger.log(`📚 Swagger OpenAPI Documentation available at: http://localhost:${port}/api/docs`);
  logger.log(`❤️  Health Probe available at: http://localhost:${port}/${apiPrefix}/health`);
}

bootstrap().catch((err) => {
  new StructuredLoggerService().error(
    'Failed to bootstrap Swasth Bharat Yojna backend application',
    err instanceof Error ? err.stack : String(err),
  );
  process.exit(1);
});
