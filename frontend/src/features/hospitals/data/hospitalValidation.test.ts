import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Hospital } from './hospitalModel';
import {
  DEMO_HOSPITAL_FIXTURES,
  DEMO_HOSPITAL_LOCATIONS,
  PUBLIC_VERIFIED_HOSPITALS_SOURCE,
} from './mockHospitals';
import {
  filterDemoHospitalFixtures,
  filterPublicVerifiedHospitals,
  formatHospitalOptionalField,
  getPublicHospitalById,
  hasValidHospitalCoordinates,
  isDemoHospitalFixture,
  isValidPinCode,
  isVerifiedHospital,
  validateHospitalLocationConsistency,
  validateHospitalRecord,
} from './hospitalValidation';

/**
 * Unit-test-only synthetic fixture representing the shape of a genuinely verified
 * real-world hospital record backed by verification evidence.
 * Never exported or included in the application's public dataset.
 */
function createSyntheticGenuineVerifiedHospital(overrides: Partial<Hospital> = {}): Hospital {
  return {
    id: 'hosp-real-test-001',
    name: 'Synthetic Unit-Test Verified Hospital',
    address: 'Plot 1, Test Verification Block, New Delhi',
    state: 'Delhi',
    district: 'New Delhi',
    pinCode: '110001',
    verificationStatus: 'verified',
    verifiedDetails: {
      recordKind: 'real_verified',
      isDemoRecord: false,
      verificationEvidenceRef: 'TEST-EVIDENCE-REF-2026-001',
      verificationSummary: 'Verified against unit-test evidence reference.',
      verificationSummaryHi: 'यूनिट-टेस्ट साक्ष्य संदर्भ के विरुद्ध सत्यापित।',
      insurerNetworkClaimed: false,
      cashlessClaimed: false,
    },
    lastVerifiedAt: '2026-03-20T00:00:00.000Z',
    ...overrides,
  };
}

