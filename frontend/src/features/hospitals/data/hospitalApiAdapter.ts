import type { HospitalItem } from '@/services/api/catalogApi';
import type { Hospital } from './hospitalModel';

/**
 * Extracts hospital items cleanly whether the API payload is wrapped in `{ records }` or returned as an array.
 */
export function extractHospitalRecords(
  data: HospitalItem[] | { records?: HospitalItem[] } | null | undefined,
): HospitalItem[] {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  return Array.isArray(data.records) ? data.records : [];
}

/**
 * Normalizes a live `/hospitals` API item into the frontend `Hospital` domain model.
 */
export function normalizeHospitalApiRecord(item: HospitalItem): Hospital {
  const rawLastVerified = item.lastVerifiedAt ?? item.verifiedDetails?.lastVerifiedAt;
  const normalizedLastVerified =
    typeof rawLastVerified === 'string'
      ? rawLastVerified
      : rawLastVerified
        ? new Date(rawLastVerified).toISOString()
        : undefined;

  return {
    id: item.id || item.slug || item._id || '',
    name: item.name,
    address: item.address,
    state: item.state,
    district: item.district,
    pinCode: item.pinCode,
    phone: item.phone,
    latitude: item.latitude ?? item.coordinates?.latitude,
    longitude: item.longitude ?? item.coordinates?.longitude,
    verificationStatus: item.verificationStatus,
    lastVerifiedAt: normalizedLastVerified,
    verifiedDetails: {
      recordKind: item.verifiedDetails?.recordKind ?? item.recordKind ?? 'real_verified',
      isDemoRecord: item.verifiedDetails?.isDemoRecord ?? false,
      verificationEvidenceRef:
        item.verifiedDetails?.verificationEvidenceRef ?? item.verificationEvidenceRef,
      verificationSummary:
        item.verifiedDetails?.verificationSummary ??
        'Verified public hospital record on Swasth Bharat Yojna directory.',
      verificationSummaryHi:
        item.verifiedDetails?.verificationSummaryHi ??
        'Swasth Bharat Yojna डायरेक्टरी पर सत्यापित सार्वजनिक अस्पताल रिकॉर्ड।',
      insurerNetworkClaimed: false,
      cashlessClaimed: false,
    },
  };
}
