import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Hospital } from './hospitalModel';
import {
  DEMO_HOSPITAL_FIXTURES,
  DEMO_HOSPITAL_LOCATIONS,
  PUBLIC_VERIFIED_HOSPITALS_SOURCE,
} from './mockHospitals';
import {
  PREFERRED_HOSPITALS_STORAGE_KEY,
  clearPreferredHospitalIds,
  loadVerifiedPreferredHospitals,
  removePreferredHospital,
  savePreferredHospital,
  type PreferredHospitalsStorageLike,
} from './preferredHospitals';

function createMemoryStorage(): PreferredHospitalsStorageLike & {
  dump(): Record<string, string>;
} {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
    dump: () => Object.fromEntries(map.entries()),
  };
}

function createThrowingStorage(): PreferredHospitalsStorageLike {
  return {
    getItem: () => {
      throw new Error('SecurityError');
    },
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
    removeItem: () => {
      throw new Error('SecurityError');
    },
  };
}

function makeGenuineHospital(overrides: Partial<Hospital> & Pick<Hospital, 'id' | 'name'>): Hospital {
  return {
    address: 'Plot 1, Verification Block',
    state: 'Delhi',
    district: 'New Delhi',
    pinCode: '110001',
    verificationStatus: 'verified',
    verifiedDetails: {
      recordKind: 'real_verified',
      isDemoRecord: false,
      verificationEvidenceRef: 'EVIDENCE-TEST-044',
      verificationSummary: 'Verified test hospital.',
      verificationSummaryHi: 'सत्यापित परीक्षण अस्पताल।',
      insurerNetworkClaimed: false,
      cashlessClaimed: false,
    },
    lastVerifiedAt: '2026-03-22T00:00:00.000Z',
    ...overrides,
  };
}

const GENUINE_A = makeGenuineHospital({
  id: 'hosp-real-a',
  name: 'Verified Hospital Alpha',
  state: 'Delhi',
  district: 'New Delhi',
  pinCode: '110001',
});

const GENUINE_B = makeGenuineHospital({
  id: 'hosp-real-b',
  name: 'Verified Hospital Beta',
  state: 'Maharashtra',
  district: 'Pune',
  pinCode: '411001',
});

