import { BadGatewayException, BadRequestException } from '@nestjs/common';
import { SmsOtpProviderAdapter } from './dev-otp-provider.adapter';

describe('SmsOtpProviderAdapter', () => {
  let adapter: SmsOtpProviderAdapter;
  const originalEnv = process.env;
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.MSG91_AUTH_KEY;
    delete process.env.MSG91_WIDGET_ID;
    delete process.env.MSG91_TOKEN_AUTH;
    delete process.env.MSG91_OTP_TEMPLATE_ID;
    delete process.env.TWILIO_ACCOUNT_SID;
    delete process.env.TWILIO_AUTH_TOKEN;
    delete process.env.TWILIO_FROM_NUMBER;
    adapter = new SmsOtpProviderAdapter();
  });

  afterEach(() => {
    process.env = originalEnv;
    globalThis.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('registers challenge without server SMS dispatch when browser widgetRequestId is provided', async () => {
    process.env.MSG91_AUTH_KEY = 'authkey_test';
    process.env.MSG91_WIDGET_ID = 'widget_test_123';
    const fetchMock = jest.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await adapter.requestOtp('9876543210', 'login', {
      widgetRequestId: '366b_req_123',
    });

    expect(result.challengeId).toMatch(/^ch_/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('throws clear BadRequestException when MSG91 widget rejects server/Postman dispatch for Captcha', async () => {
    process.env.MSG91_AUTH_KEY = 'authkey_test';
    process.env.MSG91_WIDGET_ID = '366b426a6e41373330303433';

    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({ message: 'Invalid Captcha Token.', type: 'error', hasError: true }),
    }) as unknown as typeof fetch;

    await expect(adapter.requestOtp('9876543210', 'login')).rejects.toThrow(BadRequestException);
  });

  it('supports Postman server-side widget sendOtp and 6-digit OTP verification when Captcha is off', async () => {
    process.env.MSG91_AUTH_KEY = 'authkey_test';
    process.env.MSG91_WIDGET_ID = '366b426a6e41373330303433';

    globalThis.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ type: 'success', message: 'msg91_req_789' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ type: 'success', message: 'OTP verified successfully' }),
      }) as unknown as typeof fetch;

    const { challengeId } = await adapter.requestOtp('9876543210', 'login');
    const verified = await adapter.verifyOtp(challengeId, '654321');

    expect(verified).toEqual({
      verified: true,
      mobileNumber: '9876543210',
      purpose: 'login',
    });
  });

  it('extracts verified Indian mobile from MSG91 verifyAccessToken response message field', async () => {
    process.env.MSG91_AUTH_KEY = 'authkey_test';
    process.env.MSG91_WIDGET_ID = '366b426a6e41373330303433';

    const { challengeId } = await adapter.requestOtp('9876543210', 'register', {
      widgetRequestId: 'widget_dispatched',
    });

    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ type: 'success', message: '919876543210' }),
    }) as unknown as typeof fetch;

    const verified = await adapter.verifyOtp(
      challengeId,
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtb2JpbGUiOiI5MTk4NzY1NDMyMTAifQ.signature',
    );

    expect(verified).toEqual({
      verified: true,
      mobileNumber: '9876543210',
      purpose: 'register',
    });
  });

  it('throws BadGatewayException if SendOTP DLT endpoint returns an error payload', async () => {
    process.env.MSG91_AUTH_KEY = 'authkey_test';
    process.env.MSG91_OTP_TEMPLATE_ID = 'real_dlt_template_id';

    globalThis.fetch = jest
      .fn()
      // First call probes getWidgetProcess -> not a widget ID
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({}),
      })
      // Second call hits /api/v5/otp -> fails
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ type: 'error', message: 'Invalid template id' }),
      }) as unknown as typeof fetch;

    await expect(adapter.requestOtp('9876543210', 'login')).rejects.toThrow(BadGatewayException);
  });

  it('rejects MSG91 access-token replay or unknown challengeId without calling MSG91', async () => {
    process.env.MSG91_AUTH_KEY = 'authkey_test';
    const fetchMock = jest.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await adapter.verifyOtp(
      'ch_unknown_or_replayed',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtb2JpbGUiOiI5MTk4NzY1NDMyMTAifQ.signature',
    );

    expect(result).toEqual({ verified: false });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects MSG91 access-token if verified mobile does not match challenge mobile', async () => {
    process.env.MSG91_AUTH_KEY = 'authkey_test';
    process.env.MSG91_WIDGET_ID = '366b426a6e41373330303433';

    const { challengeId } = await adapter.requestOtp('9876543210', 'register', {
      widgetRequestId: 'widget_dispatched',
    });

    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ type: 'success', message: '919999888877' }),
    }) as unknown as typeof fetch;

    const result = await adapter.verifyOtp(
      challengeId,
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtb2JpbGUiOiI5MTk5OTk4ODg4NzcifQ.signature',
    );

    expect(result).toEqual({ verified: false });
  });
});
