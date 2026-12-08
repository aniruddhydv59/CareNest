import { PublicFragmentCacheService } from './public-fragment-cache.service';

describe('PublicFragmentCacheService', () => {
  it('serves cached fragments directly, coalesces concurrent misses, and cuts render load', async () => {
    const cache = new PublicFragmentCacheService();
    let renderCalls = 0;

    const renderer = async () => {
      renderCalls += 1;
      await new Promise((r) => setTimeout(r, 20));
      return '<section data-carenest-hole="citizen-session">Public Catalog</section>';
    };

    const key = cache.buildKey({ resource: 'catalog:public-fragment', locale: 'en' });

    // 10 concurrent requests on cold cache -> coalesced into 1 render
    const coldResults = await Promise.all(
      Array.from({ length: 10 }, () => cache.getOrRender(key, renderer)),
    );
    expect(renderCalls).toBe(1);
    expect(coldResults[0].value).toContain('data-carenest-hole="citizen-session"');

    // Subsequent 20 requests -> 0 renders, all HITs with matching ETag
    const warmStart = performance.now();
    const warmResults = await Promise.all(
      Array.from({ length: 20 }, () => cache.getOrRender(key, renderer)),
    );
    const warmElapsedMs = performance.now() - warmStart;

    expect(renderCalls).toBe(1);
    expect(warmResults.every((r) => r.cacheStatus === 'HIT')).toBe(true);
    expect(warmResults[0].eTag).toBe(coldResults[0].eTag);
    expect(warmElapsedMs).toBeLessThan(10);
    expect(cache.getMetrics().renders).toBe(1);
  });

  it('isolates cache keys by locale (en vs hi)', async () => {
    const cache = new PublicFragmentCacheService();

    const enKey = cache.buildKey({ resource: 'catalog:public-fragment', locale: 'en-IN' });
    const hiKey = cache.buildKey({ resource: 'catalog:public-fragment', locale: 'hi-IN' });

    expect(enKey).not.toBe(hiKey);

    const enRes = await cache.getOrRender(enKey, async () => '<h1>Health Schemes</h1>');
    const hiRes = await cache.getOrRender(hiKey, async () => '<h1>स्वास्थ्य योजनाएँ</h1>');

    expect(enRes.value).toBe('<h1>Health Schemes</h1>');
    expect(hiRes.value).toBe('<h1>स्वास्थ्य योजनाएँ</h1>');

    const enHit = await cache.getOrRender(enKey, async () => 'should-not-render');
    expect(enHit.cacheStatus).toBe('HIT');
    expect(enHit.value).toBe('<h1>Health Schemes</h1>');
  });

  it('regenerates fragments on schedule and invalidates cleanly on content change', async () => {
    const cache = new PublicFragmentCacheService();
    let version = 1;
    const key = cache.buildKey({ resource: 'catalog:public-fragment', locale: 'en' });

    const first = await cache.getOrRender(key, async () => `v${version}`, { ttlMs: 1_000 });
    expect(first.value).toBe('v1');

    // Scheduled regeneration refreshes entries near expiry
    version = 2;
    const refreshedCount = await cache.regenerateDueEntries(first.renderedAt + 850);
    expect(refreshedCount).toBe(1);

    const afterSchedule = await cache.getOrRender(key, async () => `v999`, { ttlMs: 1_000 });
    expect(afterSchedule.cacheStatus).toBe('HIT');
    expect(afterSchedule.value).toBe('v2');

    // Content change invalidation forces fresh render
    version = 3;
    const invalidated = cache.invalidate('catalog:public-fragment');
    expect(invalidated).toBe(1);

    const afterInvalidate = await cache.getOrRender(key, async () => `v${version}`);
    expect(afterInvalidate.cacheStatus).toBe('MISS');
    expect(afterInvalidate.value).toBe('v3');
  });
});
