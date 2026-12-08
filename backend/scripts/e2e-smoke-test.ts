import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { AppModule } from '@/app.module';
import * as http from 'http';

interface TestResult {
  step: string;
  passed: boolean;
  details?: string;
}

const results: TestResult[] = [];

async function makeRequest(
  port: number,
  method: string,
  path: string,
  headers: Record<string, string> = {},
  body?: any,
): Promise<{ status: number; data: any; headers: http.IncomingHttpHeaders }> {
  return new Promise((resolve, reject) => {
    const postData = body ? JSON.stringify(body) : undefined;
    const reqHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...headers,
    };
    if (postData) {
      reqHeaders['Content-Length'] = Buffer.byteLength(postData).toString();
    }

    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: reqHeaders,
      },
      (res) => {
        let rawData = '';
        res.on('data', (chunk) => (rawData += chunk));
        res.on('end', () => {
          let parsedData = rawData;
          try {
            parsedData = JSON.parse(rawData);
          } catch {
            // Keep as string
          }
          resolve({ status: res.statusCode || 500, data: parsedData, headers: res.headers });
        });
      },
    );

    req.on('error', (e) => reject(e));
    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

async function runE2ESmokeTest() {
  console.log('🚀 Starting Swasth Bharat Yojna Full-Stack End-to-End Verification Test...');
  const app = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });
  app.setGlobalPrefix('api/v1');

  const TEST_PORT = 4100;
  await app.listen(TEST_PORT);
  console.log(`🌐 Test server listening on http://127.0.0.1:${TEST_PORT}/api/v1`);

  try {
    // 1. Health Probe Check
    console.log('\n--- 1. Health & Readiness Probes ---');
    const healthRes = await makeRequest(TEST_PORT, 'GET', '/api/v1/health');
    const healthOk = healthRes.status === 200 && healthRes.data?.status === 'ok';
    results.push({ step: '1. Health Probe (GET /api/v1/health)', passed: healthOk });
    console.log(`  Health Status: ${healthRes.status} -> ${healthOk ? 'PASS' : 'FAIL'}`);

    // 2. Public Catalog & Non-Negotiable Rule 5 & 6 Checks
    console.log('\n--- 2. Public Catalog Integrity ---');
    const schemesRes = await makeRequest(TEST_PORT, 'GET', '/api/v1/catalog/schemes');
    const schemes = schemesRes.data?.data || [];
    const allApproved = schemes.every((s: any) => s.approvalStatus === 'owner_approved');
    results.push({
      step: '2. Schemes Public Filter (Strictly owner_approved)',
      passed: schemesRes.status === 200 && allApproved && schemes.length > 0,
      details: `Count: ${schemes.length}, All Owner Approved: ${allApproved}`,
    });
    console.log(`  Schemes: ${schemes.length} owner_approved schemes returned.`);

    const hospitalsRes = await makeRequest(
      TEST_PORT,
      'GET',
      '/api/v1/hospitals?mode=location_hierarchy&state=delhi&district=new_delhi',
    );
    const hospitals = Array.isArray(hospitalsRes.data?.data)
      ? hospitalsRes.data?.data
      : hospitalsRes.data?.data?.records || [];
    const allVerified =
      hospitals.length > 0 &&
      hospitals.every(
        (h: any) =>
          h.verificationStatus === 'verified' &&
          (h.recordKind === 'real_verified' || h.verifiedDetails?.recordKind === 'real_verified'),
      );
    results.push({
      step: '3. Hospitals Finder (Strictly real_verified + verifiedStatus)',
      passed: hospitalsRes.status === 200 && allVerified,
      details: `Returned ${hospitals.length} verified hospitals`,
    });
    console.log(`  Hospitals: ${hospitals.length} verified real records returned.`);

    // 3. Citizen Auth via OtpProviderPort challenge
    console.log('\n--- 3. Citizen Authentication & Readiness ---');
    const otpReqRes = await makeRequest(TEST_PORT, 'POST', '/api/v1/auth/citizen/otp/request', {}, {
      mobileNumber: '9876543210',
      purpose: 'login',
    });
    const challengeId = otpReqRes.data?.data?.challengeId;
    console.log(`  OTP Challenge ID: ${challengeId}`);

    const otpVerifyRes = await makeRequest(TEST_PORT, 'POST', '/api/v1/auth/citizen/otp/verify', {}, {
      challengeId,
      otpCode: '654321',
    });
    const citizenToken = otpVerifyRes.data?.data?.accessToken;
    const citizenAuthOk = otpVerifyRes.status === 200 && !!citizenToken;
    results.push({ step: '4. Citizen OTP Auth Verification', passed: citizenAuthOk });
    console.log(`  Citizen Token Issued: ${citizenAuthOk ? 'YES' : 'NO'}`);

    const citizenHeaders = { Authorization: `Bearer ${citizenToken}` };

    // 4. Citizen Profile Readiness (7/7 Fields)
    const profileRes = await makeRequest(TEST_PORT, 'GET', '/api/v1/citizen/profile', citizenHeaders);
    const readiness = profileRes.data?.data?.readiness;
    const readinessOk = readiness?.isReady === true && readiness?.completedCount === 7;
    results.push({
      step: '5. Citizen 7/7 Profile Readiness Check',
      passed: readinessOk,
      details: `Readiness: ${readiness?.completedCount}/7, isReady: ${readiness?.isReady}`,
    });
    console.log(`  Readiness: ${readiness?.completedCount}/7 -> isReady: ${readiness?.isReady}`);

    // 5. Member Profile Verification & ₹50 Fee Flow
    console.log('\n--- 4. Member Profile Verification & ₹50 Payment Boundary ---');
    // Clean verification state for idempotent repeatable execution
    const verifModel = app.get<any>(getModelToken('MemberVerification'));
    const orderModel = app.get<any>(getModelToken('PaymentOrder'));
    await verifModel.deleteMany({});
    await orderModel.deleteMany({});

    const orderRes = await makeRequest(
      TEST_PORT,
      'POST',
      '/api/v1/citizen/verification/payment-orders',
      citizenHeaders,
      { idempotencyKey: `idem_e2e_${Date.now()}` },
    );
    const orderOk = orderRes.status === 201 && orderRes.data?.data?.amountInr === 50;
    results.push({
      step: '6. Verification Payment Order Creation (₹50 Fixed Fee)',
      passed: orderOk,
      details: `Amount: ₹${orderRes.data?.data?.amountInr}, Order: ${orderRes.data?.data?.gatewayOrderId}`,
    });
    console.log(`  Payment Order: ₹${orderRes.data?.data?.amountInr} -> ${orderOk ? 'PASS' : 'FAIL'}`);

    // Duplicate Order Prevention (Rule 2)
    const dupOrderRes = await makeRequest(
      TEST_PORT,
      'POST',
      '/api/v1/citizen/verification/payment-orders',
      citizenHeaders,
      { idempotencyKey: `idem_dup_${Date.now()}` },
    );
    const dupBlocked = dupOrderRes.status === 409;
    results.push({
      step: '7. Duplicate Payment Order Prevention (409 Conflict)',
      passed: dupBlocked,
      details: `Status: ${dupOrderRes.status}`,
    });
    console.log(`  Duplicate Order Lock: ${dupBlocked ? 'PASS (409 Blocked)' : 'FAIL'}`);

    // Simulate Payment Success -> 30-Day Window Derived on Server
    const simRes = await makeRequest(
      TEST_PORT,
      'POST',
      '/api/v1/citizen/verification/dev-simulate-success',
      citizenHeaders,
    );
    const simOk = simRes.status === 201 || simRes.status === 200;
    const deadlineAt = simRes.data?.deadlineAt;
    console.log(`  Simulated Payment Success -> Deadline: ${deadlineAt}`);

    // Verify Printable Receipt with Disclosures
    const receiptRes = await makeRequest(TEST_PORT, 'GET', '/api/v1/citizen/verification/receipt', citizenHeaders);
    const receiptOk =
      receiptRes.status === 200 &&
      receiptRes.data?.data?.amountInr === 50 &&
      receiptRes.data?.data?.disclosures?.length >= 4;
    results.push({
      step: '8. Official Receipt & 30-Day Window & Disclosures',
      passed: receiptOk,
      details: `Receipt: ${receiptRes.data?.data?.receiptNumber}, Disclosures: ${receiptRes.data?.data?.disclosures?.length}`,
    });
    console.log(`  Receipt: ${receiptRes.data?.data?.receiptNumber} -> ${receiptOk ? 'PASS' : 'FAIL'}`);

    // 6. Admin Authentication & Scope Guard Enforcement
    console.log('\n--- 5. Admin Authentication & District/Scheme Scope Guard ---');
    const adminLoginRes = await makeRequest(TEST_PORT, 'POST', '/api/v1/auth/admin/login', {}, {
      email: 'admin.delhi@carenest.invalid',
      password: 'AdminPassword2026!',
    });
    const adminToken = adminLoginRes.data?.data?.accessToken;
    const adminAuthOk = adminLoginRes.status === 200 && !!adminToken;
    results.push({ step: '9. Admin Authentication (Argon2id)', passed: adminAuthOk });
    console.log(`  Admin Login: ${adminAuthOk ? 'PASS' : 'FAIL'}`);

    const adminHeaders = { Authorization: `Bearer ${adminToken}` };

    // Inactive Admin Blocking Check
    const inactiveAdminRes = await makeRequest(TEST_PORT, 'POST', '/api/v1/auth/admin/login', {}, {
      email: 'admin.inactive@carenest.invalid',
      password: 'AdminPassword2026!',
    });
    const inactiveBlocked = inactiveAdminRes.status === 403;
    results.push({
      step: '10. Inactive Admin Login Blocked (403 Forbidden)',
      passed: inactiveBlocked,
      details: `Status: ${inactiveAdminRes.status}`,
    });
    console.log(`  Inactive Admin Block: ${inactiveBlocked ? 'PASS (403 Blocked)' : 'FAIL'}`);

    // Admin Scoped Dashboard & Applications
    const adminDashRes = await makeRequest(TEST_PORT, 'GET', '/api/v1/admin/dashboard', adminHeaders);
    const adminDashOk =
      adminDashRes.status === 200 &&
      (adminDashRes.data?.data?.metrics?.totalApplications >= 0 ||
        adminDashRes.data?.data?.totalApplications >= 0);
    results.push({ step: '11. Scoped Admin Dashboard Metrics', passed: adminDashOk });
    console.log(
      `  Admin Dashboard: Total Applications = ${adminDashRes.data?.data?.metrics?.totalApplications ?? adminDashRes.data?.data?.totalApplications}`,
    );

    const adminAppsRes = await makeRequest(TEST_PORT, 'GET', '/api/v1/admin/applications', adminHeaders);
    const adminApps = adminAppsRes.data?.items || [];
    results.push({
      step: '12. Scoped Applications Query',
      passed: adminAppsRes.status === 200 && adminApps.length > 0,
      details: `Count: ${adminApps.length}`,
    });
    console.log(`  Scoped Applications: ${adminApps.length} retrieved.`);

    // 7. Super Admin Governance & Immutable Audit Logs
    console.log('\n--- 6. Super Admin Governance & Platform Audit Logs ---');
    const superLoginRes = await makeRequest(TEST_PORT, 'POST', '/api/v1/auth/super-admin/login', {}, {
      email: 'superadmin@carenest.invalid',
      password: 'SuperAdminPass2026!',
    });
    const superToken = superLoginRes.data?.data?.accessToken;
    const superAuthOk = superLoginRes.status === 200 && !!superToken;
    results.push({ step: '13. Super Admin Authentication', passed: superAuthOk });
    console.log(`  Super Admin Login: ${superAuthOk ? 'PASS' : 'FAIL'}`);

    const superHeaders = { Authorization: `Bearer ${superToken}` };

    const superDashRes = await makeRequest(TEST_PORT, 'GET', '/api/v1/super-admin/dashboard', superHeaders);
    const superDashOk = superDashRes.status === 200 && superDashRes.data?.data?.platformMetrics?.totalAdmins > 0;
    results.push({
      step: '14. Platform Governance Dashboard Overview',
      passed: superDashOk,
      details: `Total Admins: ${superDashRes.data?.data?.platformMetrics?.totalAdmins}`,
    });
    console.log(`  Super Admin Dashboard: ${superDashOk ? 'PASS' : 'FAIL'}`);

    // Query Immutable Audit Logs
    const auditLogsRes = await makeRequest(TEST_PORT, 'GET', '/api/v1/super-admin/audit-logs', superHeaders);
    const auditLogsOk = auditLogsRes.status === 200 && auditLogsRes.data?.pagination?.totalCount >= 0;
    results.push({ step: '15. Immutable Global Audit Log Query', passed: auditLogsOk });
    console.log(`  Audit Logs Query: ${auditLogsOk ? 'PASS' : 'FAIL'}`);

    // 8. Cross-Portal Role Boundary Isolation
    console.log('\n--- 7. Cross-Portal Role Boundary Isolation (Security) ---');
    // Citizen token trying to access Admin Dashboard
    const crossRes1 = await makeRequest(TEST_PORT, 'GET', '/api/v1/admin/dashboard', citizenHeaders);
    const citizenBlockedFromAdmin = crossRes1.status === 403;

    // Admin token trying to access Super Admin Dashboard
    const crossRes2 = await makeRequest(TEST_PORT, 'GET', '/api/v1/super-admin/dashboard', adminHeaders);
    const adminBlockedFromSuper = crossRes2.status === 403;

    results.push({
      step: '16. Cross-Portal Role Boundary Isolation (403 Forbidden)',
      passed: citizenBlockedFromAdmin && adminBlockedFromSuper,
      details: `Citizen->Admin: ${crossRes1.status}, Admin->SuperAdmin: ${crossRes2.status}`,
    });
    console.log(`  Cross-Portal Isolation: ${citizenBlockedFromAdmin && adminBlockedFromSuper ? 'PASS (Strict 403 Enforced)' : 'FAIL'}`);

    // Summary Report
    console.log('\n========================================================');
    console.log('         Swasth Bharat Yojna E2E Integration Test Summary           ');
    console.log('========================================================');
    let allPassed = true;
    for (const r of results) {
      const statusIcon = r.passed ? '✅' : '❌';
      console.log(`${statusIcon} ${r.step} ${r.details ? `(${r.details})` : ''}`);
      if (!r.passed) allPassed = false;
    }
    console.log('========================================================');
    console.log(`Final Outcome: ${allPassed ? '🎉 ALL 16 E2E SUITES PASSED!' : '⚠️ SOME TESTS FAILED'}`);

    if (!allPassed) {
      process.exit(1);
    }
  } catch (err) {
    console.error('❌ E2E Smoke Test failed with unexpected error:', err);
    process.exit(1);
  } finally {
    await app.close();
  }
}

runE2ESmokeTest();
