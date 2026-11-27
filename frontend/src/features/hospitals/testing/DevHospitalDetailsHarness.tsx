import type { Hospital } from '../data/hospitalModel';
import { DEMO_HOSPITAL_FIXTURES } from '../data/mockHospitals';
import { HospitalDetailsPage } from '../pages/HospitalDetailsPage';
import { HospitalFinderPage } from '../pages/HospitalFinderPage';
import { PreferredHospitalsPage } from '../pages/PreferredHospitalsPage';

/**
 * DEV-ONLY synthetic test harness records for Phase 4.3 browser integration verification.
 * Strictly gated behind `import.meta.env.DEV` in router.tsx so it is tree-shaken out of
 * production builds and never touches `PUBLIC_VERIFIED_HOSPITALS_SOURCE`.
 */
const DEV_TEST_HOSPITAL_RECORDS: readonly Hospital[] = [
  {
    id: 'hosp-test-full',
    name: 'Test Verified Medical Centre — New Delhi',
    address: 'Plot 12, Synthetic Test Avenue, New Delhi',
    state: 'Delhi',
    district: 'New Delhi',
    pinCode: '110001',
    phone: '+91 11-2345-6789',
    latitude: 28.6139,
    longitude: 77.209,
    verificationStatus: 'verified',
    verifiedDetails: {
      recordKind: 'real_verified',
      isDemoRecord: false,
      verificationEvidenceRef: 'DEV-TEST-EVIDENCE-001',
      verificationSummary: 'Verified against synthetic integration-test evidence.',
      verificationSummaryHi: 'सिंथेटिक एकीकरण-परीक्षण साक्ष्य के विरुद्ध सत्यापित।',
      insurerNetworkClaimed: false,
      cashlessClaimed: false,
    },
    lastVerifiedAt: '2026-03-22T00:00:00.000Z',
  },
  {
    id: 'hosp-test-minimal',
    name: 'Test Verified Minimal Clinic — Pune',
    address: 'Sector 4, Synthetic Test Block, Pune',
    state: 'Maharashtra',
    district: 'Pune',
    pinCode: '411001',
    verificationStatus: 'verified',
    verifiedDetails: {
      recordKind: 'real_verified',
      isDemoRecord: false,
      verificationEvidenceRef: 'DEV-TEST-EVIDENCE-002',
      verificationSummary: 'Verified minimal record with optional phone and coordinates omitted.',
      verificationSummaryHi: 'वैकल्पिक फ़ोन और निर्देशांक के बिना सत्यापित न्यूनतम रिकॉर्ड।',
      insurerNetworkClaimed: false,
      cashlessClaimed: false,
    },
    lastVerifiedAt: '2026-03-22T00:00:00.000Z',
  },
  {
    id: 'hosp-test-pending',
    name: 'Test Pending Hospital',
    address: 'Block P, New Delhi',
    state: 'Delhi',
    district: 'New Delhi',
    pinCode: '110001',
    verificationStatus: 'pending',
    verifiedDetails: {
      recordKind: 'real_verified',
      isDemoRecord: false,
      verificationEvidenceRef: 'DEV-TEST-EVIDENCE-PENDING',
      verificationSummary: 'Pending test record.',
      verificationSummaryHi: 'लंबित परीक्षण रिकॉर्ड।',
      insurerNetworkClaimed: false,
      cashlessClaimed: false,
    },
    lastVerifiedAt: '2026-03-22T00:00:00.000Z',
  },
  {
    id: 'hosp-test-rejected',
    name: 'Test Rejected Hospital',
    address: 'Block R, New Delhi',
    state: 'Delhi',
    district: 'New Delhi',
    pinCode: '110001',
    verificationStatus: 'rejected',
    verifiedDetails: {
      recordKind: 'real_verified',
      isDemoRecord: false,
      verificationEvidenceRef: 'DEV-TEST-EVIDENCE-REJECTED',
      verificationSummary: 'Rejected test record.',
      verificationSummaryHi: 'अस्वीकृत परीक्षण रिकॉर्ड।',
      insurerNetworkClaimed: false,
      cashlessClaimed: false,
    },
    lastVerifiedAt: '2026-03-22T00:00:00.000Z',
  },
  {
    id: 'hosp-test-inconsistent',
    name: 'Test Inconsistent Location Hospital',
    address: 'Block X, New Delhi',
    state: 'Delhi',
    district: 'New Delhi',
    pinCode: '560001', // Bengaluru PIN under Delhi
    verificationStatus: 'verified',
    verifiedDetails: {
      recordKind: 'real_verified',
      isDemoRecord: false,
      verificationEvidenceRef: 'DEV-TEST-EVIDENCE-BADLOC',
      verificationSummary: 'Inconsistent location test record.',
      verificationSummaryHi: 'असंगत स्थान परीक्षण रिकॉर्ड।',
      insurerNetworkClaimed: false,
      cashlessClaimed: false,
    },
    lastVerifiedAt: '2026-03-22T00:00:00.000Z',
  },
  ...DEMO_HOSPITAL_FIXTURES,
];

export function DevHospitalDetailsHarness() {
  return (
    <HospitalDetailsPage
      recordsSource={DEV_TEST_HOSPITAL_RECORDS}
      searchRoutePath="/__test-hospitals"
      preferredRoutePath="/__test-hospitals/preferred"
    />
  );
}

export function DevHospitalFinderHarness() {
  return (
    <HospitalFinderPage
      recordsSource={DEV_TEST_HOSPITAL_RECORDS}
      preferredRoutePath="/__test-hospitals/preferred"
      detailsPathPrefix="/__test-hospital-details"
    />
  );
}

export function DevPreferredHospitalsHarness() {
  return (
    <PreferredHospitalsPage
      recordsSource={DEV_TEST_HOSPITAL_RECORDS}
      searchRoutePath="/__test-hospitals"
      detailsPathPrefix="/__test-hospital-details"
    />
  );
}
