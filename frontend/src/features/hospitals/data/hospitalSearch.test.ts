import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Hospital } from './hospitalModel';
import {
  DEMO_HOSPITAL_FIXTURES,
  DEMO_HOSPITAL_LOCATIONS,
  PUBLIC_VERIFIED_HOSPITALS_SOURCE,
} from './mockHospitals';
import {
  INITIAL_HOSPITAL_SEARCH_FILTERS,
  applyHospitalStateFilterChange,
  getAvailableHospitalStates,
  getDistrictsForHospitalState,
  hasActiveHospitalFilters,
  resetHospitalSearchFilters,
  searchPublicHospitals,
} from './hospitalSearch';

/**
 * Unit-test-only synthetic genuine verified records used strictly to test search/filter
 * behavior without fabricating real hospitals in the application's public dataset.
 */
function makeGenuineRecord(overrides: Partial<Hospital> & Pick<Hospital, 'id' | 'name'>): Hospital {
  return {
    address: 'Plot 1, Test Verification Block',
    state: 'Delhi',
    district: 'New Delhi',
    pinCode: '110001',
    verificationStatus: 'verified',
    verifiedDetails: {
      recordKind: 'real_verified',
      isDemoRecord: false,
      verificationEvidenceRef: 'UNIT-TEST-EVIDENCE-001',
      verificationSummary: 'Unit-test verified record.',
      verificationSummaryHi: 'यूनिट-टेस्ट सत्यापित रिकॉर्ड।',
      insurerNetworkClaimed: false,
      cashlessClaimed: false,
    },
    lastVerifiedAt: '2026-03-20T00:00:00.000Z',
    ...overrides,
  };
}

const TEST_GENUINE_POOL: readonly Hospital[] = [
  makeGenuineRecord({
    id: 'hosp-test-dl-1',
    name: 'Sunrise General Medical Centre',
    state: 'Delhi',
    district: 'New Delhi',
    pinCode: '110001',
  }),
  makeGenuineRecord({
    id: 'hosp-test-dl-2',
    name: 'Central Care Surgical Hospital',
    state: 'Delhi',
    district: 'Central Delhi',
    pinCode: '110002',
  }),
  makeGenuineRecord({
    id: 'hosp-test-mh-1',
    name: 'Sunrise Pune Multispecialty',
    state: 'Maharashtra',
    district: 'Pune',
    pinCode: '411001',
  }),
];

