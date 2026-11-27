import type { Hospital, HospitalLocationReference } from './hospitalModel';

/**
 * Demonstration-only State -> District -> 6-digit PIN reference table for Phase 4.1.
 * Internally consistent geographic relationships aligned with existing CareNest demo states.
 * Not an exhaustive national postal directory.
 */
export const DEMO_HOSPITAL_LOCATIONS: readonly HospitalLocationReference[] = [
  {
    state: 'Delhi',
    stateHi: 'दिल्ली',
    districts: [
      {
        district: 'Central Delhi',
        districtHi: 'मध्य दिल्ली',
        pinCodes: ['110002', '110005'],
      },
      {
        district: 'New Delhi',
        districtHi: 'नई दिल्ली',
        pinCodes: ['110001', '110029'],
      },
      {
        district: 'South Delhi',
        districtHi: 'दक्षिणी दिल्ली',
        pinCodes: ['110017', '110024'],
      },
    ],
  },
  {
    state: 'Karnataka',
    stateHi: 'कर्नाटक',
    districts: [
      {
        district: 'Bengaluru Urban',
        districtHi: 'बेंगलुरु शहरी',
        pinCodes: ['560001', '560034'],
      },
      {
        district: 'Mysuru',
        districtHi: 'मैसूरु',
        pinCodes: ['570001', '570009'],
      },
    ],
  },
  {
    state: 'Maharashtra',
    stateHi: 'महाराष्ट्र',
    districts: [
      {
        district: 'Mumbai Suburban',
        districtHi: 'मुंबई उपनगर',
        pinCodes: ['400050', '400053'],
      },
      {
        district: 'Pune',
        districtHi: 'पुणे',
        pinCodes: ['411001', '411004'],
      },
    ],
  },
  {
    state: 'Rajasthan',
    stateHi: 'राजस्थान',
    districts: [
      {
        district: 'Jaipur',
        districtHi: 'जयपुर',
        pinCodes: ['302001', '302015'],
      },
    ],
  },
  {
    state: 'Tamil Nadu',
    stateHi: 'तमिलनाडु',
    districts: [
      {
        district: 'Chennai',
        districtHi: 'चेन्नई',
        pinCodes: ['600001', '600020'],
      },
    ],
  },
  {
    state: 'Uttar Pradesh',
    stateHi: 'उत्तर प्रदेश',
    districts: [
      {
        district: 'Lucknow',
        districtHi: 'लखनऊ',
        pinCodes: ['226001', '226010'],
      },
    ],
  },
] as const;

const DEMO_FIXTURE_PENDING_DETAILS = {
  recordKind: 'demo_fixture',
  isDemoRecord: true,
  verificationSummary:
    'Demonstration-only fixture (not a genuinely verified real-world hospital). Listing does not imply insurer-network approval or cashless availability.',
  verificationSummaryHi:
    'केवल प्रदर्शन फ़िक्स्चर (वास्तविक सत्यापित अस्पताल नहीं)। सूचीबद्ध होने का अर्थ बीमाकर्ता-नेटवर्क स्वीकृति या कैशलेस सुविधा की उपलब्धता नहीं है।',
  insurerNetworkClaimed: false,
  cashlessClaimed: false,
} as const;

const DEMO_FIXTURE_REJECTED_DETAILS = {
  recordKind: 'demo_fixture',
  isDemoRecord: true,
  verificationSummary:
    'Demonstration-only rejected fixture. Must remain excluded from both public verified results and demo previews.',
  verificationSummaryHi:
    'केवल प्रदर्शन अस्वीकृत फ़िक्स्चर। इसे सार्वजनिक सत्यापित परिणामों और डेमो प्रीव्यू दोनों से बाहर रखा जाना चाहिए।',
  insurerNetworkClaimed: false,
  cashlessClaimed: false,
} as const;

/**
 * Authoritative public source of genuine verified hospital records.
 *
 * Intentionally empty in frontend-only mode: CareNest never fabricates real-world
 * hospitals, verification evidence, phone numbers, or coordinates.
 * Future backend integration may populate this with genuinely verified records only.
 */
