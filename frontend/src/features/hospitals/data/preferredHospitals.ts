import type { Hospital, HospitalLocationReference } from './hospitalModel';
import {
  DEMO_HOSPITAL_LOCATIONS,
  PUBLIC_VERIFIED_HOSPITALS_SOURCE,
} from './mockHospitals';
import { getPublicHospitalById } from './hospitalValidation';

export const PREFERRED_HOSPITALS_STORAGE_KEY = 'carenest_demo_preferred_hospitals';

export interface PreferredHospitalsStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type PreferredHospitalsStorageError = 'storage_unavailable' | 'storage_corrupted';

export interface PreferredHospitalsLoadResult {
  readonly hospitals: readonly Hospital[];
  readonly savedIds: readonly string[];
  readonly removedStaleCount: number;
  readonly storageError: PreferredHospitalsStorageError | null;
}

export type PreferredHospitalsMutationResult =
  | {
      readonly ok: true;
      readonly action: 'saved' | 'already_saved' | 'removed';
      readonly hospitals: readonly Hospital[];
      readonly savedIds: readonly string[];
    }
  | {
      readonly ok: false;
      readonly reason: 'ineligible_hospital' | 'storage_unavailable';
      readonly hospitals: readonly Hospital[];
      readonly savedIds: readonly string[];
    };

function resolveDefaultStorage(): PreferredHospitalsStorageLike | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function readRawIds(
  storage: PreferredHospitalsStorageLike | null,
): {
  readonly ids: readonly string[];
  readonly storageError: PreferredHospitalsStorageError | null;
} {
  if (!storage) {
    return { ids: [], storageError: 'storage_unavailable' };
  }

  let raw: string | null;
  try {
    raw = storage.getItem(PREFERRED_HOSPITALS_STORAGE_KEY);
  } catch {
    return { ids: [], storageError: 'storage_unavailable' };
  }

  if (raw === null) {
    return { ids: [], storageError: null };
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray((parsed as Record<string, unknown>).ids)
    ) {
      try {
        storage.removeItem(PREFERRED_HOSPITALS_STORAGE_KEY);
      } catch {
        // Ignore secondary cleanup failure.
      }
      return { ids: [], storageError: 'storage_corrupted' };
    }

    const rawList = (parsed as { ids: unknown[] }).ids;
    const deduped: string[] = [];
    const seen = new Set<string>();
    for (const item of rawList) {
      if (typeof item !== 'string') {
        continue;
      }
      const trimmed = item.trim();
      if (trimmed.length > 0 && !seen.has(trimmed)) {
        seen.add(trimmed);
        deduped.push(trimmed);
      }
    }
    return { ids: deduped, storageError: null };
  } catch {
    try {
      storage.removeItem(PREFERRED_HOSPITALS_STORAGE_KEY);
    } catch {
      // Ignore secondary cleanup failure.
    }
    return { ids: [], storageError: 'storage_corrupted' };
  }
}

function writeIds(
  ids: readonly string[],
  storage: PreferredHospitalsStorageLike | null,
): boolean {
  if (!storage) {
    return false;
  }
  try {
    // Store ONLY hospital IDs — never full hospital records or personal information.
    storage.setItem(PREFERRED_HOSPITALS_STORAGE_KEY, JSON.stringify({ ids }));
    return true;
  } catch {
    return false;
  }
}

/**
 * Clears all preferred hospital IDs for the current demo citizen session.
 * Invoked on explicit logout and simulated session expiry to prevent cross-user leakage.
 */
export function clearPreferredHospitalIds(
  storage: PreferredHospitalsStorageLike | null = resolveDefaultStorage(),
): void {
  if (!storage) {
    return;
  }
  try {
    storage.removeItem(PREFERRED_HOSPITALS_STORAGE_KEY);
  } catch {
    // Ignore storage unavailability during cleanup.
  }
}

