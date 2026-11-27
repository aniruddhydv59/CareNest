import type { Hospital, HospitalLocationReference } from './hospitalModel';
import {
  DEMO_HOSPITAL_LOCATIONS,
  PUBLIC_VERIFIED_HOSPITALS_SOURCE,
} from './mockHospitals';
import { filterPublicVerifiedHospitals, isValidPinCode } from './hospitalValidation';

export interface HospitalSearchFilters {
  readonly query: string;
  readonly state: string;
  readonly district: string;
  readonly pinCode: string;
}

export const INITIAL_HOSPITAL_SEARCH_FILTERS: HospitalSearchFilters = {
  query: '',
  state: '',
  district: '',
  pinCode: '',
};

export interface HospitalFilterOption {
  readonly value: string;
  readonly labelEn: string;
  readonly labelHi: string;
}

export interface HospitalPinFilterValidation {
  readonly isValid: boolean;
  readonly error: 'invalid_pin_format' | null;
}

export type HospitalSearchViewState =
  | 'no_verified_hospitals'
  | 'invalid_pin'
  | 'results'
  | 'no_matches';

export interface HospitalSearchResult {
  readonly totalVerifiedAvailable: number;
  readonly hospitals: readonly Hospital[];
  readonly pinValidation: HospitalPinFilterValidation;
  readonly hasActiveFilters: boolean;
  readonly viewState: HospitalSearchViewState;
}

function resolveStateLabelHi(
  stateName: string,
  reference: readonly HospitalLocationReference[],
): string {
  const normalized = stateName.trim().toLowerCase();
  const match = reference.find((entry) => entry.state.trim().toLowerCase() === normalized);
  return match ? match.stateHi : stateName;
}

function resolveDistrictLabelHi(
  stateName: string,
  districtName: string,
  reference: readonly HospitalLocationReference[],
): string {
  const normalizedState = stateName.trim().toLowerCase();
  const normalizedDistrict = districtName.trim().toLowerCase();
  const stateEntry = reference.find(
    (entry) => entry.state.trim().toLowerCase() === normalizedState,
  );
  const districtEntry = stateEntry?.districts.find(
    (d) => d.district.trim().toLowerCase() === normalizedDistrict,
  );
  return districtEntry ? districtEntry.districtHi : districtName;
}

/**
 * Derives unique State filter options EXCLUSIVELY from eligible genuine verified hospital records.
 * Never exposes demo-only geography when `PUBLIC_VERIFIED_HOSPITALS_SOURCE` is empty.
 */
export function getAvailableHospitalStates(
  rawRecords: readonly unknown[] = PUBLIC_VERIFIED_HOSPITALS_SOURCE,
  reference: readonly HospitalLocationReference[] = DEMO_HOSPITAL_LOCATIONS,
): readonly HospitalFilterOption[] {
  const verified = filterPublicVerifiedHospitals(rawRecords, reference);
  const byKey = new Map<string, HospitalFilterOption>();

  for (const hospital of verified) {
    const trimmed = hospital.state.trim();
    const key = trimmed.toLowerCase();
    if (!byKey.has(key)) {
      byKey.set(key, {
        value: trimmed,
        labelEn: trimmed,
        labelHi: resolveStateLabelHi(trimmed, reference),
      });
    }
  }

  return Array.from(byKey.values()).sort((a, b) => a.labelEn.localeCompare(b.labelEn));
}

/**
 * Derives unique District filter options for the selected State EXCLUSIVELY from eligible
 * genuine verified hospital records. Returns [] if no verified hospitals exist for that State.
 */
export function getDistrictsForHospitalState(
  state: string,
  rawRecords: readonly unknown[] = PUBLIC_VERIFIED_HOSPITALS_SOURCE,
  reference: readonly HospitalLocationReference[] = DEMO_HOSPITAL_LOCATIONS,
): readonly HospitalFilterOption[] {
  const normalizedState = state.trim().toLowerCase();
  if (!normalizedState) {
    return [];
  }

  const verified = filterPublicVerifiedHospitals(rawRecords, reference);
  const byKey = new Map<string, HospitalFilterOption>();

  for (const hospital of verified) {
    if (hospital.state.trim().toLowerCase() !== normalizedState) {
      continue;
    }
    const trimmedDistrict = hospital.district.trim();
    const key = trimmedDistrict.toLowerCase();
    if (!byKey.has(key)) {
      byKey.set(key, {
        value: trimmedDistrict,
        labelEn: trimmedDistrict,
        labelHi: resolveDistrictLabelHi(hospital.state, trimmedDistrict, reference),
      });
    }
  }

  return Array.from(byKey.values()).sort((a, b) => a.labelEn.localeCompare(b.labelEn));
}

