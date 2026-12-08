import http from 'k6/http';
import { check, sleep } from 'k6';

/**
 * CareNest Load Test (Layer 15a)
 * Run: k6 run -e BASE_URL=https://carenest-08bu.onrender.com backend/scripts/load-test.k6.js
 */
export const options = {
  stages: [
    { duration: '1m', target: 25 },
    { duration: '2m', target: 50 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:4000';

export default function () {
  const endpoints = [
    `${BASE_URL}/api/v1/health/live`,
    `${BASE_URL}/api/v1/hospitals?page=1&limit=20`,
    `${BASE_URL}/api/v1/hospitals/locations`,
    `${BASE_URL}/api/v1/catalog/schemes`,
    `${BASE_URL}/api/v1/catalog/plans`,
  ];

  for (const url of endpoints) {
    const res = http.get(url);
    check(res, {
      'status is 200': (r) => r.status === 200,
    });
  }

  sleep(1);
}
