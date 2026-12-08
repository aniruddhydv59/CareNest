export type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export class CircuitBreakerOpenError extends Error {
  constructor(
    public readonly serviceName: string,
    public readonly retryAfterMs: number,
  ) {
    super(
      `${serviceName} circuit breaker is OPEN (fast-failing for ${Math.ceil(retryAfterMs / 1000)}s)`,
    );
    this.name = 'CircuitBreakerOpenError';
  }
}

export class ConcurrencyLimitError extends Error {
  constructor(
    public readonly serviceName: string,
    public readonly maxConcurrent: number,
  ) {
    super(`${serviceName} concurrency limit (${maxConcurrent}) reached`);
    this.name = 'ConcurrencyLimitError';
  }
}

export class DependencyTimeoutError extends Error {
  constructor(
    public readonly serviceName: string,
    public readonly timeoutMs: number,
  ) {
    super(`${serviceName} request timed out after ${timeoutMs}ms`);
    this.name = 'DependencyTimeoutError';
  }
}

export interface CircuitBreakerOptions {
  /** Human-readable name for logging and error messages */
  name: string;
  /** Consecutive failures or slow calls required to trip OPEN (default: 5) */
  failureThreshold?: number;
  /** Cooldown in ms before transitioning OPEN -> HALF_OPEN (default: 30_000) */
  resetTimeoutMs?: number;
  /** Hard per-call timeout in ms triggering AbortSignal (default: 8_000) */
  timeoutMs?: number;
  /** Calls slower than this (ms) count as degraded/slow toward tripping (default: 5_000) */
  slowCallDurationMs?: number;
  /** Maximum concurrent in-flight calls allowed (bulkhead) (default: 20) */
  maxConcurrent?: number;
  /** Successful probe calls needed in HALF_OPEN to close circuit (default: 2) */
  halfOpenMaxCalls?: number;
  /** Predicate deciding whether a thrown error counts as an upstream failure */
  isFailure?: (err: unknown) => boolean;
  /** Optional clock override for deterministic tests */
  now?: () => number;
}

export interface CircuitBreakerSnapshot {
  name: string;
  state: CircuitState;
  consecutiveFailures: number;
  inFlight: number;
  halfOpenSuccesses: number;
  openedAt: number | null;
}

/**
 * Lightweight Circuit Breaker + Bulkhead (concurrency limit) + Timeout guard
 * for external network dependencies so slow/failing upstreams fail fast
 * instead of exhausting connections and threads across the application.
 */
export class CircuitBreaker {
  private readonly name: string;
  private readonly failureThreshold: number;
  private readonly resetTimeoutMs: number;
  private readonly timeoutMs: number;
  private readonly slowCallDurationMs: number;
  private readonly maxConcurrent: number;
  private readonly halfOpenMaxCalls: number;
  private readonly isFailure: (err: unknown) => boolean;
  private readonly now: () => number;

  private state: CircuitState = 'CLOSED';
  private consecutiveFailures = 0;
  private halfOpenSuccesses = 0;
  private halfOpenInFlight = 0;
  private openedAt: number | null = null;
  private inFlight = 0;

  constructor(options: CircuitBreakerOptions) {
    this.name = options.name;
    this.failureThreshold = options.failureThreshold ?? 5;
    this.resetTimeoutMs = options.resetTimeoutMs ?? 30_000;
    this.timeoutMs = options.timeoutMs ?? 8_000;
    this.slowCallDurationMs = options.slowCallDurationMs ?? 5_000;
    this.maxConcurrent = options.maxConcurrent ?? 20;
    this.halfOpenMaxCalls = options.halfOpenMaxCalls ?? 2;
    this.isFailure = options.isFailure ?? (() => true);
    this.now = options.now ?? (() => Date.now());
  }

  getSnapshot(): CircuitBreakerSnapshot {
    this.evaluateStateTransition();
    return {
      name: this.name,
      state: this.state,
      consecutiveFailures: this.consecutiveFailures,
      inFlight: this.inFlight,
      halfOpenSuccesses: this.halfOpenSuccesses,
      openedAt: this.openedAt,
    };
  }

  private evaluateStateTransition(): void {
    if (this.state === 'OPEN' && this.openedAt !== null) {
      if (this.now() - this.openedAt >= this.resetTimeoutMs) {
        this.state = 'HALF_OPEN';
        this.halfOpenSuccesses = 0;
        this.halfOpenInFlight = 0;
      }
    }
  }

  private tripOpen(): void {
    this.state = 'OPEN';
    this.openedAt = this.now();
    this.halfOpenSuccesses = 0;
    this.halfOpenInFlight = 0;
  }

  private recordSuccess(durationMs: number): void {
    if (durationMs > this.slowCallDurationMs) {
      // Slow response degrades health toward tripping OPEN
      this.recordFailure();
      return;
    }

    if (this.state === 'HALF_OPEN') {
      this.halfOpenSuccesses += 1;
      if (this.halfOpenSuccesses >= this.halfOpenMaxCalls) {
        this.state = 'CLOSED';
        this.consecutiveFailures = 0;
        this.openedAt = null;
        this.halfOpenSuccesses = 0;
      }
      return;
    }

    this.consecutiveFailures = 0;
  }

  private recordFailure(): void {
    if (this.state === 'HALF_OPEN') {
      this.tripOpen();
      return;
    }

    this.consecutiveFailures += 1;
    if (this.consecutiveFailures >= this.failureThreshold) {
      this.tripOpen();
    }
  }

  async execute<T>(
    operation: (signal: AbortSignal) => Promise<T>,
    fallback?: (error: unknown) => Promise<T> | T,
  ): Promise<T> {
    this.evaluateStateTransition();

    if (this.state === 'OPEN') {
      const elapsed = this.openedAt !== null ? this.now() - this.openedAt : 0;
      const err = new CircuitBreakerOpenError(
        this.name,
        Math.max(0, this.resetTimeoutMs - elapsed),
      );
      if (fallback) {
        return fallback(err);
      }
      throw err;
    }

    if (this.state === 'HALF_OPEN' && this.halfOpenInFlight >= this.halfOpenMaxCalls) {
      const err = new CircuitBreakerOpenError(this.name, this.resetTimeoutMs);
      if (fallback) {
        return fallback(err);
      }
      throw err;
    }

    if (this.inFlight >= this.maxConcurrent) {
      const err = new ConcurrencyLimitError(this.name, this.maxConcurrent);
      if (fallback) {
        return fallback(err);
      }
      throw err;
    }

    this.inFlight += 1;
    if (this.state === 'HALF_OPEN') {
      this.halfOpenInFlight += 1;
    }

    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const startedAt = this.now();

    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller.abort(new DependencyTimeoutError(this.name, this.timeoutMs));
        reject(new DependencyTimeoutError(this.name, this.timeoutMs));
      }, this.timeoutMs);
      if (typeof timer.unref === 'function') {
        timer.unref();
      }
    });

    try {
      const result = await Promise.race([operation(controller.signal), timeoutPromise]);
      this.recordSuccess(this.now() - startedAt);
      return result;
    } catch (err) {
      if (this.isFailure(err)) {
        this.recordFailure();
      }
      if (fallback) {
        return fallback(err);
      }
      throw err;
    } finally {
      if (timer) {
        clearTimeout(timer);
      }
      this.inFlight -= 1;
      if (this.state === 'HALF_OPEN' && this.halfOpenInFlight > 0) {
        this.halfOpenInFlight -= 1;
      }
    }
  }
}
