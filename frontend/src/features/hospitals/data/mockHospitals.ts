import type { Hospital, HospitalLocationReference } from './hospitalModel';

/**
 * Demonstration-only State -> District -> 6-digit PIN reference table for Phase 4.1.
 * Internally consistent geographic relationships aligned with existing Swasth Bharat Yojna demo states.
 * Not an exhaustive national postal directory.
 */
export const HOSPITAL_LOCATIONS: readonly HospitalLocationReference[] = [
  {
    state: 'Delhi',
    stateHi: 'दिल्ली',
    districts: [
      {
        district: 'Central Delhi',
        districtHi: 'मध्य दिल्ली',
        pinCodes: ['110001', '110002', '110005'],
      },
      {
        district: 'New Delhi',
        districtHi: 'नई दिल्ली',
        pinCodes: ['110001', '110029'],
      },
      {
        district: 'South Delhi',
        districtHi: 'दक्षिणी दिल्ली',
        pinCodes: ['110017', '110024', '110029'],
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
        pinCodes: ['560001', '560002', '560029', '560034'],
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
        district: 'Mumbai',
        districtHi: 'मुंबई',
        pinCodes: ['400012'],
      },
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
        pinCodes: ['302001', '302004', '302015'],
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
        pinCodes: ['600001', '600003', '600020'],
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
        pinCodes: ['226001', '226003', '226010', '226014'],
      },
    ],
  },
] as const;

const FIXTURE_PENDING_DETAILS = {
  recordKind: 'demo_fixture',
  isDemoRecord: true,
  verificationSummary:
    '-only fixture (not a genuinely verified real-world hospital) . Listing does not imply insurer-network approval or cashless availability.',
  verificationSummaryHi:
    'केवल प्रदर्शन फ़िक्स्चर (वास्तविक सत्यापित अस्पताल नहीं)। सूचीबद्ध होने का अर्थ बीमाकर्ता-नेटवर्क स्वीकृति या कैशलेस सुविधा की उपलब्धता नहीं है।',
  insurerNetworkClaimed: false,
  cashlessClaimed: false,
} as const;

const FIXTURE_REJECTED_DETAILS = {
  recordKind: 'demo_fixture',
  isDemoRecord: true,
  verificationSummary:
    '-only rejected fixture. Must remain excluded from both public verified results and previews.',
  verificationSummaryHi:
    'केवल प्रदर्शन अस्वीकृत फ़िक्स्चर। इसे सार्वजनिक सत्यापित परिणामों और प्रीव्यू दोनों से बाहर रखा जाना चाहिए।',
  insurerNetworkClaimed: false,
  cashlessClaimed: false,
} as const;

/**
 * Authoritative public source of genuine verified hospital records.
 *
 * Intentionally empty in frontend-only mode: Swasth Bharat Yojna never fabricates real-world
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
export const HOSPITAL_FIXTURES: readonly Hospital[] = [
  {
    id: 'hosp-demo-dl-001',
    name: 'Swasth Bharat Yojna General Hospital Central Delhi',
    address: 'Plot 14, Civic Block, Central Delhi',
    state: 'Delhi',
    district: 'Central Delhi',
    pinCode: '110002',
    verificationStatus: 'pending',
    verifiedDetails: FIXTURE_PENDING_DETAILS,
  },
  {
    id: 'hosp-demo-dl-002',
    name: 'Swasth Bharat Yojna Community Care Centre New Delhi',
    address: 'Block B, Health Enclave, New Delhi',
    state: 'Delhi',
    district: 'New Delhi',
    pinCode: '110001',
    verificationStatus: 'pending',
    verifiedDetails: FIXTURE_PENDING_DETAILS,
  },
  {
    id: 'hosp-demo-ka-001',
    name: 'Swasth Bharat Yojna Multispecialty Clinic Bengaluru Urban',
    address: 'No. 28, Residency Road, Bengaluru Urban',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    pinCode: '560001',
    verificationStatus: 'pending',
    verifiedDetails: FIXTURE_PENDING_DETAILS,
  },
  {
    id: 'hosp-demo-mh-001',
    name: 'Swasth Bharat Yojna Care Hospital Pune',
    address: 'Sector 4, Medical Square, Pune',
    state: 'Maharashtra',
    district: 'Pune',
    pinCode: '411001',
    verificationStatus: 'pending',
    verifiedDetails: FIXTURE_PENDING_DETAILS,
  },
  {
    id: 'hosp-demo-rj-001',
    name: 'Swasth Bharat Yojna Medical Centre Jaipur',
    address: 'Lane 7, Health Park, Jaipur',
    state: 'Rajasthan',
    district: 'Jaipur',
    pinCode: '302001',
    verificationStatus: 'pending',
    verifiedDetails: FIXTURE_PENDING_DETAILS,
  },
  {
    id: 'hosp-demo-tn-001',
    name: 'Swasth Bharat Yojna Health Facility Chennai',
    address: 'No. 19, Avenue, Chennai',
    state: 'Tamil Nadu',
    district: 'Chennai',
    pinCode: '600001',
    verificationStatus: 'pending',
    verifiedDetails: FIXTURE_PENDING_DETAILS,
  },
  {
    id: 'hosp-demo-up-001',
    name: 'Swasth Bharat Yojna District Care Hospital Lucknow',
    address: 'Plot 9, Gomti Block, Lucknow',
    state: 'Uttar Pradesh',
    district: 'Lucknow',
    pinCode: '226001',
    verificationStatus: 'pending',
    verifiedDetails: FIXTURE_PENDING_DETAILS,
  },
  {
    id: 'hosp-demo-rejected-001',
    name: 'Swasth Bharat Yojna Rejected Submission Mumbai Suburban',
    address: 'Plot 3, Unverified Wing, Mumbai Suburban',
    state: 'Maharashtra',
    district: 'Mumbai Suburban',
    pinCode: '400050',
    verificationStatus: 'rejected',
    verifiedDetails: FIXTURE_REJECTED_DETAILS,
  },
] as const;
