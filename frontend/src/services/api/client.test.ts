import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// ---- Minimal browser-like environment (runs in plain Node) ----
function makeStorage(): Storage {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => (map.has(k) ? (map.get(k) as string) : null),
    setItem: (k: string, v: string) => void map.set(k, String(v)),
    removeItem: (k: string) => void map.delete(k),
    clear: () => map.clear(),
    key: (i: number) => Array.from(map.keys())[i] ?? null,
    get length() {
      return map.size;
    },
  } as Storage;
}

const localStorageShim = makeStorage();
(globalThis as { localStorage?: Storage }).localStorage = localStorageShim;
(globalThis as { window?: unknown }).window = {
  localStorage: localStorageShim,
  location: { hostname: 'localhost' },
};

// Static import is safe: client.ts only reads window/localStorage inside functions.
import { apiFetch, TOKEN_KEYS, getStoredAccessToken, getStoredRefreshToken, getStoredUser } from './client';

const ACCESS = 'carenest_access_token';
const REFRESH = 'carenest_refresh_token';
const USER = 'carenest_user_data';

function jsonResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k: string) => (k.toLowerCase() === 'content-type' ? 'application/json' : null) },
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function seedSession(): void {
  localStorageShim.clear();
  localStorageShim.setItem(ACCESS, 'expired-access');
  localStorageShim.setItem(REFRESH, 'refresh-token-1');
  localStorageShim.setItem(USER, JSON.stringify({ id: 'u1', role: 'citizen' }));
}

beforeEach(() => {
  seedSession();
});

// Rotation + reuse-detection model of the real backend (auth.service.refreshSession).
function installRotatingBackend(opts: { refreshStatus?: number; networkError?: boolean } = {}) {
  const state = { refreshCalls: 0, sessions: new Map<string, boolean>([['refresh-token-1', false]]), counter: 1 };

  const fetchMock = async (url: string | URL, options: RequestInit = {}): Promise<Response> => {
    const u = String(url);

    if (u.includes('/auth/refresh')) {
      state.refreshCalls++;

      if (opts.networkError) throw new Error('network down');
      if (opts.refreshStatus && opts.refreshStatus !== 200) return jsonResponse(opts.refreshStatus, { error: 'x' });

      const token = (JSON.parse(String(options.body ?? '{}')) as { refreshToken?: string }).refreshToken ?? '';
      const revoked = state.sessions.get(token);

      if (revoked === undefined) return jsonResponse(401, { error: 'invalid' });
      if (revoked === true) {
        // REUSE DETECTION: revoke everything
        for (const k of state.sessions.keys()) state.sessions.set(k, true);
        return jsonResponse(401, { error: 'reuse' });
      }

      // small async gap so concurrent callers can interleave
      await new Promise((r) => setTimeout(r, 2));

      state.sessions.set(token, true); // rotate: revoke old
      state.counter++;
      const newToken = `refresh-token-${state.counter}`;
      state.sessions.set(newToken, false);
      return jsonResponse(200, { success: true, data: { accessToken: 'fresh-access', refreshToken: newToken } });
    }

    // protected endpoints: 401 unless fresh access token
    const headers = options.headers as Headers | Record<string, string> | undefined;
    const auth =
      headers instanceof Headers ? headers.get('Authorization') : (headers?.['Authorization'] ?? '');
    const token = String(auth).replace('Bearer ', '');
    if (token !== 'fresh-access') return jsonResponse(401, { error: 'unauthorized' });
    return jsonResponse(200, { success: true, data: { ok: true } });
  };

  (globalThis as { fetch: typeof fetch }).fetch = fetchMock as unknown as typeof fetch;
  return state;
}

test('concurrent 401s coalesce into ONE /auth/refresh and never clear the session', async () => {
  const backend = installRotatingBackend();

  const results = await Promise.all(
    ['/citizen/profile', '/citizen/family', '/citizen/documents', '/citizen/verification'].map((e) =>
      apiFetch(e),
    ),
  );

  // exactly one refresh despite 4 concurrent 401s (no self-inflicted reuse detection)
  assert.equal(backend.refreshCalls, 1, `expected 1 refresh call, got ${backend.refreshCalls}`);
  // no request was rejected by reuse detection / revocation
  assert.ok(results.every((r) => r.success), `all should succeed, got ${JSON.stringify(results.map((r) => r.success))}`);
  // session preserved: nothing cleared, rotated tokens stored
  assert.equal(getStoredAccessToken(), 'fresh-access');
  assert.ok(getStoredRefreshToken() && getStoredRefreshToken() !== 'refresh-token-1');
  assert.deepEqual(getStoredUser(), { id: 'u1', role: 'citizen' });
});