describe('Phase 4.2 — Hospital Search & Filter Utilities', () => {
  describe('Location filter option derivation (data integrity)', () => {
    it('returns empty State and District options when PUBLIC_VERIFIED_HOSPITALS_SOURCE is empty', () => {
      assert.equal(PUBLIC_VERIFIED_HOSPITALS_SOURCE.length, 0);
      assert.deepEqual(getAvailableHospitalStates(), []);
      assert.deepEqual(getDistrictsForHospitalState('Delhi'), []);
    });

    it('never derives public State or District options from demo fixtures, pending, rejected, or malformed records', () => {
      const pendingReal = makeGenuineRecord({
        id: 'hosp-pending-1',
        name: 'Pending Care Hospital',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        pinCode: '560001',
        verificationStatus: 'pending',
      });
      const rejectedReal = makeGenuineRecord({
        id: 'hosp-rejected-1',
        name: 'Rejected Care Hospital',
        state: 'Rajasthan',
        district: 'Jaipur',
        pinCode: '302001',
        verificationStatus: 'rejected',
      });
      const malformed = { id: 'bad', state: 'Tamil Nadu', district: 'Chennai' };

      const ineligible = [...DEMO_HOSPITAL_FIXTURES, pendingReal, rejectedReal, malformed];
      assert.deepEqual(getAvailableHospitalStates(ineligible), []);
      assert.deepEqual(getDistrictsForHospitalState('Delhi', ineligible), []);
      assert.deepEqual(getDistrictsForHospitalState('Karnataka', ineligible), []);
    });

    it('derives ONLY the actual States and Districts present in eligible genuine verified records', () => {
      const states = getAvailableHospitalStates(TEST_GENUINE_POOL, DEMO_HOSPITAL_LOCATIONS);
      assert.deepEqual(
        states.map((s) => s.value),
        ['Delhi', 'Maharashtra'],
      );
      assert.equal(
        states.some((s) => s.value === 'Karnataka' || s.value === 'Rajasthan'),
        false,
      );

      const delhiDistricts = getDistrictsForHospitalState(
        'Delhi',
        TEST_GENUINE_POOL,
        DEMO_HOSPITAL_LOCATIONS,
      );
      assert.deepEqual(
        delhiDistricts.map((d) => d.value),
        ['Central Delhi', 'New Delhi'],
      );
      // South Delhi exists in DEMO_HOSPITAL_LOCATIONS but NOT in TEST_GENUINE_POOL
      assert.equal(
        delhiDistricts.some((d) => d.value === 'South Delhi'),
        false,
      );

      const mhDistricts = getDistrictsForHospitalState(
        'Maharashtra',
        TEST_GENUINE_POOL,
        DEMO_HOSPITAL_LOCATIONS,
      );
      assert.deepEqual(
        mhDistricts.map((d) => d.value),
        ['Pune'],
      );
    });
  });

  describe('Hospital name search', () => {
    it('supports partial, case-insensitive matching and trims whitespace', () => {
      const result = searchPublicHospitals(
        { ...INITIAL_HOSPITAL_SEARCH_FILTERS, query: '   sUnRiSe   ' },
        TEST_GENUINE_POOL,
      );

      assert.equal(result.viewState, 'results');
      assert.equal(result.hospitals.length, 2);
      assert.deepEqual(
        result.hospitals.map((h) => h.id),
        ['hosp-test-dl-1', 'hosp-test-mh-1'],
      );
    });

    it('returns no_matches when no verified hospital matches the query', () => {
      const result = searchPublicHospitals(
        { ...INITIAL_HOSPITAL_SEARCH_FILTERS, query: 'Nonexistent Facility' },
        TEST_GENUINE_POOL,
      );

      assert.equal(result.viewState, 'no_matches');
      assert.equal(result.hospitals.length, 0);
      assert.equal(result.totalVerifiedAvailable, 3);
    });
  });

  describe('State -> District filtering', () => {
    it('filters by State and by District independently', () => {
      const byState = searchPublicHospitals(
        { ...INITIAL_HOSPITAL_SEARCH_FILTERS, state: 'Delhi' },
        TEST_GENUINE_POOL,
      );
      assert.equal(byState.hospitals.length, 2);

      const byDistrict = searchPublicHospitals(
        { ...INITIAL_HOSPITAL_SEARCH_FILTERS, state: 'Delhi', district: 'Central Delhi' },
        TEST_GENUINE_POOL,
      );
      assert.equal(byDistrict.hospitals.length, 1);
      assert.equal(byDistrict.hospitals[0]?.id, 'hosp-test-dl-2');
    });

    it('resets an incompatible District when State changes', () => {
      const initial = {
        ...INITIAL_HOSPITAL_SEARCH_FILTERS,
        state: 'Delhi',
        district: 'New Delhi',
      };

      const changedToMh = applyHospitalStateFilterChange(
        initial,
        'Maharashtra',
        TEST_GENUINE_POOL,
        DEMO_HOSPITAL_LOCATIONS,
      );
      assert.equal(changedToMh.state, 'Maharashtra');
      assert.equal(changedToMh.district, '');

      const clearedState = applyHospitalStateFilterChange(
        initial,
        '',
        TEST_GENUINE_POOL,
        DEMO_HOSPITAL_LOCATIONS,
      );
      assert.equal(clearedState.state, '');
      assert.equal(clearedState.district, '');
      assert.equal(getDistrictsForHospitalState('', TEST_GENUINE_POOL).length, 0);
    });
  });

  describe('PIN code filtering & invalid PIN handling', () => {
    it('matches exact valid 6-digit Indian PIN codes', () => {
      const result = searchPublicHospitals(
        { ...INITIAL_HOSPITAL_SEARCH_FILTERS, pinCode: '411001' },
        TEST_GENUINE_POOL,
      );

      assert.equal(result.viewState, 'results');
      assert.equal(result.pinValidation.isValid, true);
      assert.equal(result.hospitals.length, 1);
      assert.equal(result.hospitals[0]?.id, 'hosp-test-mh-1');
    });

    it('rejects invalid PINs (leading zero, wrong length, spaces, letters) without silent coercion', () => {
      for (const badPin of ['010001', '11001', '1100012', '11000A', ' 110001 ']) {
        const result = searchPublicHospitals(
          { ...INITIAL_HOSPITAL_SEARCH_FILTERS, pinCode: badPin },
          TEST_GENUINE_POOL,
        );
        assert.equal(result.viewState, 'invalid_pin', `Expected invalid_pin for "${badPin}"`);
        assert.equal(result.pinValidation.isValid, false);
        assert.equal(result.pinValidation.error, 'invalid_pin_format');
        assert.equal(result.hospitals.length, 0);
      }
    });
  });

  describe('Combined filters & clear all filters', () => {
    it('combines name, state, district, and PIN filters together', () => {
      const result = searchPublicHospitals(
        {
          query: 'sunrise',
          state: 'Delhi',
          district: 'New Delhi',
          pinCode: '110001',
        },
        TEST_GENUINE_POOL,
      );

      assert.equal(result.viewState, 'results');
      assert.equal(result.hospitals.length, 1);
      assert.equal(result.hospitals[0]?.id, 'hosp-test-dl-1');

      const mismatch = searchPublicHospitals(
        {
          query: 'sunrise',
          state: 'Delhi',
          district: 'Central Delhi',
          pinCode: '110001',
        },
        TEST_GENUINE_POOL,
      );
      assert.equal(mismatch.viewState, 'no_matches');
      assert.equal(mismatch.hospitals.length, 0);
    });

    it('resets all active filters and clears invalid PIN state', () => {
      const dirty = {
        query: 'sunrise',
        state: 'Delhi',
        district: 'New Delhi',
        pinCode: '000',
      };
      assert.equal(hasActiveHospitalFilters(dirty), true);

      const cleared = resetHospitalSearchFilters();
      assert.deepEqual(cleared, INITIAL_HOSPITAL_SEARCH_FILTERS);
      assert.equal(hasActiveHospitalFilters(cleared), false);

      const afterClear = searchPublicHospitals(cleared, TEST_GENUINE_POOL);
      assert.equal(afterClear.viewState, 'results');
      assert.equal(afterClear.pinValidation.isValid, true);
      assert.equal(afterClear.hospitals.length, 3);
    });
  });

  describe('Data integrity & empty verified dataset protection', () => {
    it('handles the empty PUBLIC_VERIFIED_HOSPITALS_SOURCE honestly', () => {
      assert.equal(PUBLIC_VERIFIED_HOSPITALS_SOURCE.length, 0);
      const result = searchPublicHospitals(INITIAL_HOSPITAL_SEARCH_FILTERS);
      assert.equal(result.viewState, 'no_verified_hospitals');
      assert.equal(result.totalVerifiedAvailable, 0);
      assert.equal(result.hospitals.length, 0);
    });

    it('never exposes pending, rejected, or fictional demo fixtures in search results', () => {
      const pendingReal = makeGenuineRecord({
        id: 'hosp-pending-1',
        name: 'Pending Care Hospital',
        verificationStatus: 'pending',
      });
      const rejectedReal = makeGenuineRecord({
        id: 'hosp-rejected-1',
        name: 'Rejected Care Hospital',
        verificationStatus: 'rejected',
      });

      const mixed = [...DEMO_HOSPITAL_FIXTURES, pendingReal, rejectedReal];
      const result = searchPublicHospitals(INITIAL_HOSPITAL_SEARCH_FILTERS, mixed);

      assert.equal(result.viewState, 'no_verified_hospitals');
      assert.equal(result.totalVerifiedAvailable, 0);
      assert.equal(result.hospitals.length, 0);
    });
  });
});