describe('Phase 4.4 — My Preferred Hospitals Utilities', () => {
  describe('Save, remove, multiple entries & duplicate prevention', () => {
    it('saves multiple genuine verified hospitals, prevents duplicates, and stores ONLY IDs (no PII)', () => {
      const storage = createMemoryStorage();
      const pool = [GENUINE_A, GENUINE_B];

      const r1 = savePreferredHospital(GENUINE_A.id, pool, storage);
      assert.equal(r1.ok, true);
      if (r1.ok) {
        assert.equal(r1.action, 'saved');
        assert.deepEqual(r1.savedIds, ['hosp-real-a']);
      }

      // Duplicate save
      const dup = savePreferredHospital(GENUINE_A.id, pool, storage);
      assert.equal(dup.ok, true);
      if (dup.ok) {
        assert.equal(dup.action, 'already_saved');
        assert.deepEqual(dup.savedIds, ['hosp-real-a']);
      }

      // Save second hospital
      const r2 = savePreferredHospital(GENUINE_B.id, pool, storage);
      assert.equal(r2.ok, true);
      if (r2.ok) {
        assert.equal(r2.action, 'saved');
        assert.deepEqual(r2.savedIds, ['hosp-real-a', 'hosp-real-b']);
        assert.equal(r2.hospitals.length, 2);
      }

      // Storage contains ONLY hospital IDs — zero names, addresses, or PII
      const storedRaw = storage.getItem(PREFERRED_HOSPITALS_STORAGE_KEY);
      assert.equal(storedRaw, JSON.stringify({ ids: ['hosp-real-a', 'hosp-real-b'] }));
      assert.equal(storedRaw?.includes('Verified Hospital Alpha'), false);
      assert.equal(storedRaw?.includes('Plot 1'), false);

      // Remove first hospital
      const rem = removePreferredHospital(GENUINE_A.id, pool, storage);
      assert.equal(rem.ok, true);
      if (rem.ok) {
        assert.equal(rem.action, 'removed');
        assert.deepEqual(rem.savedIds, ['hosp-real-b']);
        assert.equal(rem.hospitals.length, 1);
      }
    });
  });

  describe('Strict eligibility & data integrity safeguards', () => {
    it('rejects demo fixtures, pending, rejected, unknown, and inconsistent records', () => {
      const storage = createMemoryStorage();
      const pending = makeGenuineHospital({
        id: 'hosp-pending-44',
        name: 'Pending Hospital',
        verificationStatus: 'pending',
      });
      const rejected = makeGenuineHospital({
        id: 'hosp-rejected-44',
        name: 'Rejected Hospital',
        verificationStatus: 'rejected',
      });
      const inconsistent = makeGenuineHospital({
        id: 'hosp-badloc-44',
        name: 'Bad Location Hospital',
        state: 'Delhi',
        district: 'New Delhi',
        pinCode: '560001',
      });
      const pool = [GENUINE_A, pending, rejected, inconsistent, ...DEMO_HOSPITAL_FIXTURES];

      for (const badId of [
        'hosp-demo-dl-001',
        'hosp-pending-44',
        'hosp-rejected-44',
        'hosp-badloc-44',
        'hosp-unknown-404',
        '',
      ]) {
        const res = savePreferredHospital(badId, pool, storage);
        assert.equal(res.ok, false, `Expected rejection for ${badId}`);
        if (!res.ok) {
          assert.equal(res.reason, 'ineligible_hospital');
        }
      }
      assert.equal(storage.getItem(PREFERRED_HOSPITALS_STORAGE_KEY), null);
    });

    it('revalidates stored IDs on load and prunes stale/ineligible/demo IDs safely', () => {
      const storage = createMemoryStorage();
      // Simulate tampered or stale storage containing demo + unknown + genuine IDs
      storage.setItem(
        PREFERRED_HOSPITALS_STORAGE_KEY,
        JSON.stringify({ ids: ['hosp-demo-dl-001', 'hosp-stale-999', 'hosp-real-a'] }),
      );

      const loaded = loadVerifiedPreferredHospitals(
        [GENUINE_A, ...DEMO_HOSPITAL_FIXTURES],
        storage,
        DEMO_HOSPITAL_LOCATIONS,
      );

      assert.equal(loaded.storageError, null);
      assert.equal(loaded.removedStaleCount, 2);
      assert.deepEqual(loaded.savedIds, ['hosp-real-a']);
      assert.equal(loaded.hospitals.length, 1);
      // Stale IDs were pruned from storage
      assert.equal(
        storage.getItem(PREFERRED_HOSPITALS_STORAGE_KEY),
        JSON.stringify({ ids: ['hosp-real-a'] }),
      );
    });

    it('handles empty PUBLIC_VERIFIED_HOSPITALS_SOURCE honestly and clears stale IDs', () => {
      const storage = createMemoryStorage();
      storage.setItem(
        PREFERRED_HOSPITALS_STORAGE_KEY,
        JSON.stringify({ ids: ['hosp-real-a'] }),
      );

      assert.equal(PUBLIC_VERIFIED_HOSPITALS_SOURCE.length, 0);
      const loaded = loadVerifiedPreferredHospitals(PUBLIC_VERIFIED_HOSPITALS_SOURCE, storage);
      assert.equal(loaded.hospitals.length, 0);
      assert.equal(loaded.removedStaleCount, 1);
      assert.equal(storage.getItem(PREFERRED_HOSPITALS_STORAGE_KEY), JSON.stringify({ ids: [] }));
    });
  });

  describe('Storage corruption, unavailability & logout/expiry cleanup', () => {
    it('recovers gracefully from corrupted JSON in storage', () => {
      const storage = createMemoryStorage();
      storage.setItem(PREFERRED_HOSPITALS_STORAGE_KEY, '{not-valid-json');

      const loaded = loadVerifiedPreferredHospitals([GENUINE_A], storage);
      assert.equal(loaded.storageError, 'storage_corrupted');
      assert.deepEqual(loaded.savedIds, []);
      assert.equal(storage.getItem(PREFERRED_HOSPITALS_STORAGE_KEY), null);
    });

    it('handles unavailable/throwing storage without claiming save succeeded', () => {
      const broken = createThrowingStorage();
      const loaded = loadVerifiedPreferredHospitals([GENUINE_A], broken);
      assert.equal(loaded.storageError, 'storage_unavailable');
      assert.deepEqual(loaded.savedIds, []);

      const saved = savePreferredHospital(GENUINE_A.id, [GENUINE_A], broken);
      assert.equal(saved.ok, false);
      if (!saved.ok) {
        assert.equal(saved.reason, 'storage_unavailable');
      }
    });

    it('clears saved preferred hospital IDs on logout/session expiry', () => {
      const storage = createMemoryStorage();
      savePreferredHospital(GENUINE_A.id, [GENUINE_A], storage);
      assert.equal(loadVerifiedPreferredHospitals([GENUINE_A], storage).savedIds.length, 1);

      clearPreferredHospitalIds(storage);
      assert.equal(storage.getItem(PREFERRED_HOSPITALS_STORAGE_KEY), null);
      assert.equal(loadVerifiedPreferredHospitals([GENUINE_A], storage).savedIds.length, 0);
    });
  });
});
