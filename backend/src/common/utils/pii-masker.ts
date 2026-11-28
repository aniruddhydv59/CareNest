/**
 * Masks sensitive PII for logs and diagnostic traces.
 */
export function maskMobile(mobile?: string): string {
  if (!mobile || mobile.length < 6) return '***';
  return `${mobile.substring(0, 2)}******${mobile.substring(mobile.length - 2)}`;
}

export function maskEmail(email?: string): string {
  if (!email || !email.includes('@')) return '***@***';
  const [local, domain] = email.split('@');
  if (!local || !domain) return '***@***';
  const maskedLocal =
    local.length <= 2 ? `${local[0]}*` : `${local[0]}***${local[local.length - 1]}`;
  return `${maskedLocal}@${domain}`;
}

export function maskSensitiveFields(obj: unknown): unknown {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(maskSensitiveFields);

  const sensitiveKeys = new Set([
    'password',
    'passwordhash',
    'refreshtoken',
    'refreshtokenhash',
    'authorization',
    'cookie',
    'otp',
    'otpcode',
    'secret',
    'webhooksecret',
  ]);

  const output: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    const lowerKey = key.toLowerCase();
    if (sensitiveKeys.has(lowerKey)) {
      output[key] = '[REDACTED]';
    } else if (lowerKey === 'mobilenumber' && typeof value === 'string') {
      output[key] = maskMobile(value);
    } else if (lowerKey === 'email' && typeof value === 'string') {
      output[key] = maskEmail(value);
    } else if (typeof value === 'object' && value !== null) {
      output[key] = maskSensitiveFields(value);
    } else {
      output[key] = value;
    }
  }
  return output;
}
