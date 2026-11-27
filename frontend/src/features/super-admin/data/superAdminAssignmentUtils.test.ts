import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEMO_ADMIN_ASSIGNMENT_SCOPE } from '../../admin/data/mockAdminApplications';
import { MOCK_SUPER_ADMIN_DIRECTORY } from './mockSuperAdminDirectory';
import {
  addDistrictToAdmin,
  addSchemeToAdmin,
  computePlatformAssignmentOverview,
  DEFAULT_ASSIGNMENT_OVERVIEW_FILTER,
  filterResponsibilityMatrix,
  getApprovedAssignableSchemes,
  removeDistrictFromAdmin,
  removeSchemeFromAdmin,
  resolveSingleAdminAssignment,
} from './superAdminAssignmentUtils';

describe('Phase 5.6 — Assignment & Platform Oversight Utilities', () => {
  describe('Assignment Management & Validation', () => {
    it('adds a valid District and a valid owner-approved Scheme to an Active Admin immutably', () => {
      const originalSnapshot = JSON.stringify(MOCK_SUPER_ADMIN_DIRECTORY);
      const originalScopeSnapshot = JSON.stringify(DEMO_ADMIN_ASSIGNMENT_SCOPE);

      const addDist = addDistrictToAdmin(MOCK_SUPER_ADMIN_DIRECTORY, {}, {}, {
        adminId: 'adm-demo-dl-01',
        stateCode: 'DL',
        districtCode: 'DL-SOUTH',
      });
      assert.equal(addDist.ok, true);
      if (!addDist.ok) return;

      assert.deepEqual(
        addDist.updatedAssignment.districts.map((d) => d.districtCode),
        ['DL-NEW', 'DL-SOUTH'],
      );
      // 2 districts x 2 schemes = 4 combinations
      assert.equal(addDist.updatedAssignment.combinations.length, 4);

      const addScheme = addSchemeToAdmin(
        MOCK_SUPER_ADMIN_DIRECTORY,
        {},
        addDist.nextOverrides,
        {
          adminId: 'adm-demo-dl-01',
          schemeId: 'CN-SCH-PRV01',
        },
      );
      assert.equal(addScheme.ok, true);
      if (!addScheme.ok) return;

      assert.deepEqual(
        addScheme.updatedAssignment.schemes.map((s) => s.schemeId),
        ['CN-DEMO-SCH-01', 'CN-DEMO-SCH-02', 'CN-SCH-PRV01'],
      );
      // 2 districts x 3 schemes = 6 combinations
      assert.equal(addScheme.updatedAssignment.combinations.length, 6);

      // Source datasets remain strictly immutable
      assert.equal(JSON.stringify(MOCK_SUPER_ADMIN_DIRECTORY), originalSnapshot);
      assert.equal(JSON.stringify(DEMO_ADMIN_ASSIGNMENT_SCOPE), originalScopeSnapshot);

      // Other Admin assignments remain completely isolated
      const puneAdmin = resolveSingleAdminAssignment(
        MOCK_SUPER_ADMIN_DIRECTORY,
        {},
        addScheme.nextOverrides,
        'adm-demo-mh-01',
      );
      assert.ok(puneAdmin);
      assert.deepEqual(
        puneAdmin.districts.map((d) => d.districtCode),
        ['MH-PUN'],
      );
      assert.deepEqual(
        puneAdmin.schemes.map((s) => s.schemeId),
        ['CN-DEMO-SCH-01'],
      );
    });

    it('removes existing District and Scheme assignments and safely rejects removing unassigned items', () => {
      const remScheme = removeSchemeFromAdmin(MOCK_SUPER_ADMIN_DIRECTORY, {}, {}, {
        adminId: 'adm-demo-dl-01',
        schemeId: 'CN-DEMO-SCH-02',
      });
      assert.equal(remScheme.ok, true);
      if (!remScheme.ok) return;
      assert.deepEqual(
        remScheme.updatedAssignment.schemes.map((s) => s.schemeId),
        ['CN-DEMO-SCH-01'],
      );

      const remMissingScheme = removeSchemeFromAdmin(
        MOCK_SUPER_ADMIN_DIRECTORY,
        {},
        remScheme.nextOverrides,
        {
          adminId: 'adm-demo-dl-01',
          schemeId: 'CN-DEMO-SCH-02',
        },
      );
      assert.equal(remMissingScheme.ok, false);
      if (!remMissingScheme.ok) {
        assert.equal(remMissingScheme.error, 'scheme_not_assigned');
      }

      const remDist = removeDistrictFromAdmin(
        MOCK_SUPER_ADMIN_DIRECTORY,
        {},
        remScheme.nextOverrides,
        {
          adminId: 'adm-demo-dl-01',
          districtCode: 'DL-NEW',
        },
      );
      assert.equal(remDist.ok, true);
      if (!remDist.ok) return;
      assert.equal(remDist.updatedAssignment.districts.length, 0);
      // Preserves District + Scheme scope semantics: 0 districts => 0 active combinations
      assert.equal(remDist.updatedAssignment.combinations.length, 0);
      assert.equal(remDist.updatedAssignment.hasActiveScopeCoverage, false);

      const remMissingDist = removeDistrictFromAdmin(
        MOCK_SUPER_ADMIN_DIRECTORY,
        {},
        remDist.nextOverrides,
        {
          adminId: 'adm-demo-dl-01',
          districtCode: 'DL-NEW',
        },
      );
      assert.equal(remMissingDist.ok, false);
      if (!remMissingDist.ok) {
        assert.equal(remMissingDist.error, 'district_not_assigned');
      }
    });

    it('rejects duplicate assignments, invalid State/District/Scheme IDs, unapproved draft schemes, unknown Admins, and Inactive Admins', () => {
      // Duplicate District
      const dupDist = addDistrictToAdmin(MOCK_SUPER_ADMIN_DIRECTORY, {}, {}, {
        adminId: 'adm-demo-dl-01',
        stateCode: 'DL',
        districtCode: 'DL-NEW',
      });
      assert.equal(dupDist.ok, false);
      if (!dupDist.ok) assert.equal(dupDist.error, 'duplicate_district');

      // Duplicate Scheme
      const dupScheme = addSchemeToAdmin(MOCK_SUPER_ADMIN_DIRECTORY, {}, {}, {
        adminId: 'adm-demo-dl-01',
        schemeId: 'CN-DEMO-SCH-01',
      });
      assert.equal(dupScheme.ok, false);
      if (!dupScheme.ok) assert.equal(dupScheme.error, 'duplicate_scheme');

      // Invalid State
      const badState = addDistrictToAdmin(MOCK_SUPER_ADMIN_DIRECTORY, {}, {}, {
        adminId: 'adm-demo-dl-01',
        stateCode: 'XX',
        districtCode: 'DL-SOUTH',
      });
      assert.equal(badState.ok, false);
      if (!badState.ok) assert.equal(badState.error, 'invalid_state');

      // Invalid District
      const badDistrict = addDistrictToAdmin(MOCK_SUPER_ADMIN_DIRECTORY, {}, {}, {
        adminId: 'adm-demo-dl-01',
        stateCode: 'DL',
        districtCode: 'DL-NONEXISTENT',
      });
      assert.equal(badDistrict.ok, false);
      if (!badDistrict.ok) assert.equal(badDistrict.error, 'invalid_district');

      // Mismatched State + District pair
      const mismatchedPair = addDistrictToAdmin(MOCK_SUPER_ADMIN_DIRECTORY, {}, {}, {
        adminId: 'adm-demo-dl-01',
        stateCode: 'MH',
        districtCode: 'DL-SOUTH',
      });
      assert.equal(mismatchedPair.ok, false);
      if (!mismatchedPair.ok) assert.equal(mismatchedPair.error, 'invalid_state_district_pair');

      // Unapproved draft / pending schemes are excluded from approved catalog and rejected
      const approvedCatalog = getApprovedAssignableSchemes(MOCK_SUPER_ADMIN_DIRECTORY);
      assert.equal(
        approvedCatalog.some((s) => s.schemeId === 'CN-SCH-DRF06' || s.schemeId === 'CN-SCH-PND07'),
        false,
      );
      const draftScheme = addSchemeToAdmin(MOCK_SUPER_ADMIN_DIRECTORY, {}, {}, {
        adminId: 'adm-demo-dl-01',
        schemeId: 'CN-SCH-DRF06',
      });
      assert.equal(draftScheme.ok, false);
      if (!draftScheme.ok) assert.equal(draftScheme.error, 'invalid_scheme');

      // Unknown Admin ID
      const unknownAdmin = addDistrictToAdmin(MOCK_SUPER_ADMIN_DIRECTORY, {}, {}, {
        adminId: 'adm-does-not-exist',
        stateCode: 'DL',
        districtCode: 'DL-SOUTH',
      });
      assert.equal(unknownAdmin.ok, false);
      if (!unknownAdmin.ok) assert.equal(unknownAdmin.error, 'admin_not_found');

      // Baseline Inactive Admin (ADM-UP-01)
      const baselineInactive = addDistrictToAdmin(MOCK_SUPER_ADMIN_DIRECTORY, {}, {}, {
        adminId: 'adm-demo-up-01',
        stateCode: 'UP',
        districtCode: 'UP-VNS',
      });
      assert.equal(baselineInactive.ok, false);
      if (!baselineInactive.ok) assert.equal(baselineInactive.error, 'admin_inactive');

      // Dynamically deactivated Admin via Phase 5.5 statusOverrides
      const toggledInactive = addSchemeToAdmin(
        MOCK_SUPER_ADMIN_DIRECTORY,
        { 'adm-demo-dl-01': 'inactive' },
        {},
        {
          adminId: 'adm-demo-dl-01',
          schemeId: 'CN-SCH-PRV01',
        },
      );
      assert.equal(toggledInactive.ok, false);
      if (!toggledInactive.ok) assert.equal(toggledInactive.error, 'admin_inactive');
    });
  });

  describe('Conflict Detection & Explicit Resolution', () => {
    it('detects overlapping District + Scheme responsibilities, blocks silent overwrite, and supports explicit overlap confirmation', () => {
      // ADM-MH-01 has Pune (MH-PUN) + CN-DEMO-SCH-01.
      // Adding Pune (MH-PUN) to ADM-DL-01 (who also has CN-DEMO-SCH-01) must trigger conflict!
      const blocked = addDistrictToAdmin(MOCK_SUPER_ADMIN_DIRECTORY, {}, {}, {
        adminId: 'adm-demo-dl-01',
        stateCode: 'MH',
        districtCode: 'MH-PUN',
      });
      assert.equal(blocked.ok, false);
      if (blocked.ok || blocked.error !== 'conflict_requires_confirmation') {
        assert.fail('Expected conflict_requires_confirmation');
      }
      assert.equal(blocked.conflicts.length, 1);
      assert.equal(blocked.conflicts[0]?.districtCode, 'MH-PUN');
      assert.equal(blocked.conflicts[0]?.schemeId, 'CN-DEMO-SCH-01');
      assert.equal(blocked.conflicts[0]?.conflictingAdmins[0]?.adminCode, 'ADM-MH-01');

      // Explicit confirmation with allowOverlap: true succeeds and preserves ADM-MH-01 untouched
      const confirmed = addDistrictToAdmin(MOCK_SUPER_ADMIN_DIRECTORY, {}, {}, {
        adminId: 'adm-demo-dl-01',
        stateCode: 'MH',
        districtCode: 'MH-PUN',
        allowOverlap: true,
      });
      assert.equal(confirmed.ok, true);
      if (!confirmed.ok) return;
      assert.equal(confirmed.overlapsConfirmed.length, 1);

      const puneAdminStillAssigned = resolveSingleAdminAssignment(
        MOCK_SUPER_ADMIN_DIRECTORY,
        {},
        confirmed.nextOverrides,
        'adm-demo-mh-01',
      );
      assert.ok(puneAdminStillAssigned);
      assert.deepEqual(
        puneAdminStillAssigned.districts.map((d) => d.districtCode),
        ['MH-PUN'],
      );
      assert.deepEqual(
        puneAdminStillAssigned.schemes.map((s) => s.schemeId),
        ['CN-DEMO-SCH-01'],
      );

      // Overview reflects the 1 overlapping District + Scheme combination
      const overview = computePlatformAssignmentOverview(
        MOCK_SUPER_ADMIN_DIRECTORY,
        {},
        confirmed.nextOverrides,
      );
      assert.equal(overview.overlappingCombinationsCount, 1);
    });

    it('allows same District with different Schemes without false conflict', () => {
      // ADM-RJ-01 has Jaipur (RJ-JPR) + CN-DEMO-SCH-99.
      // ADM-DL-01 has CN-DEMO-SCH-01 and CN-DEMO-SCH-02 (NOT CN-DEMO-SCH-99).
      // Adding Jaipur (RJ-JPR) to ADM-DL-01 creates zero District + Scheme overlap!
      const nonConflicting = addDistrictToAdmin(MOCK_SUPER_ADMIN_DIRECTORY, {}, {}, {
        adminId: 'adm-demo-dl-01',
        stateCode: 'RJ',
        districtCode: 'RJ-JPR',
      });
      assert.equal(nonConflicting.ok, true);
      if (!nonConflicting.ok) return;
      assert.equal(nonConflicting.overlapsConfirmed.length, 0);
    });
  });

  describe('Platform-Wide Overview, Distribution, and Filtering', () => {
    it('reconciles all platform-wide assignment metrics, distributions, unassigned count, and filters', () => {
      const baseline = computePlatformAssignmentOverview(MOCK_SUPER_ADMIN_DIRECTORY, {}, {});
      assert.equal(baseline.totalAdmins, 6);
      assert.equal(baseline.activeAdmins, 4);
      assert.equal(baseline.inactiveAdmins, 2);
      assert.equal(baseline.totalAssignedDistricts, 6);
      assert.equal(baseline.totalAssignedSchemes, 3);
      assert.equal(baseline.adminsWithAssignments, 6);
      assert.equal(baseline.adminsWithoutAssignments, 0);
      assert.equal(baseline.totalActiveCombinations, 7);
      assert.equal(baseline.overlappingCombinationsCount, 0);

      // Remove all assignments from ADM-MH-01 to verify unassigned Admin counting
      const remD = removeDistrictFromAdmin(MOCK_SUPER_ADMIN_DIRECTORY, {}, {}, {
        adminId: 'adm-demo-mh-01',
        districtCode: 'MH-PUN',
      });
      assert.equal(remD.ok, true);
      if (!remD.ok) return;
      const remS = removeSchemeFromAdmin(MOCK_SUPER_ADMIN_DIRECTORY, {}, remD.nextOverrides, {
        adminId: 'adm-demo-mh-01',
        schemeId: 'CN-DEMO-SCH-01',
      });
      assert.equal(remS.ok, true);
      if (!remS.ok) return;

      const updated = computePlatformAssignmentOverview(
        MOCK_SUPER_ADMIN_DIRECTORY,
        {},
        remS.nextOverrides,
      );
      assert.equal(updated.adminsWithAssignments, 5);
      assert.equal(updated.adminsWithoutAssignments, 1);
      assert.equal(updated.totalAssignedDistricts, 5);

      // Filtering responsibility matrix
      const filteredByDistrict = filterResponsibilityMatrix(baseline.responsibilityMatrix, {
        ...DEFAULT_ASSIGNMENT_OVERVIEW_FILTER,
        districtCode: 'DL-NEW',
      });
      assert.equal(filteredByDistrict.length, 2);

      const filteredBySearch = filterResponsibilityMatrix(baseline.responsibilityMatrix, {
        ...DEFAULT_ASSIGNMENT_OVERVIEW_FILTER,
        search: 'jaipur',
      });
      assert.equal(filteredBySearch.length, 1);
      assert.equal(filteredBySearch[0]?.assignedAdmins[0]?.adminCode, 'ADM-RJ-01');
    });

    it('handles empty Admin dataset gracefully with zeroed metrics', () => {
      const empty = computePlatformAssignmentOverview([], {}, {});
      assert.equal(empty.totalAdmins, 0);
      assert.equal(empty.totalAssignedDistricts, 0);
      assert.equal(empty.totalAssignedSchemes, 0);
      assert.equal(empty.adminsWithAssignments, 0);
      assert.equal(empty.adminsWithoutAssignments, 0);
      assert.equal(empty.responsibilityMatrix.length, 0);
    });
  });
});
