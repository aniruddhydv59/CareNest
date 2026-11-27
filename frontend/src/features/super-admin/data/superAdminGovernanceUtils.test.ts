import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { evaluateAdminRouteAccess } from '../../../context/adminSessionUtils';
import {
  applyAdminProfileEdit,
  DEFAULT_DEMO_ADMIN_PROFILE,
} from '../../admin/data/adminProfileUtils';
import {
  containsForbiddenSensitiveData,
  createSessionAuditEvent,
  DEFAULT_AUDIT_LOG_QUERY,
  DEFAULT_DEMO_PLATFORM_SETTINGS,
  DEFAULT_DEMO_SUPER_ADMIN_PROFILE,
  queryDemoAuditLogs,
  SEEDED_DEMO_AUDIT_EVENTS,
  validateAuditDateRange,
  validatePlatformSettings,
  validateSafeProfileEdit,
} from './superAdminGovernanceUtils';

describe('Phase 5.7 — Audit Logs, Platform Settings & Role Profiles', () => {
  describe('Audit Logs — Search, Filters, Date Range, Sorting, Pagination & Safety', () => {
    it('searches, filters by role/category/status, sorts by timestamp, and paginates accurately', () => {
      const page1 = queryDemoAuditLogs(SEEDED_DEMO_AUDIT_EVENTS, DEFAULT_AUDIT_LOG_QUERY);
      assert.equal(page1.totalEventsCount, 10);
      assert.equal(page1.totalFilteredCount, 10);
      assert.equal(page1.totalPages, 2);
      assert.equal(page1.items.length, 6);
      // Descending order puts newest timestamp first
      assert.ok(
        Date.parse(page1.items[0]!.timestamp) >= Date.parse(page1.items[1]!.timestamp),
      );

      const asc = queryDemoAuditLogs(SEEDED_DEMO_AUDIT_EVENTS, {
        ...DEFAULT_AUDIT_LOG_QUERY,
        sortDir: 'asc',
      });
      assert.ok(
        Date.parse(asc.items[0]!.timestamp) <= Date.parse(asc.items[1]!.timestamp),
      );

      const adminDocs = queryDemoAuditLogs(SEEDED_DEMO_AUDIT_EVENTS, {
        ...DEFAULT_AUDIT_LOG_QUERY,
        actorRole: 'admin',
        category: 'document_review',
      });
      assert.equal(adminDocs.totalFilteredCount, 3);
      assert.ok(adminDocs.items.every((e) => e.actorRole === 'admin'));

      const searchMatch = queryDemoAuditLogs(SEEDED_DEMO_AUDIT_EVENTS, {
        ...DEFAULT_AUDIT_LOG_QUERY,
        search: '  AUD-DEMO-2026-007 ',
      });
      assert.equal(searchMatch.totalFilteredCount, 1);
      assert.equal(searchMatch.items[0]?.status, 'conflict_confirmed');
    });

    it('validates date ranges and safely rejects start-after-end or malformed dates', () => {
      const invalidOrder = validateAuditDateRange('2026-03-22', '2026-03-18');
      assert.equal(invalidOrder.valid, false);
      assert.equal(invalidOrder.error, 'start_after_end');

      const badFormat = validateAuditDateRange('22-03-2026', '');
      assert.equal(badFormat.valid, false);
      assert.equal(badFormat.error, 'invalid_date_format');

      const rejectedQuery = queryDemoAuditLogs(SEEDED_DEMO_AUDIT_EVENTS, {
        ...DEFAULT_AUDIT_LOG_QUERY,
        dateFrom: '2026-03-22',
        dateTo: '2026-03-18',
      });
      assert.equal(rejectedQuery.dateRangeValidation.valid, false);
      assert.equal(rejectedQuery.items.length, 0);

      const validRange = queryDemoAuditLogs(SEEDED_DEMO_AUDIT_EVENTS, {
        ...DEFAULT_AUDIT_LOG_QUERY,
        dateFrom: '2026-03-21',
        dateTo: '2026-03-22',
      });
      assert.equal(validRange.dateRangeValidation.valid, true);
      assert.equal(validRange.totalFilteredCount, 3);
    });

    it('excludes sensitive credential patterns from seeded audit logs and supports session event creation', () => {
      for (const event of SEEDED_DEMO_AUDIT_EVENTS) {
        assert.equal(containsForbiddenSensitiveData(event.descriptionEn), false);
        assert.equal(containsForbiddenSensitiveData(event.detailsEn), false);
        assert.equal(event.isDemoRecord, true);
      }
      assert.equal(containsForbiddenSensitiveData('Bearer eyJhbGciOiJIUzI1NiJ9'), true);
      assert.equal(containsForbiddenSensitiveData('my password is 123'), true);

      const sessionEvent = createSessionAuditEvent({
        sequenceNumber: 1,
        eventTypeEn: 'Platform Settings Updated (Demo)',
        eventTypeHi: 'प्लेटफ़ॉर्म सेटिंग्स अपडेट की गईं (डेमो)',
        category: 'settings',
        actorLabel: 'SUP-GOV-01',
        actorRole: 'super_admin',
        affectedEntity: 'CareNest',
        affectedEntityId: 'CFG-DEMO-DEFAULT',
        status: 'completed',
        descriptionEn: 'Demo display name updated in memory.',
        descriptionHi: 'मेमोरी में डेमो प्रदर्शन नाम अपडेट किया गया।',
        detailsEn: 'In-memory only; resets on logout.',
        detailsHi: 'केवल इन-मेमोरी; लॉग आउट पर रीसेट होता है।',
      });
      assert.equal(sessionEvent.id, 'AUD-SESSION-001');
      assert.equal(sessionEvent.origin, 'session_demo');
    });
  });

  describe('Platform Settings — Validation, Immutable Defaults & Reset Safety', () => {
    it('validates valid settings immutably without mutating DEFAULT_DEMO_PLATFORM_SETTINGS', () => {
      const originalSnapshot = JSON.stringify(DEFAULT_DEMO_PLATFORM_SETTINGS);

      const valid = validatePlatformSettings({
        platformDisplayName: 'CareNest Assist',
        platformTagline: 'Updated frontend demonstration tagline',
        defaultLanguage: 'hi',
        sessionTimeoutMinutesInfo: 45,
        supportContactEmail: 'helpdesk@demo.carenest.invalid',
        supportContactPhone: '+91 1800-111-2222 (Demo)',
      });
      assert.equal(valid.valid, true);
      if (valid.valid) {
        assert.equal(valid.sanitized.platformDisplayName, 'CareNest Assist');
        assert.equal(valid.sanitized.defaultLanguage, 'hi');
        assert.equal(valid.sanitized.sessionTimeoutMinutesInfo, 45);
      }

      // Defaults remain completely untouched
      assert.equal(JSON.stringify(DEFAULT_DEMO_PLATFORM_SETTINGS), originalSnapshot);
    });

    it('rejects invalid settings inputs and sensitive credential strings', () => {
      const invalid = validatePlatformSettings({
        platformDisplayName: 'A',
        platformTagline: 'Hi',
        defaultLanguage: 'en',
        sessionTimeoutMinutesInfo: 500,
        supportContactEmail: 'not-an-email',
        supportContactPhone: '123',
      });
      assert.equal(invalid.valid, false);
      if (!invalid.valid) {
        assert.ok(invalid.errors.includes('display_name_invalid'));
        assert.ok(invalid.errors.includes('tagline_invalid'));
        assert.ok(invalid.errors.includes('session_timeout_invalid'));
        assert.ok(invalid.errors.includes('support_email_invalid'));
        assert.ok(invalid.errors.includes('support_phone_invalid'));
      }

      const secretAttempt = validatePlatformSettings({
        platformDisplayName: 'CareNest api_key=1234',
        platformTagline: 'Valid tagline here',
        defaultLanguage: 'en',
        sessionTimeoutMinutesInfo: 30,
        supportContactEmail: 'help@demo.carenest.invalid',
        supportContactPhone: '+91 1800-000-0000',
      });
      assert.equal(secretAttempt.valid, false);
      if (!secretAttempt.valid) {
        assert.ok(secretAttempt.errors.includes('sensitive_data_forbidden'));
      }
    });
  });

  describe('Admin & Super Admin Profiles — Role Isolation, Validation & Cross-Role Guards', () => {
    it('validates and applies safe Admin profile edits while preserving immutable District + Scheme scope', () => {
      const baselineSnapshot = JSON.stringify(DEFAULT_DEMO_ADMIN_PROFILE);

      const res = applyAdminProfileEdit(DEFAULT_DEMO_ADMIN_PROFILE, {
        displayName: 'New Delhi Operations Desk (Updated)',
        contactDisplay: '+91 90000 00111 (Demo)',
      });
      assert.equal(res.ok, true);
      if (res.ok) {
        assert.equal(res.updatedProfile.displayName, 'New Delhi Operations Desk (Updated)');
        assert.equal(res.updatedProfile.assignedDistrict, 'New Delhi');
        assert.deepEqual(res.updatedProfile.assignedSchemeIds, [
          'CN-DEMO-SCH-01',
          'CN-DEMO-SCH-02',
        ]);
        assert.equal(res.updatedProfile.role, 'admin');
      }

      // Baseline constant remains immutable
      assert.equal(JSON.stringify(DEFAULT_DEMO_ADMIN_PROFILE), baselineSnapshot);

      // Invalid / sensitive profile edits rejected
      const badEdit = applyAdminProfileEdit(DEFAULT_DEMO_ADMIN_PROFILE, {
        displayName: 'X',
        contactDisplay: 'password123',
      });
      assert.equal(badEdit.ok, false);
    });

    it('validates Super Admin safe profile edits and enforces strict cross-role route guards', () => {
      assert.equal(DEFAULT_DEMO_SUPER_ADMIN_PROFILE.role, 'super_admin');
      const okEdit = validateSafeProfileEdit({
        displayName: 'Governance Lead (Demo)',
        contactDisplay: '+91 90000 00088 (Demo)',
      });
      assert.equal(okEdit.valid, true);

      const badEdit = validateSafeProfileEdit({
        displayName: '   ',
        contactDisplay: '123',
      });
      assert.equal(badEdit.valid, false);

      // Cross-role route guard verification: Admin cannot access Super Admin; Super Admin cannot access Admin
      assert.equal(evaluateAdminRouteAccess('admin', 'super_admin').decision, 'access_denied');
      assert.equal(evaluateAdminRouteAccess('super_admin', 'admin').decision, 'access_denied');
      assert.equal(evaluateAdminRouteAccess('logged_out', 'super_admin').decision, 'redirect_login');
      assert.equal(evaluateAdminRouteAccess('expired', 'admin').decision, 'session_expired');
    });
  });
});
