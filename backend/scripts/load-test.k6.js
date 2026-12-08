import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

/**
 * Swasth Bharat Yojna Staging Load Test (5 Key Endpoints + Core User Flow)
 *
 * Run 10-minute ramp-up against staging:
 *   k6 run -e BASE_URL=https://carenest-08bu.onrender.com -e PEAK_VUS=100 backend/scripts/load-test.k6.js
 *
 * Optional authenticated citizen flow:
 *   k6 run -e BASE_URL=https://carenest-08bu.onrender.com -e CITIZEN_TOKEN=<jwt> backend/scripts/load-test.k6.js
 */

const PEAK_VUS = Number(__ENV.PEAK_VUS || 100);
const BASE_URL = (__ENV.BASE_URL || 'http://localhost:4000').replace(/\/+$/, '');
const CITIZEN_TOKEN = __ENV.CITIZEN_TOKEN || '';

const errorRate = new Rate('carenest_error_rate');
const healthLatency = new Trend('ep_health_ms', true);
const fragmentLatency = new Trend('ep_public_fragment_ms', true);
const schemesLatency = new Trend('ep_schemes_ms', true);
const locationsLatency = new Trend('ep_locations_ms', true);
const hospitalsLatency = new Trend('ep_hospitals_ms', true);
const coreFlowLatency = new Trend('core_user_flow_ms', true);

export const options = {
  summaryTrendStats: ['avg', 'min', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
  stages: [
    { duration: '2m', target: Math.max(10, Math.round(PEAK_VUS * 0.25)) },
    { duration: '3m', target: Math.max(20, Math.round(PEAK_VUS * 0.5)) },
    { duration: '3m', target: PEAK_VUS },
    { duration: '2m', target: 0 },
  ],
  thresholds: {
    carenest_error_rate: ['rate<0.02'],
    http_req_duration: ['p(95)<800', 'p(99)<1500'],
    ep_hospitals_ms: ['p(95)<600'],
    ep_public_fragment_ms: ['p(95)<300'],
  },
};

function record(res, metric, label) {
  const ok = check(res, {
    [`${label} status 2xx/429-free`]: (r) => r.status >= 200 && r.status < 300,
  });
  errorRate.add(!ok);
  metric.add(res.timings.duration);
}

export default function () {
  const jsonHeaders = {
    'Accept-Encoding': 'gzip, br',
    'Content-Type': 'application/json',
  };

  group('5 Key Endpoints', () => {
    const rHealth = http.get(`${BASE_URL}/api/v1/health`, { headers: jsonHeaders });
    record(rHealth, healthLatency, 'health');

    const rFrag = http.get(`${BASE_URL}/api/v1/catalog/public-fragment?lang=en`, {
      headers: { 'Accept-Encoding': 'gzip, br' },
    });
    record(rFrag, fragmentLatency, 'public-fragment');

    const rSchemes = http.get(`${BASE_URL}/api/v1/catalog/schemes`, { headers: jsonHeaders });
    record(rSchemes, schemesLatency, 'schemes');

    const rLocations = http.get(`${BASE_URL}/api/v1/hospitals/locations`, { headers: jsonHeaders });
    record(rLocations, locationsLatency, 'locations');

    const rHospitals = http.get(`${BASE_URL}/api/v1/hospitals?page=1&limit=20`, {
      headers: jsonHeaders,
    });
    record(rHospitals, hospitalsLatency, 'hospitals');
  });

  group('Core User Flow: Browse Plans -> Filter Hospitals -> Details -> Portal', () => {
    const flowStart = Date.now();

    const plansRes = http.get(`${BASE_URL}/api/v1/catalog/plans`, { headers: jsonHeaders });
    errorRate.add(plansRes.status < 200 || plansRes.status >= 300);

    const hospitalsRes = http.get(
      `${BASE_URL}/api/v1/hospitals?state=Delhi&limit=10`,
      { headers: jsonHeaders },
    );
    errorRate.add(hospitalsRes.status < 200 || hospitalsRes.status >= 300);

    let firstSlug = '';
    try {
      const parsed = hospitalsRes.json();
      if (parsed && Array.isArray(parsed.data) && parsed.data.length > 0) {
        firstSlug = parsed.data[0].id || '';
      }
    } catch {
      firstSlug = '';
    }

    if (firstSlug) {
      const detailRes = http.get(
        `${BASE_URL}/api/v1/hospitals/${encodeURIComponent(firstSlug)}`,
        { headers: jsonHeaders },
      );
      errorRate.add(detailRes.status < 200 || detailRes.status >= 300);
    }

    if (CITIZEN_TOKEN) {
      const authHeaders = {
        ...jsonHeaders,
        Authorization: `Bearer ${CITIZEN_TOKEN}`,
      };
      const profileRes = http.get(`${BASE_URL}/api/v1/citizen/profile`, {
        headers: authHeaders,
      });
      errorRate.add(profileRes.status < 200 || profileRes.status >= 300);
    }

    coreFlowLatency.add(Date.now() - flowStart);
  });

  sleep(1);
}

export function handleSummary(data) {
  const fmt = (metricName) => {
    const m = data.metrics[metricName]?.values;
    if (!m) return 'n/a';
    return `p50=${(m.med ?? 0).toFixed(1)}ms | p95=${(m['p(95)'] ?? 0).toFixed(1)}ms | p99=${(m['p(99)'] ?? 0).toFixed(1)}ms | max=${(m.max ?? 0).toFixed(1)}ms`;
  };

  const errPct = ((data.metrics.carenest_error_rate?.values?.rate ?? 0) * 100).toFixed(2);
  const summaryText = [
    '=== Swasth Bharat Yojna k6 Load Test Summary ===',
    `Target: ${BASE_URL} | Peak VUs: ${PEAK_VUS} (10m ramp)`,
    `Error Rate: ${errPct}%`,
    `Overall HTTP: ${fmt('http_req_duration')}`,
    `  1. /health:          ${fmt('ep_health_ms')}`,
    `  2. /public-fragment: ${fmt('ep_public_fragment_ms')}`,
    `  3. /catalog/schemes: ${fmt('ep_schemes_ms')}`,
    `  4. /hospitals/locs:  ${fmt('ep_locations_ms')}`,
    `  5. /hospitals:       ${fmt('ep_hospitals_ms')}`,
    `  Core User Flow:      ${fmt('core_user_flow_ms')}`,
    '====================================',
  ].join('\n');

  return {
    stdout: `${summaryText}\n`,
  };
}
