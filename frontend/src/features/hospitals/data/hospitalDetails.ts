import type { Hospital, HospitalLocationReference } from './hospitalModel';
import {
  DEMO_HOSPITAL_LOCATIONS,
  PUBLIC_VERIFIED_HOSPITALS_SOURCE,
} from './mockHospitals';
import {
  getPublicHospitalById,
  hasValidHospitalCoordinates,
} from './hospitalValidation';

const SAFE_PHONE_CHARS_REGEX = /^[+0-9()\s-]+$/;

export type HospitalDetailsResolution =
  | {
      readonly status: 'found';
      readonly hospital: Hospital;
      readonly telHref: string | null;
      readonly directionsUrl: string | null;
      readonly mapEmbedUrl: string | null;
    }
  | {
      readonly status: 'unavailable';
    };

/**
 * Constructs a safe `tel:` href only when a genuine, dialable phone string is present.
 * Returns null for missing, empty, or malformed phone strings without inventing numbers.
 */
export function buildSafeTelHref(phone: string | undefined): string | null {
  if (typeof phone !== 'string') {
    return null;
  }
  const trimmed = phone.trim();
  if (!trimmed || !SAFE_PHONE_CHARS_REGEX.test(trimmed)) {
    return null;
  }
  const hasLeadingPlus = trimmed.startsWith('+');
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length < 7 || digitsOnly.length > 15) {
    return null;
  }
  return `tel:${hasLeadingPlus ? '+' : ''}${digitsOnly}`;
}

/**
 * Constructs a safe Google Maps directions URL strictly from validated finite coordinates.
 * Never infers or fabricates coordinates from an address.
 */
export function buildGoogleMapsDirectionsUrl(
  latitude: number | undefined,
  longitude: number | undefined,
): string | null {
  if (!hasValidHospitalCoordinates({ latitude, longitude })) {
    return null;
  }
  const destination = encodeURIComponent(`${latitude},${longitude}`);
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
}

/**
 * Constructs a free, API-key-free OpenStreetMap embed URL strictly from validated coordinates.
 * Returns null when coordinates are missing, partial, or invalid.
 */
export function buildOpenStreetMapEmbedUrl(
  latitude: number | undefined,
  longitude: number | undefined,
): string | null {
  if (
    !hasValidHospitalCoordinates({ latitude, longitude }) ||
    latitude === undefined ||
    longitude === undefined
  ) {
    return null;
  }
  const delta = 0.01;
  const minLng = Math.max(-180, longitude - delta).toFixed(6);
  const minLat = Math.max(-90, latitude - delta).toFixed(6);
  const maxLng = Math.min(180, longitude + delta).toFixed(6);
  const maxLat = Math.min(90, latitude + delta).toFixed(6);
  const bbox = encodeURIComponent(`${minLng},${minLat},${maxLng},${maxLat}`);
  const marker = encodeURIComponent(`${latitude},${longitude}`);
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${marker}`;
}

/**
 * Resolves public hospital details strictly through Phase 4.1 `getPublicHospitalById()`.
 * Demo fixtures, pending records, rejected records, malformed records, inconsistent locations,
 * unknown IDs, and empty public sources all resolve uniformly to `{ status: 'unavailable' }`
 * without exposing internal validation details.
 */
export function resolvePublicHospitalDetails(
  hospitalId: unknown,
  rawRecords: readonly unknown[] = PUBLIC_VERIFIED_HOSPITALS_SOURCE,
  reference: readonly HospitalLocationReference[] = DEMO_HOSPITAL_LOCATIONS,
): HospitalDetailsResolution {
  const hospital = getPublicHospitalById(hospitalId, rawRecords, reference);
  if (!hospital) {
    return { status: 'unavailable' };
  }

  return {
    status: 'found',
    hospital,
    telHref: buildSafeTelHref(hospital.phone),
    directionsUrl: buildGoogleMapsDirectionsUrl(hospital.latitude, hospital.longitude),
    mapEmbedUrl: buildOpenStreetMapEmbedUrl(hospital.latitude, hospital.longitude),
  };
}
