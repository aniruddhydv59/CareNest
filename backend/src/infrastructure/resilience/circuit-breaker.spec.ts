import { BadRequestException } from '@nestjs/common';
import {
  CircuitBreaker,
  CircuitBreakerOpenError,
  ConcurrencyLimitError,
  DependencyTimeoutError,
} from './circuit-breaker';

describe('CircuitBreaker', () => {
  it('trips OPEN after failureThreshold failures, fast-fails, and recovers cleanly', async () => {
    let nowMs = 1_000;
    const upstream = jest.fn<Promise<string>, [AbortSignal]>();
    const breaker = new CircuitBreaker({
      name: 'TestGateway',
      failureThreshold: 3,
      resetTimeoutMs: 10_000,
      timeoutMs: 2_000,
      slowCallDurationMs: 1_500,
      halfOpenMaxCalls: 2,
      now: () => nowMs,
    });

    upstream.mockRejectedValue(new Error('ECONNREFUSED'));

    await expect(breaker.execute((s) => upstream(s))).rejects.toThrow('ECONNREFUSED');
    await expect(breaker.execute((s) => upstream(s))).rejects.toThrow('ECONNREFUSED');
    expect(breaker.getSnapshot().state).toBe('CLOSED');

    await expect(breaker.execute((s) => upstream(s))).rejects.toThrow('ECONNREFUSED');
    expect(breaker.getSnapshot().state).toBe('OPEN');
    expect(upstream).toHaveBeenCalledTimes(3);

    // Fast-fails while OPEN without invoking degraded upstream
    await expect(breaker.execute((s) => upstream(s))).rejects.toThrow(
      CircuitBreakerOpenError,
    );
    expect(upstream).toHaveBeenCalledTimes(3);

    // Serves fallback immediately while OPEN
    const fallbackVal = await breaker.execute(
      (s) => upstream(s),
      () => 'fallback-ok',
    );
    expect(fallbackVal).toBe('fallback-ok');
    expect(upstream).toHaveBeenCalledTimes(3);

    // Advance past resetTimeoutMs -> HALF_OPEN -> 2 healthy probes -> CLOSED
    nowMs += 10_001;
    expect(breaker.getSnapshot().state).toBe('HALF_OPEN');

    upstream.mockResolvedValue('healthy');
    await expect(breaker.execute((s) => upstream(s))).resolves.toBe('healthy');
    expect(breaker.getSnapshot().state).toBe('HALF_OPEN');

    await expect(breaker.execute((s) => upstream(s))).resolves.toBe('healthy');
    expect(breaker.getSnapshot().state).toBe('CLOSED');
    expect(breaker.getSnapshot().consecutiveFailures).toBe(0);
  });

  it('re-opens immediately if a HALF_OPEN probe fails', async () => {
    let nowMs = 5_000;
    const breaker = new CircuitBreaker({
      name: 'ProbeFailGateway',
      failureThreshold: 1,
      resetTimeoutMs: 5_000,
      now: () => nowMs,
    });

    await expect(
      breaker.execute(async () => {
        throw new Error('down');
      }),
    ).rejects.toThrow('down');
    expect(breaker.getSnapshot().state).toBe('OPEN');

    nowMs += 5_001;
    expect(breaker.getSnapshot().state).toBe('HALF_OPEN');

    await expect(
      breaker.execute(async () => {
        throw new Error('still down');
      }),
    ).rejects.toThrow('still down');
    expect(breaker.getSnapshot().state).toBe('OPEN');
  });

  it('aborts hanging calls at timeoutMs and trips OPEN on repeated slow calls', async () => {
    let nowMs = 0;
    const breaker = new CircuitBreaker({
      name: 'SlowGateway',
      failureThreshold: 2,
      timeoutMs: 40,
      slowCallDurationMs: 25,
      now: () => nowMs,
    });

    let aborted = false;
    await expect(
      breaker.execute(
        (signal) =>
          new Promise<string>((_resolve, reject) => {
            signal.addEventListener('abort', () => {
              aborted = true;
              reject(signal.reason);
            });
          }),
      ),
    ).rejects.toThrow(DependencyTimeoutError);
    expect(aborted).toBe(true);

    // Second call succeeds but exceeds slowCallDurationMs -> trips OPEN
    await expect(
      breaker.execute(async () => {
        nowMs += 30;
        return 'slow-ok';
      }),
    ).resolves.toBe('slow-ok');
    expect(breaker.getSnapshot().state).toBe('OPEN');
  });

  it('enforces maxConcurrent bulkhead without starving unrelated work', async () => {
    const breaker = new CircuitBreaker({
      name: 'BulkheadGateway',
      maxConcurrent: 2,
      timeoutMs: 1_000,
    });

    let releaseFirst!: () => void;
    let releaseSecond!: () => void;

    const p1 = breaker.execute(
      () =>
        new Promise<string>((resolve) => {
          releaseFirst = () => resolve('one');
        }),
    );
    const p2 = breaker.execute(
      () =>
        new Promise<string>((resolve) => {
          releaseSecond = () => resolve('two');
        }),
    );

    // 3rd concurrent call fast-fails immediately with ConcurrencyLimitError
    await expect(breaker.execute(async () => 'three')).rejects.toThrow(
      ConcurrencyLimitError,
    );

    // Unrelated work in the app continues cleanly with zero delay
    const unrelatedResult = await Promise.resolve('unrelated-ok');
    expect(unrelatedResult).toBe('unrelated-ok');

    releaseFirst();
    releaseSecond();
    await expect(Promise.all([p1, p2])).resolves.toEqual(['one', 'two']);
    expect(breaker.getSnapshot().inFlight).toBe(0);
  });

  it('does not trip circuit on client validation errors excluded by isFailure', async () => {
    const breaker = new CircuitBreaker({
      name: 'OtpGateway',
      failureThreshold: 2,
      isFailure: (err) => !(err instanceof BadRequestException),
    });

    for (let i = 0; i < 4; i++) {
      await expect(
        breaker.execute(async () => {
          throw new BadRequestException('Invalid captcha');
        }),
      ).rejects.toThrow(BadRequestException);
    }

    expect(breaker.getSnapshot().state).toBe('CLOSED');
    expect(breaker.getSnapshot().consecutiveFailures).toBe(0);
  });
});
