import { ConfigService } from '@nestjs/config';
import { Request, Response } from 'express';
import {
  AUTH_COOKIE_NAMES,
  clearAuthCookies,
  cookieParserMiddleware,
  extractAccessTokenFromCookie,
  extractRefreshTokenFromCookie,
  parseCookieHeader,
  setAuthCookies,
} from './auth-cookies.util';

describe('auth-cookies.util', () => {
  it('parses Cookie header values accurately', () => {
    const parsed = parseCookieHeader(
      'theme=light; carenest_access_token=jwt.abc.123; carenest_refresh_token=ref_tok_99',
    );
    expect(parsed).toEqual({
      theme: 'light',
      carenest_access_token: 'jwt.abc.123',
      carenest_refresh_token: 'ref_tok_99',
    });
  });

  it('populates req.cookies in cookieParserMiddleware and extracts tokens', () => {
    const req = {
      headers: {
        cookie: `${AUTH_COOKIE_NAMES.ACCESS_TOKEN}=acc_1; ${AUTH_COOKIE_NAMES.REFRESH_TOKEN}=ref_1`,
      },
    } as unknown as Request;
    const next = jest.fn();

    cookieParserMiddleware(req, {} as Response, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(extractAccessTokenFromCookie(req)).toBe('acc_1');
    expect(extractRefreshTokenFromCookie(req)).toBe('ref_1');
  });

  it('sets HttpOnly SameSite=Lax cookies in development and SameSite=None Secure in production', () => {
    const devReq = { headers: {}, secure: false } as unknown as Request;
    const devRes = { cookie: jest.fn() } as unknown as Response;
    const devConfig = { get: jest.fn((_k: string, d?: unknown) => d) } as unknown as ConfigService;

    setAuthCookies(
      devReq,
      devRes,
      { accessToken: 'a1', refreshToken: 'r1', user: { role: 'citizen' } },
      devConfig,
    );

    expect(devRes.cookie).toHaveBeenCalledWith(
      AUTH_COOKIE_NAMES.ACCESS_TOKEN,
      'a1',
      expect.objectContaining({ httpOnly: true, sameSite: 'lax', secure: false, path: '/' }),
    );
    expect(devRes.cookie).toHaveBeenCalledWith(
      AUTH_COOKIE_NAMES.REFRESH_TOKEN,
      'r1',
      expect.objectContaining({ httpOnly: true, sameSite: 'lax', secure: false, path: '/' }),
    );

    const prodReq = { headers: { 'x-forwarded-proto': 'https' }, secure: true } as unknown as Request;
    const prodRes = { cookie: jest.fn() } as unknown as Response;
    const prodConfig = {
      get: jest.fn((k: string, d?: unknown) => (k === 'app.nodeEnv' ? 'production' : d)),
    } as unknown as ConfigService;

    setAuthCookies(
      prodReq,
      prodRes,
      { accessToken: 'a2', refreshToken: 'r2', user: { role: 'admin' } },
      prodConfig,
    );

    expect(prodRes.cookie).toHaveBeenCalledWith(
      AUTH_COOKIE_NAMES.ACCESS_TOKEN,
      'a2',
      expect.objectContaining({ httpOnly: true, sameSite: 'none', secure: true, path: '/' }),
    );
  });

  it('clears both auth cookies on logout', () => {
    const req = { headers: {}, secure: false } as unknown as Request;
    const res = { clearCookie: jest.fn() } as unknown as Response;

    clearAuthCookies(req, res);

    expect(res.clearCookie).toHaveBeenCalledWith(
      AUTH_COOKIE_NAMES.ACCESS_TOKEN,
      expect.objectContaining({ httpOnly: true, path: '/' }),
    );
    expect(res.clearCookie).toHaveBeenCalledWith(
      AUTH_COOKIE_NAMES.REFRESH_TOKEN,
      expect.objectContaining({ httpOnly: true, path: '/' }),
    );
  });
});