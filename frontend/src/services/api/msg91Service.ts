import { authApi } from './authApi';
import { apiFetch } from './client';

declare global {
  interface Window {
    initSendOTP?: (config: Record<string, unknown>) => void;
    sendOtp?: (
      identifier: string,
      success?: (data: unknown) => void,
      failure?: (error: unknown) => void,
    ) => void;
    verifyOtp?: (
      otp: string,
      success?: (data: unknown) => void,
      failure?: (error: unknown) => void,
      requestId?: string,
    ) => void;
    retryOtp?: (
      retryChannel: string | null,
      success?: (data: unknown) => void,
      failure?: (error: unknown) => void,
      requestId?: string,
    ) => void;
    getWidgetData?: () => { captchaValidations?: number | boolean } | null;
    hcaptcha?: unknown;
    __msg91_widget_loaded__?: boolean;
    __msg91_init_error__?: unknown;
    __msg91_last_verified_token__?: string;
    __loadMsg91Widget__?: () => void;
  }
}

const PENDING_OTP_SESSION_KEY = 'carenest_pending_otp_session';
const WIDGET_READY_TIMEOUT_MS = 8000;
const WIDGET_CALL_TIMEOUT_MS = 20000;

export interface PendingOtpSession {
  readonly mobileNumber?: string;
  readonly challengeId?: string;
  readonly msg91ReqId?: string;
  readonly source?: 'login' | 'register';
  readonly welcome?: unknown;
}

export function savePendingOtpSession(session: PendingOtpSession): void {
  try {
    sessionStorage.setItem(PENDING_OTP_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage unavailability in restricted browsing modes
  }
}

export function loadPendingOtpSession(): PendingOtpSession {
  try {
    const raw = sessionStorage.getItem(PENDING_OTP_SESSION_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as PendingOtpSession;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function clearPendingOtpSession(): void {
  try {
    sessionStorage.removeItem(PENDING_OTP_SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function formatIndianMobileForMsg91(mobile: string): string {
  const digitsOnly = mobile.replace(/\D/g, '');
  if (digitsOnly.length === 10) {
    return `91${digitsOnly}`;
  }
  if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
    return digitsOnly;
  }
  return digitsOnly;
}

function extractErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'string' && error.trim()) return error;
  if (Array.isArray(error) && error.length > 0) return String(error[0]);
  if (error && typeof error === 'object') {
    const obj = error as Record<string, unknown>;
    if (typeof obj.message === 'string' && obj.message.trim()) return obj.message;
    if (Array.isArray(obj.errors) && obj.errors.length > 0) return String(obj.errors[0]);
    if (obj.data && typeof obj.data === 'object') {
      const inner = (obj.data as Record<string, unknown>).message;
      if (typeof inner === 'string' && inner.trim()) return inner;
    }
  }
  return fallback;
}

function extractMsg91ReqId(data: unknown): string | undefined {
  if (!data || typeof data !== 'object') return undefined;
  const obj = data as Record<string, unknown>;
  const nested = obj.data && typeof obj.data === 'object' ? (obj.data as Record<string, unknown>) : undefined;
  const candidates = [
    obj.message,
    obj.request_id,
    obj.requestId,
    obj.reqId,
    nested?.request_id,
    nested?.requestId,
    nested?.reqId,
  ];
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim().length > 0) {
      return c.trim();
    }
  }
  return undefined;
}

function extractMsg91VerifiedToken(data: unknown): string | undefined {
  if (typeof data === 'string' && data.trim().length > 20) {
    return data.trim();
  }
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    const candidates = [
      obj['access-token'],
      obj.token,
      obj.jwt,
      obj.data,
      typeof obj.message === 'string' && (obj.message.startsWith('eyJ') || obj.message.length > 20)
        ? obj.message
        : undefined,
    ];
    for (const c of candidates) {
      if (typeof c === 'string' && c.trim().length > 20) {
        return c.trim();
      }
    }
  }
  return window.__msg91_last_verified_token__;
}

let dynamicBootstrapPromise: Promise<boolean> | null = null;

function loadScriptWithFallback(urls: readonly string[]): Promise<boolean> {
  return new Promise((resolve) => {
    let idx = 0;
    const attempt = () => {
      const url = urls[idx];
      if (!url) {
        resolve(false);
        return;
      }
      const script = document.createElement('script');
      script.src = url;
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => {
        idx += 1;
        attempt();
      };
      document.head.appendChild(script);
    };
    attempt();
  });
}

/**
 * Dynamically bootstraps the MSG91 browser OTP widget using public widget config
 * from the backend when build-time VITE_MSG91_* env vars were not baked into index.html.
 */
async function bootstrapWidgetFromBackend(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (typeof window.sendOtp === 'function') return true;
  if (dynamicBootstrapPromise) return dynamicBootstrapPromise;

  dynamicBootstrapPromise = (async () => {
    try {
      const res = await apiFetch<{ widgetId?: string | null; tokenAuth?: string | null }>(
        '/auth/citizen/otp/widget-config',
      );
      const widgetId = res.data?.widgetId?.trim();
      const tokenAuth = res.data?.tokenAuth?.trim();
      if (!res.success || !widgetId || !tokenAuth) {
        return false;
      }

      window.__msg91_init_error__ = null;

      if (typeof window.initSendOTP !== 'function') {
        const loaded = await loadScriptWithFallback([
          'https://verify.msg91.com/otp-provider.js',
          'https://verify.phone91.com/otp-provider.js',
        ]);
        if (!loaded || typeof window.initSendOTP !== 'function') {
          window.__msg91_init_error__ = 'Unable to load MSG91 OTP script.';
          return false;
        }
      }

      window.initSendOTP({
        widgetId,
        tokenAuth,
        exposeMethods: true,
        useShadowDOM: false,
        success: (data: unknown) => {
          const token = extractMsg91VerifiedToken(data);
          if (token) {
            window.__msg91_last_verified_token__ = token;
          }
        },
        failure: () => {
          // Transient send/verify failures must not permanently break widget init
        },
      });
      window.__msg91_widget_loaded__ = true;
      return true;
    } catch {
      return false;
    }
  })().finally(() => {
    dynamicBootstrapPromise = null;
  });

  return dynamicBootstrapPromise;
}

/**
 * Waits until MSG91 OTP Widget metadata (and hCaptcha, if enabled) finish initializing.
 */
async function waitForMsg91WidgetReady(timeoutMs = WIDGET_READY_TIMEOUT_MS): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  if (typeof window.__loadMsg91Widget__ === 'function') {
    window.__loadMsg91Widget__();
  }

  if (
    typeof window.sendOtp !== 'function' &&
    window.__msg91_init_error__ === 'MSG91 widget credentials are not configured.'
  ) {
    await bootstrapWidgetFromBackend();
  }

  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    if (typeof window.sendOtp === 'function') {
      const widgetData = typeof window.getWidgetData === 'function' ? window.getWidgetData() : null;
      if (widgetData !== null) {
        if (!widgetData.captchaValidations || typeof window.hcaptcha !== 'undefined') {
          return true;
        }
      }
    }
    if (typeof window.__msg91_init_error__ === 'string') {
      return false;
    }
    await new Promise((r) => setTimeout(r, 150));
  }

  return typeof window.sendOtp === 'function';
}

