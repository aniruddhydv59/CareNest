import { Test } from '@nestjs/testing';
import { Writable } from 'stream';
import { StructuredLoggerService } from './logger.service';
import { runWithRequestContext, updateRequestContext } from './request-context';

function createMemoryStream() {
  const lines: string[] = [];
  const stream = new Writable({
    write(chunk, _encoding, callback) {
      lines.push(chunk.toString('utf8').trim());
      callback();
    },
  });
  return { stream, lines };
}

describe('StructuredLoggerService', () => {
  const originalNodeEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv;
  });

  it('outputs structured JSON with request_id, user_id, organization_id and redacts secrets & PII', () => {
    process.env.NODE_ENV = 'development';
    const { stream, lines } = createMemoryStream();
    const logger = new StructuredLoggerService(stream);

    runWithRequestContext({ request_id: 'req_12345' }, () => {
      updateRequestContext({ user_id: 'usr_67890', organization_id: 'org_south_delhi' });
      logger.info('HTTP request completed', {
        method: 'POST',
        path: '/api/v1/citizen/profile',
        statusCode: 200,
        latencyMs: 42,
        password: 'SuperSecretPassword!',
        accessToken: 'jwt.token.value',
        webhookSecret: 'rzp_whsec_123',
        authorization: 'Bearer abc.def',
        mobileNumber: '9876543210',
        email: 'rajesh@example.com',
        fullName: 'Rajesh Kumar',
        dateOfBirth: '1988-06-15',
        fullAddress: 'Flat 402, Saket, New Delhi',
      });
    });

    expect(lines).toHaveLength(1);
    const parsed = JSON.parse(lines[0]) as Record<string, unknown>;

    expect(parsed.level).toBe('info');
    expect(parsed.msg).toBe('HTTP request completed');
    expect(parsed.request_id).toBe('req_12345');
    expect(parsed.user_id).toBe('usr_67890');
    expect(parsed.organization_id).toBe('org_south_delhi');

    const meta = parsed.meta as Record<string, unknown>;
    expect(meta.password).toBe('[REDACTED]');
    expect(meta.accessToken).toBe('[REDACTED]');
    expect(meta.webhookSecret).toBe('[REDACTED]');
    expect(meta.authorization).toBe('[REDACTED]');
    expect(meta.mobileNumber).toBe('98******10');
    expect(meta.email).toBe('r***h@example.com');
    expect(meta.fullName).toBe('[REDACTED_PII]');
    expect(meta.dateOfBirth).toBe('[REDACTED_PII]');
    expect(meta.fullAddress).toBe('[REDACTED_PII]');
  });

  it('suppresses debug logs in production while keeping info/warn/error active', () => {
    process.env.NODE_ENV = 'production';
    const { stream, lines } = createMemoryStream();
    const logger = new StructuredLoggerService(stream);

    logger.debug('debug details that must not appear in prod');
    logger.info('info visible in prod');
    logger.warn('warn visible in prod');
    logger.error('error visible in prod', 'Error: stack');

    expect(lines).toHaveLength(3);
    expect(lines.map((l) => JSON.parse(l).level)).toEqual(['info', 'warn', 'error']);
  });

  it('instantiates cleanly via NestJS DI container without LOGGER_DESTINATION provider', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [StructuredLoggerService],
    }).compile();

    const logger = moduleRef.get(StructuredLoggerService);
    expect(logger).toBeInstanceOf(StructuredLoggerService);
  });
});