/**
 * Loads preferred hospitals by revalidating every stored ID through Phase 4.1
 * `getPublicHospitalById()`. Stale, demo, pending, rejected, unknown, or malformed IDs
 * are excluded and pruned safely from session storage.
 */
export function loadVerifiedPreferredHospitals(
  rawRecords: readonly unknown[] = PUBLIC_VERIFIED_HOSPITALS_SOURCE,
  storage: PreferredHospitalsStorageLike | null = resolveDefaultStorage(),
  reference: readonly HospitalLocationReference[] = DEMO_HOSPITAL_LOCATIONS,
): PreferredHospitalsLoadResult {
  const { ids: rawIds, storageError } = readRawIds(storage);

  const validHospitals: Hospital[] = [];
  const validIds: string[] = [];

  for (const id of rawIds) {
    const verified = getPublicHospitalById(id, rawRecords, reference);
    if (verified) {
      validHospitals.push(verified);
      validIds.push(verified.id);
    }
  }

  const removedStaleCount = rawIds.length - validIds.length;
  if (removedStaleCount > 0 && storage) {
    writeIds(validIds, storage);
  }

  return {
    hospitals: validHospitals,
    savedIds: validIds,
    removedStaleCount,
    storageError,
  };
}

/**
 * Saves an eligible genuine verified hospital ID for the current demo session.
 * Rejects demo fixtures, pending/rejected/malformed/unknown IDs, prevents duplicates,
 * and never claims success if storage fails.
 */
export function savePreferredHospital(
  hospitalId: unknown,
  rawRecords: readonly unknown[] = PUBLIC_VERIFIED_HOSPITALS_SOURCE,
  storage: PreferredHospitalsStorageLike | null = resolveDefaultStorage(),
  reference: readonly HospitalLocationReference[] = DEMO_HOSPITAL_LOCATIONS,
): PreferredHospitalsMutationResult {
  const current = loadVerifiedPreferredHospitals(rawRecords, storage, reference);
  const verified = getPublicHospitalById(hospitalId, rawRecords, reference);

  if (!verified) {
    return {
      ok: false,
      reason: 'ineligible_hospital',
      hospitals: current.hospitals,
      savedIds: current.savedIds,
    };
  }

  if (current.savedIds.includes(verified.id)) {
    return {
      ok: true,
      action: 'already_saved',
      hospitals: current.hospitals,
      savedIds: current.savedIds,
    };
  }

  const nextIds = [...current.savedIds, verified.id];
  const persisted = writeIds(nextIds, storage);
  if (!persisted) {
    return {
      ok: false,
      reason: 'storage_unavailable',
      hospitals: current.hospitals,
      savedIds: current.savedIds,
    };
  }

  return {
    ok: true,
    action: 'saved',
    hospitals: [...current.hospitals, verified],
    savedIds: nextIds,
  };
}

/**
 * Removes a saved hospital ID from the current demo session's preferred list.
 */
export function removePreferredHospital(
  hospitalId: string,
  rawRecords: readonly unknown[] = PUBLIC_VERIFIED_HOSPITALS_SOURCE,
  storage: PreferredHospitalsStorageLike | null = resolveDefaultStorage(),
  reference: readonly HospitalLocationReference[] = DEMO_HOSPITAL_LOCATIONS,
): PreferredHospitalsMutationResult {
  const current = loadVerifiedPreferredHospitals(rawRecords, storage, reference);
  const trimmed = hospitalId.trim();
  const nextIds = current.savedIds.filter((id) => id !== trimmed);
  const nextHospitals = current.hospitals.filter((h) => h.id !== trimmed);

  const persisted = writeIds(nextIds, storage);
  if (!persisted) {
    return {
      ok: false,
      reason: 'storage_unavailable',
      hospitals: current.hospitals,
      savedIds: current.savedIds,
    };
  }

  return {
    ok: true,
    action: 'removed',
    hospitals: nextHospitals,
    savedIds: nextIds,
  };
}
