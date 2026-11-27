import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  computeAdminDashboardData,
  filterScopedAdminApplications,
  isValidAdminScope,
} from './adminDashboardMetrics';
import {
  DEMO_ADMIN_ASSIGNMENT_SCOPE,
  MOCK_ADMIN_ACTIVITY_EVENTS,
  MOCK_ADMIN_APPLICATIONS,
} from './mockAdminApplications';

describe('Phase 5.2 — Admin Dashboard Scoping & Metrics Reconciliation', () => {
  describe('District + Scheme scope enforcement', () => {
    it('selects ONLY records matching both assigned District and assigned Schemes', () => {
      const scoped = filterScopedAdminApplications(
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
      );

      assert.equal(scoped.length, 7);
      for (const app of scoped) {
        assert.equal(app.district, 'New Delhi');
        assert.equal(DEMO_ADMIN_ASSIGNMENT_SCOPE.assignedSchemeIds.includes(app.schemeId), true);
      }

      const ids = scoped.map((a) => a.id);
      assert.equal(ids.includes('app-demo-out-001'), false); // different district (Pune)
      assert.equal(ids.includes('app-demo-out-002'), false); // unassigned scheme
      assert.equal(ids.includes('app-demo-out-003'), false); // different district & scheme
    });

    it('returns empty results and marks scope invalid when scope is missing or empty', () => {
      assert.equal(isValidAdminScope(null), false);
      assert.equal(isValidAdminScope(undefined), false);
      assert.equal(
        isValidAdminScope({
          ...DEMO_ADMIN_ASSIGNMENT_SCOPE,
          assignedDistrict: '',
        }),
        false,
      );
      assert.equal(
        isValidAdminScope({
          ...DEMO_ADMIN_ASSIGNMENT_SCOPE,
          assignedSchemeIds: [],
        }),
        false,
      );

      const badResult = computeAdminDashboardData(
        MOCK_ADMIN_APPLICATIONS,
        MOCK_ADMIN_ACTIVITY_EVENTS,
        null,
      );
      assert.equal(badResult.isScopeValid, false);
      assert.equal(badResult.scopedApplications.length, 0);
      assert.equal(badResult.overview.totalAssigned, 0);
      assert.equal(badResult.recentActivity.length, 0);
    });
  });

  describe('Metric calculations and arithmetic reconciliation', () => {
    it('reconciles overview counts, status breakdown, and workload indicators with totalAssigned', () => {
      const data = computeAdminDashboardData(
        MOCK_ADMIN_APPLICATIONS,
        MOCK_ADMIN_ACTIVITY_EVENTS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
      );

      assert.equal(data.isScopeValid, true);
      assert.equal(data.overview.totalAssigned, 7);
      assert.equal(data.overview.pending, 2); // 1 submitted + 1 documents_resubmitted
      assert.equal(data.overview.underReview, 1);
      assert.equal(data.overview.additionalDocumentsRequired, 2);
      assert.equal(data.overview.approved, 1);
      assert.equal(data.overview.rejected, 1);

      // Overview sum === totalAssigned
      const overviewSum =
        data.overview.pending +
        data.overview.underReview +
        data.overview.additionalDocumentsRequired +
        data.overview.approved +
        data.overview.rejected;
      assert.equal(overviewSum, data.overview.totalAssigned);

      // Status breakdown sum === totalAssigned
      const breakdownSum = data.statusBreakdown.reduce((acc, item) => acc + item.count, 0);
      assert.equal(breakdownSum, data.overview.totalAssigned);

      // Workload sum === assigned
      assert.equal(data.workload.assigned, 7);
      assert.equal(data.workload.awaitingReview, 3); // 2 pending + 1 under review
      assert.equal(data.workload.requiringFollowUp, 2);
      assert.equal(data.workload.completedDecisions, 2); // 1 approved + 1 rejected
      assert.equal(
        data.workload.awaitingReview +
          data.workload.requiringFollowUp +
          data.workload.completedDecisions,
        data.workload.assigned,
      );
    });
  });

  describe('Additional Documents list & Recent Activity ordering', () => {
    it('lists only in-scope additional-documents-required applications sorted newest first', () => {
      const data = computeAdminDashboardData(
        MOCK_ADMIN_APPLICATIONS,
        MOCK_ADMIN_ACTIVITY_EVENTS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
      );

      assert.equal(data.additionalDocumentsList.length, 2);
      assert.deepEqual(
        data.additionalDocumentsList.map((a) => a.referenceId),
        ['CN-APP-2026-1004', 'CN-APP-2026-1005'],
      );
      // Out-of-scope additional-doc record CN-APP-2026-9002 must not appear
      assert.equal(
        data.additionalDocumentsList.some((a) => a.referenceId === 'CN-APP-2026-9002'),
        false,
      );
    });

    it('orders scoped recent activity chronologically descending and excludes out-of-scope events', () => {
      const data = computeAdminDashboardData(
        MOCK_ADMIN_APPLICATIONS,
        MOCK_ADMIN_ACTIVITY_EVENTS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
      );

      assert.equal(data.recentActivity.length, 6);
      assert.equal(
        data.recentActivity.some((e) => e.id === 'evt-demo-out-001'),
        false,
      );

      for (let i = 1; i < data.recentActivity.length; i++) {
        const prev = Date.parse(data.recentActivity[i - 1]!.timestamp);
        const curr = Date.parse(data.recentActivity[i]!.timestamp);
        assert.ok(prev >= curr, 'Expected descending chronological order');
      }
    });
  });

  describe('Empty dataset handling', () => {
    it('handles an empty application dataset gracefully with zeroed metrics and empty lists', () => {
      const data = computeAdminDashboardData([], [], DEMO_ADMIN_ASSIGNMENT_SCOPE);
      assert.equal(data.isScopeValid, true);
      assert.equal(data.overview.totalAssigned, 0);
      assert.equal(data.workload.assigned, 0);
      assert.equal(data.additionalDocumentsList.length, 0);
      assert.equal(data.recentActivity.length, 0);
      assert.equal(
        data.statusBreakdown.every((item) => item.count === 0 && item.percentage === 0),
        true,
      );
    });
  });
});
