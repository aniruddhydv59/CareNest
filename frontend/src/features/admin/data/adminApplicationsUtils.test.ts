import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createInternalDemoNote,
  DEFAULT_ADMIN_APPLICATIONS_QUERY,
  getAssignedSchemeOptions,
  MAX_INTERNAL_NOTE_LENGTH,
  queryScopedAdminApplications,
  resolveScopedAdminApplicationById,
  validateDateRange,
  validateInternalDemoNote,
} from './adminApplicationsUtils';
import type { AdminDemoApplication } from './adminDashboardModel';
import {
  DEMO_ADMIN_ASSIGNMENT_SCOPE,
  MOCK_ADMIN_ACTIVITY_EVENTS,
  MOCK_ADMIN_APPLICATIONS,
  MOCK_ADMIN_INTERNAL_NOTES,
} from './mockAdminApplications';

describe('Phase 5.3 — Admin Application Management Utilities', () => {
  describe('District + Scheme scope enforcement', () => {
    it('returns only assigned schemes for filter options and never unassigned schemes', () => {
      const options = getAssignedSchemeOptions(DEMO_ADMIN_ASSIGNMENT_SCOPE);
      assert.deepEqual(
        options.map((opt) => opt.id),
        ['CN-DEMO-SCH-01', 'CN-DEMO-SCH-02'],
      );
      assert.equal(getAssignedSchemeOptions(null).length, 0);
    });

    it('never exposes out-of-scope records even when searched directly by reference ID or name', () => {
      const byRef = queryScopedAdminApplications(
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        {
          ...DEFAULT_ADMIN_APPLICATIONS_QUERY,
          search: 'CN-APP-2026-9001',
        },
      );
      assert.equal(byRef.totalFilteredCount, 0);
      assert.equal(byRef.items.length, 0);

      const byUnassignedScheme = queryScopedAdminApplications(
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        {
          ...DEFAULT_ADMIN_APPLICATIONS_QUERY,
          schemeId: 'CN-DEMO-SCH-99',
        },
      );
      assert.equal(byUnassignedScheme.totalFilteredCount, 0);
      assert.equal(byUnassignedScheme.items.length, 0);
    });
  });

  describe('Search (Reference ID, Citizen Name, trimmed & case-insensitive)', () => {
    it('matches by application Reference ID with case-insensitive trimmed input', () => {
      const res = queryScopedAdminApplications(
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        {
          ...DEFAULT_ADMIN_APPLICATIONS_QUERY,
          search: '  cn-app-2026-1004  ',
        },
      );
      assert.equal(res.totalFilteredCount, 1);
      assert.equal(res.items[0]?.id, 'app-demo-004');
    });

    it('matches by fictional citizen name with case-insensitive trimmed input', () => {
      const res = queryScopedAdminApplications(
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        {
          ...DEFAULT_ADMIN_APPLICATIONS_QUERY,
          search: '  demo applicant e ',
        },
      );
      assert.equal(res.totalFilteredCount, 1);
      assert.equal(res.items[0]?.referenceId, 'CN-APP-2026-1005');
    });
  });

  describe('Filters (Status, Scheme, Date Range, and Combined)', () => {
    it('filters by status and assigned scheme individually and combined with search', () => {
      const byStatus = queryScopedAdminApplications(
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        {
          ...DEFAULT_ADMIN_APPLICATIONS_QUERY,
          status: 'additional_documents_required',
        },
      );
      assert.equal(byStatus.totalFilteredCount, 2);

      const combined = queryScopedAdminApplications(
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        {
          ...DEFAULT_ADMIN_APPLICATIONS_QUERY,
          status: 'additional_documents_required',
          schemeId: 'CN-DEMO-SCH-02',
          search: 'applicant e',
        },
      );
      assert.equal(combined.totalFilteredCount, 1);
      assert.equal(combined.items[0]?.id, 'app-demo-005');
    });

    it('filters by valid submission date range and handles invalid ranges safely', () => {
      assert.equal(validateDateRange('2026-03-10', '2026-03-15').isValid, true);
      const invalid = validateDateRange('2026-03-20', '2026-03-10');
      assert.equal(invalid.isValid, false);
      assert.equal(invalid.error, 'invalid_order');

      const validRange = queryScopedAdminApplications(
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        {
          ...DEFAULT_ADMIN_APPLICATIONS_QUERY,
          submittedFrom: '2026-03-12',
          submittedTo: '2026-03-15',
          pageSize: 10,
        },
      );
      assert.equal(validRange.dateRangeValidation.isValid, true);
      assert.equal(validRange.totalFilteredCount, 3); // 1002 (Mar 15), 1003 (Mar 14), 1004 (Mar 12)

      const invalidRangeRes = queryScopedAdminApplications(
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        {
          ...DEFAULT_ADMIN_APPLICATIONS_QUERY,
          submittedFrom: '2026-03-20',
          submittedTo: '2026-03-10',
        },
      );
      assert.equal(invalidRangeRes.dateRangeValidation.isValid, false);
      assert.equal(invalidRangeRes.items.length, 0);
      assert.equal(invalidRangeRes.totalFilteredCount, 0);
    });
  });

  describe('Stable sorting & pagination', () => {
    it('sorts ascending and descending by referenceId, applicantAlias, submittedAt, and preserves tie order', () => {
      const ascRef = queryScopedAdminApplications(
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        {
          ...DEFAULT_ADMIN_APPLICATIONS_QUERY,
          sortBy: 'referenceId',
          sortDir: 'asc',
          pageSize: 10,
        },
      );
      assert.equal(ascRef.items[0]?.referenceId, 'CN-APP-2026-1001');
      assert.equal(ascRef.items[6]?.referenceId, 'CN-APP-2026-1007');

      const descName = queryScopedAdminApplications(
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        {
          ...DEFAULT_ADMIN_APPLICATIONS_QUERY,
          sortBy: 'applicantAlias',
          sortDir: 'desc',
          pageSize: 10,
        },
      );
      assert.equal(descName.items[0]?.applicantAlias, 'Demo Applicant G');
      assert.equal(descName.items[6]?.applicantAlias, 'Demo Applicant A');

      // Tie-breaking stability check on identical submittedAt timestamps
      const tiedApps: AdminDemoApplication[] = [
        { ...MOCK_ADMIN_APPLICATIONS[0]!, id: 'tie-1', referenceId: 'CN-TIE-1', submittedAt: '2026-03-10T10:00:00.000Z' },
        { ...MOCK_ADMIN_APPLICATIONS[1]!, id: 'tie-2', referenceId: 'CN-TIE-2', submittedAt: '2026-03-10T10:00:00.000Z' },
      ];
      const tieRes = queryScopedAdminApplications(tiedApps, DEMO_ADMIN_ASSIGNMENT_SCOPE, {
        ...DEFAULT_ADMIN_APPLICATIONS_QUERY,
        sortBy: 'submittedAt',
        sortDir: 'asc',
        pageSize: 10,
      });
      assert.deepEqual(
        tieRes.items.map((a) => a.id),
        ['tie-1', 'tie-2'],
      );
    });

    it('paginates scoped records and clamps out-of-bounds pages safely', () => {
      const page1 = queryScopedAdminApplications(
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        { ...DEFAULT_ADMIN_APPLICATIONS_QUERY, page: 1, pageSize: 5 },
      );
      assert.equal(page1.totalFilteredCount, 7);
      assert.equal(page1.totalPages, 2);
      assert.equal(page1.currentPage, 1);
      assert.equal(page1.startIndex, 1);
      assert.equal(page1.endIndex, 5);
      assert.equal(page1.items.length, 5);

      const page2 = queryScopedAdminApplications(
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        { ...DEFAULT_ADMIN_APPLICATIONS_QUERY, page: 2, pageSize: 5 },
      );
      assert.equal(page2.currentPage, 2);
      assert.equal(page2.startIndex, 6);
      assert.equal(page2.endIndex, 7);
      assert.equal(page2.items.length, 2);

      const clampedHigh = queryScopedAdminApplications(
        MOCK_ADMIN_APPLICATIONS,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        { ...DEFAULT_ADMIN_APPLICATIONS_QUERY, page: 99, pageSize: 5 },
      );
      assert.equal(clampedHigh.currentPage, 2);
      assert.equal(clampedHigh.items.length, 2);
    });
  });

  describe('Application details, timeline, and out-of-scope protection', () => {
    it('blocks unknown, empty, and out-of-scope application IDs without leaking records', () => {
      const outDistrict = resolveScopedAdminApplicationById(
        MOCK_ADMIN_APPLICATIONS,
        MOCK_ADMIN_ACTIVITY_EVENTS,
        MOCK_ADMIN_INTERNAL_NOTES,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-out-001',
      );
      assert.equal(outDistrict.found, false);

      const outScheme = resolveScopedAdminApplicationById(
        MOCK_ADMIN_APPLICATIONS,
        MOCK_ADMIN_ACTIVITY_EVENTS,
        MOCK_ADMIN_INTERNAL_NOTES,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'CN-APP-2026-9002',
      );
      assert.equal(outScheme.found, false);

      const unknown = resolveScopedAdminApplicationById(
        MOCK_ADMIN_APPLICATIONS,
        MOCK_ADMIN_ACTIVITY_EVENTS,
        MOCK_ADMIN_INTERNAL_NOTES,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'non-existent-id',
      );
      assert.equal(unknown.found, false);
    });

    it('resolves scoped application with chronologically ordered timeline and empty timeline support', () => {
      const detail = resolveScopedAdminApplicationById(
        MOCK_ADMIN_APPLICATIONS,
        MOCK_ADMIN_ACTIVITY_EVENTS,
        MOCK_ADMIN_INTERNAL_NOTES,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-004',
      );
      assert.equal(detail.found, true);
      if (detail.found) {
        assert.equal(detail.application.referenceId, 'CN-APP-2026-1004');
        assert.equal(detail.timeline.length, 1);
        assert.equal(detail.timeline[0]?.id, 'evt-demo-001');
        assert.equal(detail.initialNotes.length, 1);
      }

      // app-demo-007 has no activity events in MOCK_ADMIN_ACTIVITY_EVENTS (empty timeline case)
      const emptyTimeline = resolveScopedAdminApplicationById(
        MOCK_ADMIN_APPLICATIONS,
        MOCK_ADMIN_ACTIVITY_EVENTS,
        MOCK_ADMIN_INTERNAL_NOTES,
        DEMO_ADMIN_ASSIGNMENT_SCOPE,
        'app-demo-007',
      );
      assert.equal(emptyTimeline.found, true);
      if (emptyTimeline.found) {
        assert.equal(emptyTimeline.timeline.length, 0);
        assert.equal(emptyTimeline.application.documents, undefined);
      }
    });
  });

  describe('Internal demo notes validation & non-persistence', () => {
    it('rejects empty/whitespace-only or overly long notes and trims valid notes', () => {
      assert.deepEqual(validateInternalDemoNote(''), { valid: false, error: 'empty' });
      assert.deepEqual(validateInternalDemoNote('   \n\t  '), { valid: false, error: 'empty' });
      assert.deepEqual(validateInternalDemoNote('a'.repeat(MAX_INTERNAL_NOTE_LENGTH + 1)), {
        valid: false,
        error: 'too_long',
      });

      assert.equal(createInternalDemoNote('app-demo-004', '   ', 'Admin Demo (ADM-DL-01)'), null);

      const created = createInternalDemoNote(
        'app-demo-004',
        '  Checked demo metadata.  ',
        'Admin Demo (ADM-DL-01)',
        '2026-03-23T10:00:00.000Z',
      );
      assert.ok(created);
      assert.equal(created.content, 'Checked demo metadata.');
      assert.equal(created.authorLabel, 'Admin Demo (ADM-DL-01)');
      assert.equal(created.createdAt, '2026-03-23T10:00:00.000Z');
      assert.equal(created.isDemoNote, true);
    });
  });
});