describe('Phase 4.1 — Hospital Finder Foundation Utilities (Data Integrity)', () => {
  describe('PIN code validation (isValidPinCode)', () => {
    it('accepts valid 6-digit Indian PIN codes', () => {
      assert.equal(isValidPinCode('110001'), true);
      assert.equal(isValidPinCode('560001'), true);
      assert.equal(isValidPinCode('411001'), true);
      assert.equal(isValidPinCode('226001'), true);
    });

    it('rejects invalid PIN formats', () => {
      assert.equal(isValidPinCode(''), false);
      assert.equal(isValidPinCode('010001'), false);
      assert.equal(isValidPinCode('11001'), false);
      assert.equal(isValidPinCode('1100012'), false);
      assert.equal(isValidPinCode('11000A'), false);
      assert.equal(isValidPinCode(' 110001 '), false);
      assert.equal(isValidPinCode(110001), false);
      assert.equal(isValidPinCode(null), false);
      assert.equal(isValidPinCode(undefined), false);
    });
  });

  describe('Strict separation of demo fixtures vs genuine verified public hospitals', () => {
    it('default public verified dataset is empty and never exposes fictional demo fixtures', () => {
      assert.equal(PUBLIC_VERIFIED_HOSPITALS_SOURCE.length, 0);
      assert.equal(filterPublicVerifiedHospitals().length, 0);
      assert.equal(filterPublicVerifiedHospitals(DEMO_HOSPITAL_FIXTURES).length, 0);
      assert.equal(getPublicHospitalById('hosp-demo-dl-001', DEMO_HOSPITAL_FIXTURES), null);
    });

    it('rejects a demo fixture from public verified results even if verificationStatus is forced to verified', () => {
      const spoofedDemoHospital: Hospital = {
        ...DEMO_HOSPITAL_FIXTURES[0]!,
        verificationStatus: 'verified',
        lastVerifiedAt: '2026-03-20T00:00:00.000Z',
      };

      assert.equal(isVerifiedHospital(spoofedDemoHospital), false);
      assert.equal(filterPublicVerifiedHospitals([spoofedDemoHospital]).length, 0);
      assert.equal(getPublicHospitalById(spoofedDemoHospital.id, [spoofedDemoHospital]), null);
    });

    it('exposes demo fixtures only through the opt-in demo helper and excludes rejected fixtures', () => {
      const demoFixtures = filterDemoHospitalFixtures(
        DEMO_HOSPITAL_FIXTURES,
        DEMO_HOSPITAL_LOCATIONS,
      );

      assert.equal(demoFixtures.length, 7);
      for (const fixture of demoFixtures) {
        assert.equal(isDemoHospitalFixture(fixture), true);
        assert.equal(fixture.verifiedDetails.recordKind, 'demo_fixture');
        assert.equal(fixture.verifiedDetails.isDemoRecord, true);
        assert.notEqual(fixture.verificationStatus, 'verified');
        assert.notEqual(fixture.verificationStatus, 'rejected');
        assert.equal(fixture.verifiedDetails.insurerNetworkClaimed, false);
        assert.equal(fixture.verifiedDetails.cashlessClaimed, false);
      }

      const ids = demoFixtures.map((h) => h.id);
      assert.equal(ids.includes('hosp-demo-rejected-001'), false);
      assert.equal(new Set(ids).size, ids.length);
    });
  });

  describe('Genuine verified records, pending, and rejected visibility rules', () => {
    it('exposes genuine verified records only when provenance, evidence ref, timestamp, and location pass', () => {
      const genuine = createSyntheticGenuineVerifiedHospital();
      const pendingReal = createSyntheticGenuineVerifiedHospital({
        id: 'hosp-real-pending-001',
        verificationStatus: 'pending',
      });
      const rejectedReal = createSyntheticGenuineVerifiedHospital({
        id: 'hosp-real-rejected-001',
        verificationStatus: 'rejected',
      });

      const mixed = [genuine, pendingReal, rejectedReal, ...DEMO_HOSPITAL_FIXTURES];
      const publicResults = filterPublicVerifiedHospitals(mixed, DEMO_HOSPITAL_LOCATIONS);

      assert.equal(publicResults.length, 1);
      assert.equal(publicResults[0]?.id, 'hosp-real-test-001');
      assert.equal(getPublicHospitalById('hosp-real-test-001', mixed)?.id, 'hosp-real-test-001');
      assert.equal(getPublicHospitalById('hosp-real-pending-001', mixed), null);
      assert.equal(getPublicHospitalById('hosp-real-rejected-001', mixed), null);
    });

    it('rejects a real_verified record missing verificationEvidenceRef or lastVerifiedAt', () => {
      const noEvidence = createSyntheticGenuineVerifiedHospital({
        verifiedDetails: {
          recordKind: 'real_verified',
          isDemoRecord: false,
          verificationSummary: 'Missing evidence ref.',
          verificationSummaryHi: 'साक्ष्य संदर्भ अनुपलब्ध।',
          insurerNetworkClaimed: false,
          cashlessClaimed: false,
        },
      });
      const noTimestamp = createSyntheticGenuineVerifiedHospital({
        lastVerifiedAt: undefined,
      });

      assert.equal(isVerifiedHospital(noEvidence), false);
      assert.equal(isVerifiedHospital(noTimestamp), false);
      assert.equal(filterPublicVerifiedHospitals([noEvidence, noTimestamp]).length, 0);
    });
  });

  describe('State / District / PIN consistency', () => {
    it('accepts consistent State -> District -> PIN combinations', () => {
      assert.deepEqual(validateHospitalLocationConsistency('Delhi', 'New Delhi', '110001'), {
        isValid: true,
        error: null,
      });
    });

    it('rejects unknown state, mismatched district, mismatched PIN, and bad PIN format', () => {
      assert.deepEqual(
        validateHospitalLocationConsistency('UnknownState', 'New Delhi', '110001'),
        { isValid: false, error: 'unknown_state' },
      );
      assert.deepEqual(
        validateHospitalLocationConsistency('Delhi', 'Pune', '411001'),
        { isValid: false, error: 'district_state_mismatch' },
      );
      assert.deepEqual(
        validateHospitalLocationConsistency('Delhi', 'New Delhi', '560001'),
        { isValid: false, error: 'pin_district_mismatch' },
      );
      assert.deepEqual(
        validateHospitalLocationConsistency('Delhi', 'New Delhi', '000000'),
        { isValid: false, error: 'invalid_pin_format' },
      );
    });

    it('excludes a genuine verified record if its State/District/PIN is inconsistent', () => {
      const badLocation = createSyntheticGenuineVerifiedHospital({
        state: 'Delhi',
        district: 'New Delhi',
        pinCode: '560001', // Bengaluru PIN under Delhi
      });

      assert.equal(isVerifiedHospital(badLocation), false);
      assert.equal(filterPublicVerifiedHospitals([badLocation]).length, 0);
    });
  });

  describe('Missing optional fields safety', () => {
    it('accepts records with omitted optional phone/coordinates and provides safe helpers', () => {
      const sample = DEMO_HOSPITAL_FIXTURES[0]!;
      assert.equal(sample.phone, undefined);
      assert.equal(sample.latitude, undefined);
      assert.equal(sample.longitude, undefined);
      assert.equal(validateHospitalRecord(sample).isValid, true);
      assert.equal(formatHospitalOptionalField(sample.phone, 'Not provided'), 'Not provided');
      assert.equal(hasValidHospitalCoordinates(sample), false);
    });

    it('rejects partial coordinates or out-of-range coordinates', () => {
      const base = createSyntheticGenuineVerifiedHospital();
      assert.equal(validateHospitalRecord({ ...base, latitude: 28.6 }).isValid, false);
      assert.equal(
        validateHospitalRecord({ ...base, latitude: 120, longitude: 77.2 }).isValid,
        false,
      );
      assert.equal(
        validateHospitalRecord({ ...base, latitude: 28.6, longitude: 200 }).isValid,
        false,
      );
      assert.equal(hasValidHospitalCoordinates({ latitude: 28.6, longitude: 77.2 }), true);
    });
  });

  describe('Unknown hospital IDs and malformed records', () => {
    it('returns null for unknown, empty, or non-string IDs', () => {
      const genuine = createSyntheticGenuineVerifiedHospital();
      assert.equal(getPublicHospitalById('hosp-does-not-exist', [genuine]), null);
      assert.equal(getPublicHospitalById('', [genuine]), null);
      assert.equal(getPublicHospitalById('   ', [genuine]), null);
      assert.equal(getPublicHospitalById(null, [genuine]), null);
    });

    it('rejects malformed records, contradictory provenance, and illegal cashless/network claims', () => {
      assert.deepEqual(validateHospitalRecord(null), {
        isValid: false,
        errors: ['malformed_record'],
      });
      assert.equal(validateHospitalRecord({}).isValid, false);

      const base = createSyntheticGenuineVerifiedHospital();
      const contradictoryProvenance = {
        ...base,
        verifiedDetails: { ...base.verifiedDetails, recordKind: 'real_verified', isDemoRecord: true },
      };
      const illegalCashless = {
        ...base,
        verifiedDetails: { ...base.verifiedDetails, cashlessClaimed: true },
      };
      const illegalNetwork = {
        ...base,
        verifiedDetails: { ...base.verifiedDetails, insurerNetworkClaimed: true },
      };
      const badDate = { ...base, lastVerifiedAt: 'not-a-date' };

      assert.equal(isVerifiedHospital(contradictoryProvenance), false);
      assert.equal(isVerifiedHospital(illegalCashless), false);
      assert.equal(isVerifiedHospital(illegalNetwork), false);
      assert.equal(validateHospitalRecord(badDate).isValid, false);
    });
  });
});
