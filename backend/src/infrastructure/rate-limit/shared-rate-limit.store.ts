import { Inject, Injectable, Logger, Optional } from '@nestjs/common';

export const RATE_LIMIT_BACKEND = 'RATE_LIMIT_BACKEND';

export interface RateLimitConsumeResult {
  readonly count: number;
  readonly ttlMs: number;
}

export interface RateLimitBackend {
  increment(key: string, windowMs: number): Promise<RateLimitConsumeResult>;
}

/**
 * Process-local fallback store for single-instance dev & deterministic unit tests.
 */
export class InMemoryRateLimitBackend implements RateLimitBackend {
  private readonly buckets = new Map<string, { count: number; expiresAt: number }>();

  async increment(key: string, windowMs: number): Promise<RateLimitConsumeResult> {
    const now = Date.now();
    const existing = this.buckets.get(key);

    if (!existing || now >= existing.expiresAt) {
      const expiresAt = now + windowMs;
      this.buckets.set(key, { count: 1, expiresAt });
      return { count: 1, ttlMs: windowMs };
    }

    existing.count += 1;
    return {
      count: existing.count,
      ttlMs: Math.max(1, existing.expiresAt - now),
    };
  }

  clear(): void {
    this.buckets.clear();
  }
}

/**
 * Shared Upstash Redis REST backend so rate-limit counters stay consistent
 * across multiple Swasth Bharat Yojna server instances with zero TCP connection pooling overhead.
 */
export class UpstashRedisRateLimitBackend implements RateLimitBackend {
  private readonly logger = new Logger(UpstashRedisRateLimitBackend.name);

  constructor(
    private readonly restUrl: string,
    private readonly restToken: string,
    private readonly fallback: InMemoryRateLimitBackend,
  ) {}

  async increment(key: string, windowMs: number): Promise<RateLimitConsumeResult> {
    try {
      const base = this.restUrl.replace(/\/+$/, '');
      const res = await fetch(`${base}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.restToken}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(2500),
        body: JSON.stringify([
          ['INCR', key],
          ['PTTL', key],
        ]),
      });

      if (!res.ok) {
        throw new Error(`Upstash pipeline HTTP ${res.status}`);
      }

      const data = (await res.json()) as Array<{ result?: number }>;
      const count = Number(data?.[0]?.result ?? 1);
      let ttlMs = Number(data?.[1]?.result ?? -1);

      if (count === 1 || ttlMs < 0) {
        await fetch(`${base}/pexpire/${encodeURIComponent(key)}/${windowMs}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${this.restToken}` },
          signal: AbortSignal.timeout(2500),
        });
        ttlMs = windowMs;
      }

      return { count, ttlMs: Math.max(1, ttlMs) };
    } catch (err) {
      this.logger.warn(
        `Shared Redis rate-limit store unavailable (${err instanceof Error ? err.message : String(err)}); using in-memory fallback.`,
      );
      return this.fallback.increment(key, windowMs);
    }
  }
}

@Injectable()
export class SharedRateLimitStore {
  private readonly fallback = new InMemoryRateLimitBackend();
  private backend: RateLimitBackend;

  constructor(
    @Optional() @Inject(RATE_LIMIT_BACKEND) backend?: RateLimitBackend,
  ) {
    if (backend) {
      this.backend = backend;
      return;
    }

    const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
    const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

    if (upstashUrl && upstashToken) {
      this.backend = new UpstashRedisRateLimitBackend(
        upstashUrl,
        upstashToken,
        this.fallback,
      );
    } else {
      this.backend = this.fallback;
    }
  }

  increment(key: string, windowMs: number): Promise<RateLimitConsumeResult> {
    return this.backend.increment(key, windowMs);
  }
}
