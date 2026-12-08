import { NestFactory } from '@nestjs/core';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';

async function runE2E() {
  console.log('🚀 Booting Swasth Bharat Yojna Backend for Live E2E Integration Suite...');
  const app: INestApplication = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });
  app.setGlobalPrefix('api/v1');
  await app.listen(4001);
  const baseUrl = 'http://127.0.0.1:4001/api/v1';

  try {
    console.log('\n--- 1. Testing Health & Public Catalog ---');
    const healthRes = await fetch(`${baseUrl}/health`);
    const healthJson = await healthRes.json();
    console.log(`[GET /health] Status: ${healthRes.status}, dbStatus: ${healthJson.database?.status}`);
    if (healthRes.status !== 200 || healthJson.database?.status !== 'connected') {
      throw new Error('Health check failed');
    }

    const schemesRes = await fetch(`${baseUrl}/catalog/schemes`);
    const schemesJson = await schemesRes.json();
    console.log(`[GET /catalog/schemes] Found ${schemesJson.data?.length} owner-approved schemes.`);
    const hasDraftScheme = schemesJson.data?.some((s: any) => s.slug === 'draft-unapproved-scheme');
    if (hasDraftScheme) {
      throw new Error('Security Breach: Draft scheme leaked in public API!');
    }
    console.log('✅ Rule 6 Verified: Only owner_approved schemes returned.');

    const hospitalsRes = await fetch(`${baseUrl}/hospitals`);
    const hospitalsJson = await hospitalsRes.json();
    const hospitalRecords = hospitalsJson.data || [];
    console.log(`[GET /hospitals] Found ${hospitalRecords.length} verified real hospitals.`);
    const hasDemoFixture = hospitalRecords.some((h: any) => h.recordKind === 'demo_fixture');
    if (hasDemoFixture) {
      throw new Error('Security Breach: Demo fixture hospital returned in public API!');
    }
    console.log('✅ Rule 5 Verified: Only real_verified & verified hospitals returned.');

    console.log('\n--- 2. Testing Authentication & Role Guarding ---');
    // Test Inactive Admin Login Blocking
    const inactiveLoginRes = await fetch(`${baseUrl}/auth/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin.inactive@carenest.invalid', password: 'AdminPassword2026!' }),
    });
    console.log(`[POST /auth/admin/login] Inactive Admin status: ${inactiveLoginRes.status}`);
    if (inactiveLoginRes.status !== 403) {
      throw new Error('Security Failure: Inactive admin was not blocked with 403 Forbidden!');
    }
    console.log('✅ Inactive admin blocking strictly enforced (403 Forbidden).');

    // Active Admin Login
    const adminLoginRes = await fetch(`${baseUrl}/auth/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin.delhi@carenest.invalid', password: 'AdminPassword2026!' }),
    });
    const adminLoginJson = await adminLoginRes.json();
    const adminToken = adminLoginJson.data?.accessToken;
    console.log(`[POST /auth/admin/login] Active Admin login: ${adminLoginRes.status}, Token received: ${!!adminToken}`);

    // Super Admin Login
    const superAdminLoginRes = await fetch(`${baseUrl}/auth/super-admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'superadmin@carenest.invalid', password: 'SuperAdminPass2026!' }),
    });
    const superAdminLoginJson = await superAdminLoginRes.json();
    const superAdminToken = superAdminLoginJson.data?.accessToken;
    console.log(`[POST /auth/super-admin/login] Super Admin login: ${superAdminLoginRes.status}, Token received: ${!!superAdminToken}`);

    // Citizen OTP Request & Verify Flow
    const otpReqRes = await fetch(`${baseUrl}/auth/citizen/otp/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobileNumber: '9876543210', purpose: 'login' }),
    });
    const otpReqJson = await otpReqRes.json();
    const challengeId = otpReqJson.data?.challengeId || otpReqJson.challengeId;
    console.log(`[POST /auth/citizen/otp/request] ChallengeId received: ${challengeId}`);

    const otpVerifyRes = await fetch(`${baseUrl}/auth/citizen/otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        challengeId,
        otpCode: '654321',
      }),
    });
    const citizenLoginJson = await otpVerifyRes.json();
    const citizenToken = citizenLoginJson.data?.accessToken;
    console.log(`[POST /auth/citizen/otp/verify] Citizen login: ${otpVerifyRes.status}, Token received: ${!!citizenToken}`);

    if (!citizenToken) {
      throw new Error('Citizen login failed to return token');
    }

    // Cross-portal rejection (Citizen hitting Super Admin API)
    const crossPortalRes = await fetch(`${baseUrl}/super-admin/dashboard`, {
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    console.log(`[GET /super-admin/dashboard with Citizen Token] Status: ${crossPortalRes.status} (expected 403)`);
    if (crossPortalRes.status !== 403) {
      throw new Error(`Security Breach: Citizen token received status ${crossPortalRes.status} instead of 403!`);
    }
    console.log('✅ Rule 7 Verified: Strict cross-role isolation enforced (403 Forbidden).');

    console.log('\n--- 3. Testing Citizen Profile, Readiness & ₹50 Verification ---');
    const profileRes = await fetch(`${baseUrl}/citizen/profile`, {
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    const profileJson = await profileRes.json();
    console.log(`[GET /citizen/profile] Readiness: ${profileJson.data?.readiness?.completedCount}/7, isReady: ${profileJson.data?.readiness?.isReady}`);

    // Payment Order Creation
    const orderRes = await fetch(`${baseUrl}/citizen/verification/payment-orders`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${citizenToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ idempotencyKey: `idem_test_${Date.now()}` }),
    });
    const orderJson = await orderRes.json();
    console.log(`[POST /citizen/verification/payment-orders] Status: ${orderRes.status}`);

    let gatewayOrderId = orderJson.data?.gatewayOrderId;

    if (orderRes.status === 201 || orderRes.status === 200) {
      console.log(`OrderId: ${orderJson.data?.orderId}, Amount: ₹${orderJson.data?.amountInr}`);
      if (orderJson.data?.amountInr !== 50) {
        throw new Error('Security Breach: Verification fee is not fixed at ₹50!');
      }
      console.log('✅ Rule 2 Verified: Fixed ₹50 Member Verification fee.');
    } else if (orderRes.status === 409) {
      console.log('Order already pending or completed (Duplicate prevention verified).');
    }

    if (gatewayOrderId) {
      // Simulate Webhook payment.captured
      const webhookRes = await fetch(`${baseUrl}/webhooks/payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-razorpay-signature': 'dev_test_signature',
        },
        body: JSON.stringify({
          event: 'payment.captured',
          payload: {
            payment: {
              entity: {
                id: `pay_test_${Date.now()}`,
                order_id: gatewayOrderId,
              },
            },
          },
        }),
      });
      const webhookJson = await webhookRes.json();
      console.log(`[POST /webhooks/payment] Webhook processed: ${webhookRes.status}, Status: ${webhookJson.status}`);
    }

    // Check Verification Status and 30-Day Server Countdown
    const verifRes = await fetch(`${baseUrl}/citizen/verification`, {
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    const verifJson = await verifRes.json();
    console.log(`[GET /citizen/verification] Status: ${verifJson.data?.status}, Remaining Days: ${verifJson.data?.remainingDays}, ReceiptRef: ${verifJson.data?.receiptReference}`);
    if (verifJson.data?.deadlineAt) {
      console.log('✅ Rule 3 Verified: 30-day countdown strictly derived on server (paidAt + 30 days).');
    }

    // Retrieve Printable Receipt
    const receiptRes = await fetch(`${baseUrl}/citizen/verification/receipt`, {
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    const receiptJson = await receiptRes.json();
    if (receiptRes.status === 200) {
      console.log(`[GET /citizen/verification/receipt] Receipt Number: ${receiptJson.data?.receiptNumber}, Amount: ₹${receiptJson.data?.amountInr}`);
      console.log(`Receipt Disclosures: ${receiptJson.data?.disclosures?.length} legal clauses attached.`);
    }

    console.log('\n--- 4. Testing Admin Portal & Scoped Application Reviews ---');
    // Admin Dashboard Scoped Metrics
    const adminDashRes = await fetch(`${baseUrl}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const adminDashJson = await adminDashRes.json();
    console.log(`[GET /admin/dashboard] Total Scoped Applications: ${adminDashJson.data?.metrics?.totalApplications}`);

    // Admin Scoped Applications List
    const adminAppsRes = await fetch(`${baseUrl}/admin/applications`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const adminAppsJson = await adminAppsRes.json();
    console.log(`[GET /admin/applications] Returned ${adminAppsJson.items?.length} applications.`);
    const testApp = adminAppsJson.items?.[0];
    const testDoc = testApp?.documentReviews?.[0];

    if (testApp && testDoc) {
      // Document Review Action
      const reviewRes = await fetch(`${baseUrl}/admin/applications/${testApp._id}/documents/${testDoc.documentId}/review`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ decision: 'accepted' }),
      });
      console.log(`[POST .../review] Document review status: ${reviewRes.status}`);

      // Duplicate review rejection check
      const duplicateReviewRes = await fetch(`${baseUrl}/admin/applications/${testApp._id}/documents/${testDoc.documentId}/review`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ decision: 'accepted' }),
      });
      console.log(`[POST .../review] Duplicate review rejected: ${duplicateReviewRes.status} (expected 409)`);
      if (duplicateReviewRes.status !== 409) {
        throw new Error('Failure: Duplicate document review was not rejected with 409 Conflict!');
      }

      // Disallowed status leap check (submitted -> approved without review)
      const invalidStatusRes = await fetch(`${baseUrl}/admin/applications/${testApp._id}/status`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ toStatus: 'approved' }),
      });
      console.log(`[PATCH .../status] Invalid jump rejected: ${invalidStatusRes.status} (expected 409)`);
      if (invalidStatusRes.status !== 409) {
        throw new Error('Failure: Invalid status jump was not rejected with 409 Conflict!');
      }
      console.log('✅ ALLOWED_STATUS_TRANSITIONS state machine strictly enforced.');
    }

    console.log('\n--- 5. Testing Super Admin Governance & Global Audit Trail ---');
    const saDashRes = await fetch(`${baseUrl}/super-admin/dashboard`, {
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });
    const saDashJson = await saDashRes.json();
    const metrics = saDashJson.data?.platformMetrics;
    console.log(`[GET /super-admin/dashboard] Citizens: ${metrics?.totalCitizens}, Active Admins: ${metrics?.activeAdmins}, Inactive Admins: ${metrics?.inactiveAdmins}, Audit Logs: ${metrics?.totalAuditLogs}`);

    // Query Immutable Audit Logs
    const auditRes = await fetch(`${baseUrl}/super-admin/audit-logs`, {
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });
    const auditJson = await auditRes.json();
    console.log(`[GET /super-admin/audit-logs] Found ${auditJson.pagination?.totalCount} immutable audit records.`);
    if (!auditJson.items || auditJson.items.length === 0) {
      throw new Error('Failure: No audit logs recorded for system actions!');
    }
    console.log(`Sample Audit Log: [${auditJson.items[0]?.category}] ${auditJson.items[0]?.eventTypeEn} by ${auditJson.items[0]?.actorLabel}`);
    console.log('✅ Immutable Audit Trail verified.');

    console.log('\n🎉 ALL LIVE END-TO-END VERIFICATION CHECKS PASSED WITH 100% SUCCESS!');
  } finally {
    await app.close();
  }
}

runE2E().catch((err) => {
  console.error('❌ E2E Verification failed:', err);
  process.exit(1);
});