export const PUBLIC_VERIFIED_HOSPITALS_SOURCE: readonly Hospital[] = [] as const;

/**
 * Isolated demonstration-only fixtures retained strictly for future UI layout/state development.
 *
 * IMPORTANT:
 * - Every entry is explicitly classified as `recordKind: 'demo_fixture'` with `isDemoRecord: true`.
 * - No fictional demo hospital is ever marked `verificationStatus: 'verified'`.
 * - Public verified visibility utilities (`filterPublicVerifiedHospitals`, `getPublicHospitalById`)
 *   strictly exclude all `demo_fixture` records so fictional hospitals can NEVER appear as genuinely verified.
 * - Phone numbers, coordinates, ratings, and reviews are intentionally omitted.
 */
export const DEMO_HOSPITAL_FIXTURES: readonly Hospital[] = [
  {
    id: 'hosp-demo-dl-001',
    name: 'CareNest Demo General Hospital — Central Delhi',
    address: 'Plot 14, Demonstration Civic Block, Central Delhi',
    state: 'Delhi',
    district: 'Central Delhi',
    pinCode: '110002',
    verificationStatus: 'pending',
    verifiedDetails: DEMO_FIXTURE_PENDING_DETAILS,
  },
  {
    id: 'hosp-demo-dl-002',
    name: 'CareNest Demo Community Care Centre — New Delhi',
    address: 'Block B, Demonstration Health Enclave, New Delhi',
    state: 'Delhi',
    district: 'New Delhi',
    pinCode: '110001',
    verificationStatus: 'pending',
    verifiedDetails: DEMO_FIXTURE_PENDING_DETAILS,
  },
  {
    id: 'hosp-demo-ka-001',
    name: 'CareNest Demo Multispecialty Clinic — Bengaluru Urban',
    address: 'No. 28, Demonstration Residency Road, Bengaluru Urban',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    pinCode: '560001',
    verificationStatus: 'pending',
    verifiedDetails: DEMO_FIXTURE_PENDING_DETAILS,
  },
  {
    id: 'hosp-demo-mh-001',
    name: 'CareNest Demo Care Hospital — Pune',
    address: 'Sector 4, Demonstration Medical Square, Pune',
    state: 'Maharashtra',
    district: 'Pune',
    pinCode: '411001',
    verificationStatus: 'pending',
    verifiedDetails: DEMO_FIXTURE_PENDING_DETAILS,
  },
  {
    id: 'hosp-demo-rj-001',
    name: 'CareNest Demo Medical Centre — Jaipur',
    address: 'Lane 7, Demonstration Health Park, Jaipur',
    state: 'Rajasthan',
    district: 'Jaipur',
    pinCode: '302001',
    verificationStatus: 'pending',
    verifiedDetails: DEMO_FIXTURE_PENDING_DETAILS,
  },
  {
    id: 'hosp-demo-tn-001',
    name: 'CareNest Demo Health Facility — Chennai',
    address: 'No. 19, Demonstration Avenue, Chennai',
    state: 'Tamil Nadu',
    district: 'Chennai',
    pinCode: '600001',
    verificationStatus: 'pending',
    verifiedDetails: DEMO_FIXTURE_PENDING_DETAILS,
  },
  {
    id: 'hosp-demo-up-001',
    name: 'CareNest Demo District Care Hospital — Lucknow',
    address: 'Plot 9, Demonstration Gomti Block, Lucknow',
    state: 'Uttar Pradesh',
    district: 'Lucknow',
    pinCode: '226001',
    verificationStatus: 'pending',
    verifiedDetails: DEMO_FIXTURE_PENDING_DETAILS,
  },
  {
    id: 'hosp-demo-rejected-001',
    name: 'CareNest Demo Rejected Submission — Mumbai Suburban',
    address: 'Plot 3, Demonstration Unverified Wing, Mumbai Suburban',
    state: 'Maharashtra',
    district: 'Mumbai Suburban',
    pinCode: '400050',
    verificationStatus: 'rejected',
    verifiedDetails: DEMO_FIXTURE_REJECTED_DETAILS,
  },
] as const;