/**
 * Updates the selected State and automatically resets an incompatible District
 * based on the eligible genuine verified records for the newly chosen State.
 */
export function applyHospitalStateFilterChange(
  current: HospitalSearchFilters,
  nextState: string,
  rawRecords: readonly unknown[] = PUBLIC_VERIFIED_HOSPITALS_SOURCE,
  reference: readonly HospitalLocationReference[] = DEMO_HOSPITAL_LOCATIONS,
): HospitalSearchFilters {
  const validDistricts = getDistrictsForHospitalState(nextState, rawRecords, reference);
  const currentDistrictNormalized = current.district.trim().toLowerCase();
  const stillCompatible =
    currentDistrictNormalized.length > 0 &&
    validDistricts.some((d) => d.value.trim().toLowerCase() === currentDistrictNormalized);

  return {
    ...current,
    state: nextState,
    district: stillCompatible ? current.district : '',
  };
}

/**
 * Validates the PIN filter input strictly without silently coercing malformed input.
 * Empty string means the PIN filter is inactive (valid).
 */
export function validateHospitalPinFilter(pinCode: string): HospitalPinFilterValidation {
  if (pinCode.length === 0) {
    return { isValid: true, error: null };
  }
  if (!isValidPinCode(pinCode)) {
    return { isValid: false, error: 'invalid_pin_format' };
  }
  return { isValid: true, error: null };
}

/**
 * Returns true if any search or filter control has a non-empty value.
 */
export function hasActiveHospitalFilters(filters: HospitalSearchFilters): boolean {
  return (
    filters.query.trim().length > 0 ||
    filters.state.trim().length > 0 ||
    filters.district.trim().length > 0 ||
    filters.pinCode.length > 0
  );
}

/**
 * Resets all search and filter controls to their clean initial state.
 */
export function resetHospitalSearchFilters(): HospitalSearchFilters {
  return { ...INITIAL_HOSPITAL_SEARCH_FILTERS };
}

/**
 * Searches and filters ONLY genuinely verified public hospital records.
 *
 * Data integrity guarantees:
 * - Always passes candidate records through `filterPublicVerifiedHospitals()`.
 * - Fictional demo fixtures, pending records, rejected records, and malformed records
 *   are strictly excluded before any search or filter runs.
 * - Defaults to `PUBLIC_VERIFIED_HOSPITALS_SOURCE` (empty in frontend-only mode).
 */
export function searchPublicHospitals(
  filters: HospitalSearchFilters,
  rawRecords: readonly unknown[] = PUBLIC_VERIFIED_HOSPITALS_SOURCE,
  reference: readonly HospitalLocationReference[] = DEMO_HOSPITAL_LOCATIONS,
): HospitalSearchResult {
  const verifiedPool = filterPublicVerifiedHospitals(rawRecords, reference);
  const activeFilters = hasActiveHospitalFilters(filters);
  const pinValidation = validateHospitalPinFilter(filters.pinCode);

  if (!pinValidation.isValid) {
    return {
      totalVerifiedAvailable: verifiedPool.length,
      hospitals: [],
      pinValidation,
      hasActiveFilters: activeFilters,
      viewState: 'invalid_pin',
    };
  }

  if (verifiedPool.length === 0) {
    return {
      totalVerifiedAvailable: 0,
      hospitals: [],
      pinValidation,
      hasActiveFilters: activeFilters,
      viewState: 'no_verified_hospitals',
    };
  }

  const normalizedQuery = filters.query.trim().toLowerCase();
  const normalizedState = filters.state.trim().toLowerCase();
  const normalizedDistrict = filters.district.trim().toLowerCase();
  const exactPin = filters.pinCode;

  const filtered = verifiedPool.filter((hospital) => {
    if (normalizedQuery && !hospital.name.toLowerCase().includes(normalizedQuery)) {
      return false;
    }
    if (normalizedState && hospital.state.trim().toLowerCase() !== normalizedState) {
      return false;
    }
    if (normalizedDistrict && hospital.district.trim().toLowerCase() !== normalizedDistrict) {
      return false;
    }
    if (exactPin && hospital.pinCode !== exactPin) {
      return false;
    }
    return true;
  });

  return {
    totalVerifiedAvailable: verifiedPool.length,
    hospitals: filtered,
    pinValidation,
    hasActiveFilters: activeFilters,
    viewState: filtered.length > 0 ? 'results' : 'no_matches',
  };
}