/**
 * Dispatches an SMS OTP via the official MSG91 Browser OTP Widget.
 */
export async function sendMsg91WidgetOtp(
  mobileNumber: string,
): Promise<{ success: boolean; reqId?: string; data?: unknown; error?: string }> {
  const ready = await waitForMsg91WidgetReady();
  if (!ready || typeof window.sendOtp !== 'function') {
    return {
      success: false,
      error: 'MSG91 OTP widget did not finish loading in your browser.',
    };
  }

  const identifier = formatIndianMobileForMsg91(mobileNumber);

  return new Promise((resolve) => {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      resolve({
        success: false,
        error: 'OTP widget request timed out waiting for captcha verification.',
      });
    }, WIDGET_CALL_TIMEOUT_MS);

    try {
      window.sendOtp!(
        identifier,
        (data) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          resolve({
            success: true,
            reqId: extractMsg91ReqId(data),
            data,
          });
        },
        (error) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          resolve({
            success: false,
            error: extractErrorMessage(error, 'Failed to send OTP via MSG91 widget.'),
          });
        },
      );
    } catch (err) {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve({
        success: false,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  });
}

/**
 * Verifies a 6-digit OTP code using the MSG91 widget and returns the JWT access token.
 */
export async function verifyMsg91WidgetOtp(
  otpCode: string,
  reqId?: string,
): Promise<{
  success: boolean;
  token?: string;
  rejected?: boolean;
  widgetUnavailable?: boolean;
  error?: string;
}> {
  if (typeof window === 'undefined' || typeof window.verifyOtp !== 'function') {
    return { success: false, widgetUnavailable: true, error: 'MSG91 widget not ready' };
  }

  window.__msg91_last_verified_token__ = undefined;

  return new Promise((resolve) => {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      resolve({
        success: false,
        widgetUnavailable: true,
        error: 'Timed out verifying OTP with MSG91 widget.',
      });
    }, WIDGET_CALL_TIMEOUT_MS);

    try {
      window.verifyOtp!(
        otpCode.trim(),
        (data) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          const token = extractMsg91VerifiedToken(data);
          resolve({ success: true, token });
        },
        (error) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          resolve({
            success: false,
            rejected: true,
            error: extractErrorMessage(error, 'Invalid or expired OTP code.'),
          });
        },
        reqId,
      );
    } catch (err) {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve({
        success: false,
        widgetUnavailable: true,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  });
}

