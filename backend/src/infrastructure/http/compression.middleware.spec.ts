import express = require('express');
import * as http from 'http';
import * as zlib from 'zlib';
import { createCompressionMiddleware } from './compression.middleware';

function buildTestApp() {
  const app = express();
  app.use(createCompressionMiddleware());

  const largePayload = {
    success: true,
    items: Array.from({ length: 60 }, (_, index) => ({
      id: `hosp_${index + 1}`,
      name: `Swasth Bharat Yojna Verified Hospital Center ${index + 1}`,
      district: 'South Delhi',
      state: 'Delhi',
      cashlessAvailable: true,
    })),
  };

  app.get('/large-json', (_req, res) => {
    res.json(largePayload);
  });

  app.get('/small-json', (_req, res) => {
    res.json({ success: true, ok: true });
  });

  app.get('/large-text', (_req, res) => {
    res.type('text/plain').send('Swasth Bharat Yojna health scheme verification text. '.repeat(60));
  });

  app.get('/binary-pdf', (_req, res) => {
    res.setHeader('Content-Type', 'application/pdf');
    res.send(Buffer.from('%PDF-1.4\n' + '0'.repeat(4096)));
  });

  app.get('/precompressed', (_req, res) => {
    const gz = zlib.gzipSync(JSON.stringify(largePayload));
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Encoding', 'gzip');
    res.send(gz);
  });

  return { app, largePayload };
}

interface RawHttpResult {
  status: number;
  headers: http.IncomingHttpHeaders;
  body: Buffer;
}

function httpGetRaw(
  port: number,
  path: string,
  headers: Record<string, string> = {},
): Promise<RawHttpResult> {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method: 'GET',
        headers,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks),
          });
        });
      },
    );
    req.on('error', reject);
    req.end();
  });
}

describe('Compression Middleware', () => {
  let server: http.Server;
  let port: number;
  let largePayload: ReturnType<typeof buildTestApp>['largePayload'];

  beforeAll(async () => {
    const built = buildTestApp();
    largePayload = built.largePayload;
    server = built.app.listen(0);
    await new Promise<void>((resolve) => server.once('listening', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') {
      throw new Error('Failed to bind ephemeral test port');
    }
    port = address.port;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('compresses large JSON with gzip when client sends Accept-Encoding: gzip', async () => {
    const uncompressed = await httpGetRaw(port, '/large-json', {
      'Accept-Encoding': 'identity',
    });
    const compressed = await httpGetRaw(port, '/large-json', {
      'Accept-Encoding': 'gzip',
    });

    expect(compressed.status).toBe(200);
    expect(compressed.headers['content-encoding']).toBe('gzip');
    expect(String(compressed.headers['vary'])).toMatch(/Accept-Encoding/i);
    expect(compressed.body.length).toBeLessThan(uncompressed.body.length * 0.25);

    const parsed = JSON.parse(zlib.gunzipSync(compressed.body).toString('utf8'));
    expect(parsed).toEqual(largePayload);
  });

  it('compresses large JSON with brotli when client sends Accept-Encoding: br', async () => {
    const uncompressed = await httpGetRaw(port, '/large-json', {
      'Accept-Encoding': 'identity',
    });
    const compressed = await httpGetRaw(port, '/large-json', {
      'Accept-Encoding': 'br',
    });

    expect(compressed.status).toBe(200);
    expect(compressed.headers['content-encoding']).toBe('br');
    expect(String(compressed.headers['vary'])).toMatch(/Accept-Encoding/i);
    expect(compressed.body.length).toBeLessThan(uncompressed.body.length * 0.25);

    const parsed = JSON.parse(zlib.brotliDecompressSync(compressed.body).toString('utf8'));
    expect(parsed).toEqual(largePayload);
  });

  it('compresses large text/plain responses above the threshold', async () => {
    const res = await httpGetRaw(port, '/large-text', {
      'Accept-Encoding': 'gzip',
    });

    expect(res.status).toBe(200);
    expect(res.headers['content-encoding']).toBe('gzip');
    expect(zlib.gunzipSync(res.body).toString('utf8')).toContain(
      'Swasth Bharat Yojna health scheme verification text.',
    );
  });

  it('skips compression for small JSON responses below 1 KB threshold', async () => {
    const res = await httpGetRaw(port, '/small-json', {
      'Accept-Encoding': 'gzip, br',
    });

    expect(res.status).toBe(200);
    expect(res.headers['content-encoding']).toBeUndefined();
    expect(JSON.parse(res.body.toString('utf8'))).toEqual({ success: true, ok: true });
  });

  it('respects Accept-Encoding: identity and x-no-compression', async () => {
    const identityRes = await httpGetRaw(port, '/large-json', {
      'Accept-Encoding': 'identity',
    });
    expect(identityRes.headers['content-encoding']).toBeUndefined();

    const optOutRes = await httpGetRaw(port, '/large-json', {
      'Accept-Encoding': 'gzip',
      'x-no-compression': '1',
    });
    expect(optOutRes.headers['content-encoding']).toBeUndefined();
  });

  it('avoids double-compressing PDFs and pre-encoded gzip payloads', async () => {
    const pdfRes = await httpGetRaw(port, '/binary-pdf', {
      'Accept-Encoding': 'gzip, br',
    });

    expect(pdfRes.status).toBe(200);
    expect(pdfRes.headers['content-encoding']).toBeUndefined();
    expect(pdfRes.body.toString('utf8', 0, 8)).toBe('%PDF-1.4');

    const preRes = await httpGetRaw(port, '/precompressed', {
      'Accept-Encoding': 'gzip, br',
    });

    expect(preRes.status).toBe(200);
    expect(preRes.headers['content-encoding']).toBe('gzip');
    // Single gunzip must yield valid JSON (would throw if double-gzipped)
    const parsed = JSON.parse(zlib.gunzipSync(preRes.body).toString('utf8'));
    expect(parsed).toEqual(largePayload);
  });

  it('negotiates compression automatically with real Fetch client and parses JSON', async () => {
    const response = await fetch(`http://127.0.0.1:${port}/large-json`);
    expect(response.status).toBe(200);
    expect(['gzip', 'br', 'deflate']).toContain(response.headers.get('content-encoding'));

    const parsed = await response.json();
    expect(parsed).toEqual(largePayload);
  });
});
