import { ConfigService } from '@nestjs/config';
import { CookieOptions, NextFunction, Request, Response } from 'express';

export const AUTH_COOKIE_NAMES = {
  ACCESS_TOKEN: 'carenest_access_token',
  REFRESH_TOKEN: 'carenest_refresh_token',
} as const;

export type RequestWithCookies = Pick<Request, 'headers'> & {
  cookies?: Record<string, string>;
};

/**
 * Parses an HTTP Cookie header string into a key-value map.
 */
export function parseCookieHeader(header: string | undefined): Record<string, string> {
  const parsed: Record<string, string> = {};
  if (!header || typeof header !== 'string') {
    return parsed;
  }

  for (const part of header.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const rawVal = part.slice(eqIndex + 1).trim();
    if (!key) continue;
    try {
      parsed[key] = decodeURIComponent(rawVal);
    } catch {
      parsed[key] = rawVal;
    }
  }

  return parsed;
}

/**
 * Lightweight Express middleware populating `req.cookies` from the `Cookie` header.
 */
export function cookieParserMiddleware(
  req: RequestWithCookies,
  _res: Response,
  next: NextFunction,
): void {
  if (!req.cookies) {
    req.cookies = parseCookieHeader(req.headers.cookie);
  }
  next();
}

/**
 * Extracts the access token from the `carenest_access_token` cookie.
 */
export function extractAccessTokenFromCookie(req: RequestWithCookies | undefined): string | null {
  if (!req) return null;
  const cookies = req.cookies ?? parseCookieHeader(req.headers?.cookie);
  const token = cookies[AUTH_COOKIE_NAMES.ACCESS_TOKEN];
  return typeof token === 'string' && token.trim().length > 0 ? token.trim() : null;
}

/**
 * Extracts the refresh token from the `carenest_refresh_token` cookie.
 */
export function extractRefreshTokenFromCookie(req: RequestWithCookies | undefined): string | null {
  if (!req) return null;
  const cookies = req.cookies ?? parseCookieHeader(req.headers?.cookie);
  const token = cookies[AUTH_COOKIE_NAMES.REFRESH_TOKEN];
  return typeof token === 'string' && token.trim().length > 0 ? token.trim() : null;
}

function parseTtlToMs(ttl: string | undefined, fallbackMs: number): number {
  if (!ttl) return fallbackMs;
  const match = ttl.trim().match(/^(\d+)\s*([smhd])$/i);
  if (!match) return fallbackMs;
  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * (multipliers[unit] || 1000);
}

export function buildBaseCookieOptions(
  req: Request,
  configService?: ConfigService,
): CookieOptions {
  const nodeEnv = configService?.get<string>('app.nodeEnv') || process.env.NODE_ENV || 'development';
  const isSecure =
    nodeEnv === 'production' || req.secure || req.headers['x-forwarded-proto'] === 'https';
  return {
    httpOnly: true,
    path: '/',
    secure: isSecure,
    sameSite: isSecure ? 'none' : 'lax',
  };
}

export function setAuthCookies(
  req: Request,
  res: Response,
  tokens: { accessToken: string; refreshToken: string; user?: { role?: string } },
  configService?: ConfigService,
): void {
  const baseOptions = buildBaseCookieOptions(req, configService);
  const defaultMs = 365 * 24 * 60 * 60 * 1000;
  const accessMaxAge = parseTtlToMs(
    configService?.get<string>('JWT_ACCESS_TTL', '365d'),
    defaultMs,
  );
  const role = tokens.user?.role;
  const refreshMaxAge =
    role === 'admin'
      ? 24 * 60 * 60 * 1000
      : role === 'super_admin'
        ? 12 * 60 * 60 * 1000
        : parseTtlToMs(configService?.get<string>('JWT_REFRESH_TTL', '365d'), defaultMs);

  res.cookie(AUTH_COOKIE_NAMES.ACCESS_TOKEN, tokens.accessToken, {
    ...baseOptions,
    maxAge: accessMaxAge,
  });
  res.cookie(AUTH_COOKIE_NAMES.REFRESH_TOKEN, tokens.refreshToken, {
    ...baseOptions,
    maxAge: refreshMaxAge,
  });
}

export function clearAuthCookies(
  req: Request,
  res: Response,
  configService?: ConfigService,
): void {
  const baseOptions = buildBaseCookieOptions(req, configService);
  res.clearCookie(AUTH_COOKIE_NAMES.ACCESS_TOKEN, baseOptions);
  res.clearCookie(AUTH_COOKIE_NAMES.REFRESH_TOKEN, baseOptions);
}