/**
 * Resends the OTP over SMS (channel '11') using MSG91 Custom Widget retryOtp.
 */
export async function retryMsg91WidgetOtp(
  reqId?: string,
): Promise<{ success: boolean; reqId?: string; error?: string }> {
  if (typeof window === 'undefined' || typeof window.retryOtp !== 'function') {
    return { success: false, error: 'MSG91 retryOtp not available' };
  }

  return new Promise((resolve) => {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      resolve({ success: false, error: 'Resend OTP request timed out.' });
    }, WIDGET_CALL_TIMEOUT_MS);

    try {
      window.retryOtp!(
        '11',
        (data) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          resolve({ success: true, reqId: extractMsg91ReqId(data) || reqId });
        },
        (error) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          resolve({
            success: false,
            error: extractErrorMessage(error, 'Failed to resend OTP via MSG91 widget.'),
          });
        },
        reqId,
      );
    } catch (err) {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve({ success: false, error: String(err) });
    }
  });
}

/**
 * Shared Login/Registration OTP dispatch flow:
 * 1) Awaits browser MSG91 widget SMS delivery first (so real SMS + captcha complete cleanly).
 * 2) Falls back to backend dispatch only if widget wasn't loaded (e.g. server SendOTP mode).
 * 3) Registers the Swasth Bharat Yojna backend challengeId and never proceeds if neither dispatched an SMS.
 */
export async function requestCitizenOtpWithWidget(
  mobileNumber: string,
  purpose: 'login' | 'register',
): Promise<{
  success: boolean;
  challengeId?: string;
  msg91ReqId?: string;
  alreadyRegistered?: boolean;
  notRegistered?: boolean;
  error?: string;
}> {
  const availability = await authApi.checkCitizenMobileRegistered(mobileNumber);
  if (purpose === 'register' && availability.success && availability.data?.registered) {
    return {
      success: false,
      alreadyRegistered: true,
      error: 'This mobile number is already registered. Please log in instead.',
    };
  }
  if (purpose === 'login' && availability.success && !availability.data?.registered) {
    return {
      success: false,
      notRegistered: true,
      error: 'This mobile number is not registered yet. Please register first.',
    };
  }

  const widgetRes = await sendMsg91WidgetOtp(mobileNumber);

  const backendRes = await authApi.requestCitizenOtp({
    mobileNumber,
    purpose,
    ...(widgetRes.success ? { widgetRequestId: widgetRes.reqId || 'widget_dispatched' } : {}),
  });

  if (backendRes.success && backendRes.data?.challengeId) {
    return {
      success: true,
      challengeId: backendRes.data.challengeId,
      msg91ReqId: widgetRes.reqId,
    };
  }

  const isAlreadyRegistered =
    backendRes.statusCode === 409 ||
    Boolean(backendRes.error?.toLowerCase().includes('already registered'));
  const isNotRegistered =
    backendRes.statusCode === 404 ||
    Boolean(backendRes.error?.toLowerCase().includes('not registered'));

  const combinedError = widgetRes.error
    ? `${widgetRes.error}${backendRes.error ? ` — ${backendRes.error}` : ''}`
    : backendRes.error || 'Failed to dispatch verification code.';

  if (isAlreadyRegistered) {
    return {
      success: false,
      alreadyRegistered: true,
      error: backendRes.error || 'This mobile number is already registered. Please log in instead.',
    };
  }

  if (isNotRegistered) {
    return {
      success: false,
      notRegistered: true,
      error: backendRes.error || 'This mobile number is not registered yet. Please register first.',
    };
  }

  if (combinedError.toLowerCase().includes('ipblocked') || combinedError.includes('408')) {
    return {
      success: false,
      error:
        'Network IP temporarily rate-limited by SMS Gateway (IPBlocked). Please switch to mobile hotspot/data or unblock this IP in the MSG91 dashboard.',
    };
  }

  return {
    success: false,
    error: combinedError,
  };
}
