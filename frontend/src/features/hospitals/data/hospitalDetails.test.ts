import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Hospital } from './hospitalModel';
import {
  DEMO_HOSPITAL_FIXTURES,
  DEMO_HOSPITAL_LOCATIONS,
  PUBLIC_VERIFIED_HOSPITALS_SOURCE,
} from './mockHospitals';
import {
  buildGoogleMapsDirectionsUrl,
  buildOpenStreetMapEmbedUrl,
  buildSafeTelHref,
  resolvePublicHospitalDetails,
} from './hospitalDetails';

function makeGenuineHospital(overrides: Partial<Hospital> = {}): Hospital {
  return {
    id: 'hosp-real-details-001',
    name: 'Verified Unit-Test Medical Centre',
    address: 'Plot 12, Verification Square, New Delhi',
    state: 'Delhi',
    district: 'New Delhi',
    pinCode: '110001',
    verificationStatus: 'verified',
    verifiedDetails: {
      recordKind: 'real_verified',
      isDemoRecord: false,
      verificationEvidenceRef: 'EVIDENCE-TEST-2026-043',
      verificationSummary: 'Verified against independent unit-test evidence.',
      verificationSummaryHi: 'स्वतंत्र यूनिट-टेस्ट साक्ष्य के विरुद्ध सत्यापित।',
      insurerNetworkClaimed: false,
      cashlessClaimed: false,
    },
    lastVerifiedAt: '2026-03-22T00:00:00.000Z',
    ...overrides,
  };
}

describe('Phase 4.3 — Hospital Details Utilities', () => {
  describe('Public details resolution & data integrity', () => {
    it('resolves details for an eligible genuine verified hospital record', () => {
      const genuine = makeGenuineHospital({
        phone: '+91 11-2345-6789',
        latitude: 28.6139,
        longitude: 77.209,
      });

      const res = resolvePublicHospitalDetails(genuine.id, [genuine], DEMO_HOSPITAL_LOCATIONS);
      assert.equal(res.status, 'found');
      if (res.status === 'found') {
        assert.equal(res.hospital.id, genuine.id);
        assert.equal(res.telHref, 'tel:+911123456789');
        assert.equal(
          res.directionsUrl,
          'https://www.google.com/maps/dir/?api=1&destination=28.6139%2C77.209',
        );
        assert.ok(res.mapEmbedUrl?.includes('openstreetmap.org/export/embed.html'));
      }
    });

    it('returns unavailable for empty public source, unknown IDs, demo fixtures, pending, and rejected IDs', () => {
      assert.equal(PUBLIC_VERIFIED_HOSPITALS_SOURCE.length, 0);
      assert.deepEqual(resolvePublicHospitalDetails('hosp-real-details-001'), {
        status: 'unavailable',
      });

      const pendingReal = makeGenuineHospital({
        id: 'hosp-pending-43',
        verificationStatus: 'pending',
      });
      const rejectedReal = makeGenuineHospital({
        id: 'hosp-rejected-43',
        verificationStatus: 'rejected',
      });
      const pool = [...DEMO_HOSPITAL_FIXTURES, pendingReal, rejectedReal];

      assert.deepEqual(resolvePublicHospitalDetails('hosp-demo-dl-001', pool), {
        status: 'unavailable',
      });
      assert.deepEqual(resolvePublicHospitalDetails('hosp-pending-43', pool), {
        status: 'unavailable',
      });
      assert.deepEqual(resolvePublicHospitalDetails('hosp-rejected-43', pool), {
        status: 'unavailable',
      });
      assert.deepEqual(resolvePublicHospitalDetails('hosp-unknown-999', pool), {
        status: 'unavailable',
      });
      assert.deepEqual(resolvePublicHospitalDetails('', pool), {
        status: 'unavailable',
      });
    });

    it('rejects a genuine record with inconsistent State/District/PIN', () => {
      const badLocation = makeGenuineHospital({
        state: 'Delhi',
        district: 'New Delhi',
        pinCode: '560001', // Bengaluru PIN under Delhi
      });

      assert.deepEqual(resolvePublicHospitalDetails(badLocation.id, [badLocation]), {
        status: 'unavailable',
      });
    });
  });

  describe('Phone number & safe tel: link handling', () => {
    it('builds safe tel: hrefs for valid phone numbers and returns null when missing or invalid', () => {
      assert.equal(buildSafeTelHref('+91 11 2345 6789'), 'tel:+911123456789');
      assert.equal(buildSafeTelHref('(020) 2567-8901'), 'tel:02025678901');
      assert.equal(buildSafeTelHref(undefined), null);
      assert.equal(buildSafeTelHref(''), null);
      assert.equal(buildSafeTelHref('123'), null);
      assert.equal(buildSafeTelHref('javascript:alert(1)'), null);
    });

    it('does not generate a telHref when verified hospital has no phone number', () => {
      const noPhone = makeGenuineHospital({ phone: undefined });
      const res = resolvePublicHospitalDetails(noPhone.id, [noPhone]);
      assert.equal(res.status, 'found');
      if (res.status === 'found') {
        assert.equal(res.telHref, null);
      }
    });
  });

  describe('Map coordinates & Google Maps directions URL', () => {
    it('generates valid Google Maps directions and OSM embed URLs for valid coordinates', () => {
      assert.equal(
        buildGoogleMapsDirectionsUrl(18.5204, 73.8567),
        'https://www.google.com/maps/dir/?api=1&destination=18.5204%2C73.8567',
      );
      const embed = buildOpenStreetMapEmbedUrl(18.5204, 73.8567);
      assert.ok(embed?.startsWith('https://www.openstreetmap.org/export/embed.html?bbox='));
      assert.ok(embed?.includes('marker=18.5204%2C73.8567'));
    });

    it('returns null for missing, partial, NaN, or out-of-range coordinates', () => {
      assert.equal(buildGoogleMapsDirectionsUrl(undefined, undefined), null);
      assert.equal(buildGoogleMapsDirectionsUrl(28.6139, undefined), null);
      assert.equal(buildGoogleMapsDirectionsUrl(undefined, 77.209), null);
      assert.equal(buildGoogleMapsDirectionsUrl(Number.NaN, 77.209), null);
      assert.equal(buildGoogleMapsDirectionsUrl(95, 77.209), null);
      assert.equal(buildGoogleMapsDirectionsUrl(28.6139, 190), null);
      assert.equal(buildOpenStreetMapEmbedUrl(28.6139, undefined), null);

      const noCoords = makeGenuineHospital({ latitude: undefined, longitude: undefined });
      const res = resolvePublicHospitalDetails(noCoords.id, [noCoords]);
      assert.equal(res.status, 'found');
      if (res.status === 'found') {
        assert.equal(res.directionsUrl, null);
        assert.equal(res.mapEmbedUrl, null);
      }
    });
  });
});
