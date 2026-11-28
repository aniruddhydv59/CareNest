declare global {
  interface Window {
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
      retryChannel?: string | ((data: unknown) => void),
      success?: (data: unknown) => void,
      failure?: (error: unknown) => void,
    ) => void;
    __msg91_widget_loaded__?: boolean;
    __msg91_last_verified_token__?: string;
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

/**
 * Dispatches an SMS OTP via the official MSG91 OTP Widget.
 * Returns a Promise that resolves when MSG91 acknowledges sending or logs a failure.
 */
export async function sendMsg91WidgetOtp(
  mobileNumber: string,
): Promise<{ success: boolean; data?: unknown; error?: string }> {
  const identifier = formatIndianMobileForMsg91(mobileNumber);

  if (typeof window !== 'undefined' && typeof window.sendOtp === 'function') {
    return new Promise((resolve) => {
      try {
        console.log(`[CareNest MSG91] Calling window.sendOtp for ${identifier}...`);
        window.sendOtp!(
          identifier,
          (data) => {
            console.log('[CareNest MSG91] sendOtp success callback:', data);
            resolve({ success: true, data });
          },
          (error) => {
            console.warn('[CareNest MSG91] sendOtp error callback:', error);
            resolve({
              success: false,
              error: typeof error === 'string' ? error : JSON.stringify(error),
            });
          },
        );
      } catch (err) {
        console.warn('[CareNest MSG91] Exception in window.sendOtp:', err);
        resolve({
          success: false,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    });
  }

  console.warn('[CareNest MSG91] window.sendOtp not yet ready on window object.');
  return { success: false, error: 'MSG91 widget not ready' };
}

/**
 * Verifies an OTP code using the MSG91 widget.
 * If successful, retrieves the JWT access token from the widget response.
 */
export async function verifyMsg91WidgetOtp(
  otpCode: string,
): Promise<{ success: boolean; token?: string; error?: string }> {
  if (typeof window !== 'undefined' && typeof window.verifyOtp === 'function') {
    return new Promise((resolve) => {
      try {
        console.log(`[CareNest MSG91] Calling window.verifyOtp with code...`);
        window.verifyOtp!(
          otpCode.trim(),
          (data) => {
            console.log('[CareNest MSG91] verifyOtp success callback:', data);
            let token = window.__msg91_last_verified_token__;
            if (typeof data === 'string' && data.length > 20) {
              token = data;
            } else if (data && typeof data === 'object') {
              const obj = data as Record<string, unknown>;
              if (typeof obj['access-token'] === 'string') token = obj['access-token'];
              else if (typeof obj.token === 'string') token = obj.token;
              else if (typeof obj.jwt === 'string') token = obj.jwt;
              else if (typeof obj.data === 'string') token = obj.data;
            }
            resolve({ success: true, token });
          },
          (error) => {
            console.warn('[CareNest MSG91] verifyOtp error callback:', error);
            resolve({
              success: false,
              error: typeof error === 'string' ? error : JSON.stringify(error),
            });
          },
        );
      } catch (err) {
        console.warn('[CareNest MSG91] Exception in window.verifyOtp:', err);
        resolve({
          success: false,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    });
  }

  return { success: false, error: 'MSG91 widget not ready' };
}

/**
 * Resends the OTP using MSG91 widget retryOtp method.
 */
export async function retryMsg91WidgetOtp(): Promise<{ success: boolean; error?: string }> {
  if (typeof window !== 'undefined' && typeof window.retryOtp === 'function') {
    return new Promise((resolve) => {
      try {
        window.retryOtp!(
          (data) => {
            console.log('[CareNest MSG91] retryOtp success callback:', data);
            resolve({ success: true });
          },
          (error) => {
            console.warn('[CareNest MSG91] retryOtp error callback:', error);
            resolve({ success: false, error: String(error) });
          },
        );
      } catch (err) {
        resolve({ success: false, error: String(err) });
      }
    });
  }
  return { success: false, error: 'MSG91 retryOtp not available' };
}
