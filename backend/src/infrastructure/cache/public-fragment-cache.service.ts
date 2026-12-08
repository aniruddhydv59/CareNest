import { Injectable, OnModuleDestroy } from '@nestjs/common';
import * as crypto from 'crypto';

export type SupportedLocale = 'en' | 'hi';

export interface FragmentKeyParams {
  resource: string;
  locale?: string;
  variant?: string;
}

export interface CachedFragmentEntry<T = unknown> {
  key: string;
  value: T;
  eTag: string;
  renderedAt: number;
  expiresAt: number;
  ttlMs: number;
  renderer: () => Promise<T>;
}

export interface FragmentLookupResult<T> {
  key: string;
  value: T;
  eTag: string;
  cacheStatus: 'HIT' | 'MISS';
  renderedAt: number;
}

export interface FragmentCacheMetrics {
  entries: number;
  hits: number;
  misses: number;
  renders: number;
  scheduledRegenerations: number;
  invalidations: number;
}

const DEFAULT_TTL_MS = 5 * 60 * 1000;

export function normalizeFragmentLocale(rawLocale?: string): SupportedLocale {
  if (!rawLocale) {
    return 'en';
  }
  const normalized = rawLocale.trim().toLowerCase();
  if (normalized === 'hi' || normalized.startsWith('hi-') || normalized.startsWith('hi,')) {
    return 'hi';
  }
  return 'en';
}

export function computeFragmentETag(value: unknown): string {
  const serialized = typeof value === 'string' ? value : JSON.stringify(value);
  const digest = crypto.createHash('sha256').update(serialized).digest('base64url').slice(0, 16);
  return `W/"${digest}"`;
}

/**
 * Caches pre-rendered public pages/fragments across users with locale-aware keys,
 * stampede coalescing, content-change invalidation, and scheduled background regeneration.
 */
@Injectable()
export class PublicFragmentCacheService implements OnModuleDestroy {
  private readonly store = new Map<string, CachedFragmentEntry<unknown>>();
  private readonly inFlight = new Map<string, Promise<CachedFragmentEntry<unknown>>>();
  private scheduleTimer: ReturnType<typeof setInterval> | null = null;

  private hits = 0;
  private misses = 0;
  private renders = 0;
  private scheduledRegenerations = 0;
  private invalidations = 0;

  buildKey(params: FragmentKeyParams): string {
    const locale = normalizeFragmentLocale(params.locale);
    const variant = params.variant?.trim() || 'default';
    return `${params.resource}:locale=${locale}:variant=${variant}`;
  }

  async getOrRender<T>(
    key: string,
    renderer: () => Promise<T>,
    options: { ttlMs?: number; forceRefresh?: boolean } = {},
  ): Promise<FragmentLookupResult<T>> {
    const ttlMs = options.ttlMs ?? DEFAULT_TTL_MS;
    const now = Date.now();
    const existing = this.store.get(key) as CachedFragmentEntry<T> | undefined;

    if (!options.forceRefresh && existing && now < existing.expiresAt) {
      this.hits += 1;
      return {
        key,
        value: existing.value,
        eTag: existing.eTag,
        cacheStatus: 'HIT',
        renderedAt: existing.renderedAt,
      };
    }

    this.misses += 1;
    const entry = await this.renderAndStore(key, renderer, ttlMs);
    return {
      key,
      value: entry.value as T,
      eTag: entry.eTag,
      cacheStatus: 'MISS',
      renderedAt: entry.renderedAt,
    };
  }

  private async renderAndStore<T>(
    key: string,
    renderer: () => Promise<T>,
    ttlMs: number,
  ): Promise<CachedFragmentEntry<T>> {
    const pending = this.inFlight.get(key);
    if (pending) {
      return pending as Promise<CachedFragmentEntry<T>>;
    }

    const renderPromise = (async () => {
      this.renders += 1;
      const value = await renderer();
      const renderedAt = Date.now();
      const entry: CachedFragmentEntry<T> = {
        key,
        value,
        eTag: computeFragmentETag(value),
        renderedAt,
        expiresAt: renderedAt + ttlMs,
        ttlMs,
        renderer,
      };
      this.store.set(key, entry);
      return entry;
    })().finally(() => {
      this.inFlight.delete(key);
    });

    this.inFlight.set(key, renderPromise);
    return renderPromise;
  }

  /**
   * Invalidates a specific cached fragment or all fragments matching a prefix on content change.
   */
  invalidate(keyOrPrefix: string): number {
    let removed = 0;
    for (const key of Array.from(this.store.keys())) {
      if (key === keyOrPrefix || key.startsWith(`${keyOrPrefix}:`)) {
        this.store.delete(key);
        removed += 1;
      }
    }
    this.invalidations += removed;
    return removed;
  }

  /**
   * Regenerates cached entries that are due (or approaching expiry) on a schedule
   * so active fragments stay warm without blocking user requests.
   */
  async regenerateDueEntries(now = Date.now()): Promise<number> {
    let refreshed = 0;
    const entries = Array.from(this.store.values());
    for (const entry of entries) {
      // Refresh if expired or within the last 20% of its TTL window
      const refreshThreshold = entry.expiresAt - entry.ttlMs * 0.2;
      if (now >= refreshThreshold) {
        await this.renderAndStore(entry.key, entry.renderer, entry.ttlMs);
        this.scheduledRegenerations += 1;
        refreshed += 1;
      }
    }
    return refreshed;
  }

  startScheduledRegeneration(intervalMs = 60_000): void {
    if (this.scheduleTimer) {
      return;
    }
    this.scheduleTimer = setInterval(() => {
      void this.regenerateDueEntries().catch(() => {
        // Background refresh failures should not crash the process; stale cache stays fallback-safe
      });
    }, intervalMs);
    if (typeof this.scheduleTimer.unref === 'function') {
      this.scheduleTimer.unref();
    }
  }

  stopScheduledRegeneration(): void {
    if (this.scheduleTimer) {
      clearInterval(this.scheduleTimer);
      this.scheduleTimer = null;
    }
  }

  getMetrics(): FragmentCacheMetrics {
    return {
      entries: this.store.size,
      hits: this.hits,
      misses: this.misses,
      renders: this.renders,
      scheduledRegenerations: this.scheduledRegenerations,
      invalidations: this.invalidations,
    };
  }

  onModuleDestroy(): void {
    this.stopScheduledRegeneration();
  }
}