test('repeated rounds of concurrent 401s keep refreshing with the rotated token (no reuse replay)', async () => {
  const backend = installRotatingBackend();

  // round 1: force access token to look expired again
  const round1 = await Promise.all([apiFetch('/citizen/profile'), apiFetch('/citizen/family')]);
  assert.ok(round1.every((r) => r.success));
  assert.equal(backend.refreshCalls, 1);

  // simulate access token expiring again, second burst
  localStorageShim.setItem(ACCESS, 'expired-access-again');
  const round2 = await Promise.all([apiFetch('/citizen/profile'), apiFetch('/citizen/documents')]);
  assert.ok(round2.every((r) => r.success), `round2: ${JSON.stringify(round2)}`);
  assert.equal(backend.refreshCalls, 2);

  // user + session never wiped
  assert.ok(getStoredAccessToken());
  assert.ok(getStoredUser());
});

test('transient refresh failure (network error) does NOT clear stored session', async () => {
  installRotatingBackend({ networkError: true });

  const res = await apiFetch('/citizen/profile');
  assert.equal(res.success, false); // request still fails...
  // ...but credentials are preserved for a later retry
  assert.equal(localStorageShim.getItem(ACCESS), 'expired-access');
  assert.equal(localStorageShim.getItem(REFRESH), 'refresh-token-1');
  assert.equal(localStorageShim.getItem(USER), JSON.stringify({ id: 'u1', role: 'citizen' }));
});

test('transient refresh failure (5xx) does NOT clear stored session', async () => {
  installRotatingBackend({ refreshStatus: 500 });

  const res = await apiFetch('/citizen/profile');
  assert.equal(res.success, false);
  assert.equal(localStorageShim.getItem(ACCESS), 'expired-access');
  assert.equal(localStorageShim.getItem(REFRESH), 'refresh-token-1');
  assert.equal(localStorageShim.getItem(USER), JSON.stringify({ id: 'u1', role: 'citizen' }));
});

test('definitive 401 from /auth/refresh DOES clear stored session', async () => {
  // backend rejects refresh token
  (globalThis as { fetch: typeof fetch }).fetch = (async (url: string | URL) => {
    const u = String(url);
    if (u.includes('/auth/refresh')) return jsonResponse(401, { error: 'expired' });
    return jsonResponse(401, { error: 'unauthorized' });
  }) as unknown as typeof fetch;

  const res = await apiFetch('/citizen/profile');
  assert.equal(res.success, false);
  assert.equal(localStorageShim.getItem(ACCESS), null);
  assert.equal(localStorageShim.getItem(REFRESH), null);
  assert.equal(localStorageShim.getItem(USER), null);
});

test('valid access token does not trigger any refresh', async () => {
  const backend = installRotatingBackend();
  localStorageShim.setItem(ACCESS, 'fresh-access');

  const res = await apiFetch('/citizen/profile');
  assert.equal(res.success, true);
  assert.equal(backend.refreshCalls, 0);
  assert.equal(localStorageShim.getItem(REFRESH), 'refresh-token-1');
});

test('TOKEN_KEYS are unchanged', () => {
  assert.equal(TOKEN_KEYS.ACCESS, ACCESS);
  assert.equal(TOKEN_KEYS.REFRESH, REFRESH);
  assert.equal(TOKEN_KEYS.USER, USER);
});

test('apiFetch sends credentials: include for HttpOnly cookies', async () => {
  let seenCredentials: RequestCredentials | undefined;
  (globalThis as { fetch: typeof fetch }).fetch = (async (_url: string | URL, options: RequestInit = {}) => {
    seenCredentials = options.credentials;
    return jsonResponse(200, { success: true, data: { ok: true } });
  }) as unknown as typeof fetch;

  localStorageShim.setItem(ACCESS, 'fresh-access');
  const res = await apiFetch('/citizen/profile');
  assert.equal(res.success, true);
  assert.equal(seenCredentials, 'include');
});
