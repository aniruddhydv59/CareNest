/**
 * Masks sensitive credentials and personal data (DPDP PII) for structured logs.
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

const SECRET_KEY_SUBSTRINGS = [
  'password',
  'token',
  'secret',
  'authorization',
  'cookie',
  'otp',
  'authkey',
  'signature',
];

const MOBILE_LIKE_KEYS = new Set([
  'mobilenumber',
  'mobile',
  'phone',
  'guardianmobile',
  'citizenmobile',
  'nomineecontact',
  'contactnumber',
]);

const REDACTED_PII_KEYS = new Set([
  'fullname',
  'citizenname',
  'nomineename',
  'guardianname',
  'dateofbirth',
  'dob',
  'fulladdress',
  'address',
  'utrreference',
  'aadhaar',
  'pan',
]);

export function maskSensitiveFields(obj: unknown): unknown {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(maskSensitiveFields);

  const output: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    const lowerKey = key.toLowerCase();

    if (SECRET_KEY_SUBSTRINGS.some((sub) => lowerKey.includes(sub))) {
      output[key] = '[REDACTED]';
    } else if (lowerKey === 'email' && typeof value === 'string') {
      output[key] = maskEmail(value);
    } else if (MOBILE_LIKE_KEYS.has(lowerKey) && typeof value === 'string') {
      output[key] = value.includes('@') ? maskEmail(value) : maskMobile(value);
    } else if (REDACTED_PII_KEYS.has(lowerKey)) {
      output[key] = '[REDACTED_PII]';
    } else if (typeof value === 'object' && value !== null) {
      output[key] = maskSensitiveFields(value);
    } else {
      output[key] = value;
    }
  }
  return output;
}
