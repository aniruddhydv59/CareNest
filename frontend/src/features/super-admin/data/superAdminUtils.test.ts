import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  MOCK_ADMIN_ACTIVITY_EVENTS,
  MOCK_ADMIN_APPLICATIONS,
} from '../../admin/data/mockAdminApplications';
import { MOCK_SUPER_ADMIN_DIRECTORY } from './mockSuperAdminDirectory';
import {
  computeSuperAdminDashboardData,
  DEFAULT_ADMIN_DIRECTORY_QUERY,
  queryAdminDirectory,
  resolveAdminById,
  toggleDemoAdminStatus,
} from './superAdminUtils';

describe('Phase 5.5 — Super Admin Dashboard & Admin Management Utilities', () => {
  describe('Platform-wide dashboard metric calculations', () => {
    it('reconciles Admin counts and platform-wide Application counts from underlying datasets', () => {
      const data = computeSuperAdminDashboardData(
        MOCK_SUPER_ADMIN_DIRECTORY,
        {},
        MOCK_ADMIN_APPLICATIONS,
        MOCK_ADMIN_ACTIVITY_EVENTS,
      );

      assert.equal(data.totalAdmins, 6);
      assert.equal(data.activeAdmins, 4);
      assert.equal(data.inactiveAdmins, 2);
      assert.equal(data.activeAdmins + data.inactiveAdmins, data.totalAdmins);

      // Platform-wide applications include all 10 demo records (not limited to ADM-DL-01)
      assert.equal(data.totalApplications, 10);
      assert.equal(
        data.awaitingReviewApplications +
          data.additionalDocumentsApplications +
          data.approvedDemoApplications +
          data.rejectedDemoApplications,
        data.totalApplications,
      );
      assert.equal(data.recentPlatformActivity.length, 6);
    });

    it('handles empty datasets cleanly with zeroed metrics', () => {
      const empty = computeSuperAdminDashboardData([], {}, [], []);
      assert.equal(empty.totalAdmins, 0);
      assert.equal(empty.activeAdmins, 0);
      assert.equal(empty.inactiveAdmins, 0);
      assert.equal(empty.totalApplications, 0);
      assert.equal(empty.recentPlatformActivity.length, 0);
    });
  });

  describe('Admin search, status filter, sorting, and pagination', () => {
    it('searches by Admin ID and display name with case-insensitive trimmed input', () => {
      const byCode = queryAdminDirectory(MOCK_SUPER_ADMIN_DIRECTORY, {}, {
        ...DEFAULT_ADMIN_DIRECTORY_QUERY,
        search: '  adm-dl-01  ',
      });
      assert.equal(byCode.totalFilteredCount, 1);
      assert.equal(byCode.items[0]?.id, 'adm-demo-dl-01');

      const byName = queryAdminDirectory(MOCK_SUPER_ADMIN_DIRECTORY, {}, {
        ...DEFAULT_ADMIN_DIRECTORY_QUERY,
        search: '  pune desk ',
      });
      assert.equal(byName.totalFilteredCount, 1);
      assert.equal(byName.items[0]?.adminCode, 'ADM-MH-01');

      const noMatch = queryAdminDirectory(MOCK_SUPER_ADMIN_DIRECTORY, {}, {
        ...DEFAULT_ADMIN_DIRECTORY_QUERY,
        search: 'nonexistent-desk',
      });
      assert.equal(noMatch.totalFilteredCount, 0);
      assert.equal(noMatch.items.length, 0);
    });

    it('filters by Active/Inactive status, sorts stably, and paginates across 2 pages', () => {
      const inactive = queryAdminDirectory(MOCK_SUPER_ADMIN_DIRECTORY, {}, {
        ...DEFAULT_ADMIN_DIRECTORY_QUERY,
        status: 'inactive',
      });
      assert.equal(inactive.totalFilteredCount, 2);

      const page1 = queryAdminDirectory(MOCK_SUPER_ADMIN_DIRECTORY, {}, {
        ...DEFAULT_ADMIN_DIRECTORY_QUERY,
        sortBy: 'createdAt',
        sortDir: 'asc',
        page: 1,
        pageSize: 5,
      });
      assert.equal(page1.totalPages, 2);
      assert.equal(page1.items.length, 5);
      assert.equal(page1.items[0]?.adminCode, 'ADM-DL-01');

      const page2 = queryAdminDirectory(MOCK_SUPER_ADMIN_DIRECTORY, {}, {
        ...DEFAULT_ADMIN_DIRECTORY_QUERY,
        sortBy: 'createdAt',
        sortDir: 'asc',
        page: 2,
        pageSize: 5,
      });
      assert.equal(page2.items.length, 1);
      assert.equal(page2.startIndex, 6);
      assert.equal(page2.endIndex, 6);
    });
  });

  describe('Admin details lookup & Active/Inactive immutable status management', () => {
    it('resolves valid Admin IDs and safely rejects unknown IDs', () => {
      const found = resolveAdminById(MOCK_SUPER_ADMIN_DIRECTORY, {}, 'adm-demo-dl-01');
      assert.equal(found.found, true);
      if (found.found) {
        assert.equal(found.admin.assignedDistrict, 'New Delhi');
      }

      const unknown = resolveAdminById(MOCK_SUPER_ADMIN_DIRECTORY, {}, 'unknown-admin-999');
      assert.equal(unknown.found, false);
    });

    it('toggles status immutably, keeps list/details/dashboard consistent, and never mutates assignments or source', () => {
      const res = toggleDemoAdminStatus(
        MOCK_SUPER_ADMIN_DIRECTORY,
        {},
        'adm-demo-dl-01',
        'inactive',
      );
      assert.equal(res.ok, true);
      if (!res.ok) return;

      // Updated record reflects inactive while preserving District + Scheme assignments
      assert.equal(res.updatedAdmin.status, 'inactive');
      assert.equal(res.updatedAdmin.assignedDistrict, 'New Delhi');
      assert.deepEqual(res.updatedAdmin.assignedSchemeIds, ['CN-DEMO-SCH-01', 'CN-DEMO-SCH-02']);

      // Source dataset remains immutable
      assert.equal(MOCK_SUPER_ADMIN_DIRECTORY[0]?.status, 'active');

      // Consistency across details, list, and dashboard
      const detailAfter = resolveAdminById(
        MOCK_SUPER_ADMIN_DIRECTORY,
        res.nextOverrides,
        'adm-demo-dl-01',
      );
      assert.equal(detailAfter.found, true);
      if (detailAfter.found) {
        assert.equal(detailAfter.admin.status, 'inactive');
      }

      const inactiveList = queryAdminDirectory(MOCK_SUPER_ADMIN_DIRECTORY, res.nextOverrides, {
        ...DEFAULT_ADMIN_DIRECTORY_QUERY,
        status: 'inactive',
      });
      assert.equal(inactiveList.totalFilteredCount, 3);

      const dashAfter = computeSuperAdminDashboardData(
        MOCK_SUPER_ADMIN_DIRECTORY,
        res.nextOverrides,
        MOCK_ADMIN_APPLICATIONS,
        MOCK_ADMIN_ACTIVITY_EVENTS,
      );
      assert.equal(dashAfter.activeAdmins, 3);
      assert.equal(dashAfter.inactiveAdmins, 3);

      // Duplicate unchanged status rejected
      const unchanged = toggleDemoAdminStatus(
        MOCK_SUPER_ADMIN_DIRECTORY,
        res.nextOverrides,
        'adm-demo-dl-01',
        'inactive',
      );
      assert.deepEqual(unchanged, { ok: false, error: 'unchanged_status' });
    });
  });
});
