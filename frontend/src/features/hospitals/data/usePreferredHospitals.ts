import { useCallback, useMemo, useState } from 'react';
import { useCitizenSession } from '@/context';
import { PUBLIC_VERIFIED_HOSPITALS_SOURCE } from './mockHospitals';
import {
  loadVerifiedPreferredHospitals,
  removePreferredHospital,
  savePreferredHospital,
  type PreferredHospitalsStorageError,
} from './preferredHospitals';
import type { Hospital } from './hospitalModel';

export type PreferredHospitalFeedback =
  | { readonly kind: 'saved'; readonly hospitalId: string }
  | { readonly kind: 'removed'; readonly hospitalId: string }
  | { readonly kind: 'ineligible' }
  | { readonly kind: 'storage_error' }
  | null;

export interface UsePreferredHospitalsResult {
  readonly canManagePreferred: boolean;
  readonly hospitals: readonly Hospital[];
  readonly savedIds: readonly string[];
  readonly storageError: PreferredHospitalsStorageError | null;
  readonly feedback: PreferredHospitalFeedback;
  readonly isHospitalSaved: (hospitalId: string) => boolean;
  readonly togglePreferredHospital: (hospitalId: string) => void;
  readonly removeHospital: (hospitalId: string) => void;
  readonly clearFeedback: () => void;
}

/**
 * Reactive React hook managing session-scoped preferred hospitals (Phase 4.4).
 * Strictly revalidates saved IDs against `recordsSource` via Phase 4.1 public verification
 * safeguards and disables persistence when the citizen demo session is not active.
 */
export function usePreferredHospitals(
  recordsSource: readonly unknown[] = PUBLIC_VERIFIED_HOSPITALS_SOURCE,
): UsePreferredHospitalsResult {
  const { sessionStatus } = useCitizenSession();
  const canManagePreferred = sessionStatus === 'active';

  const [revision, setRevision] = useState(0);
  const [feedback, setFeedback] = useState<PreferredHospitalFeedback>(null);

  const loaded = useMemo(() => {
    void revision;
    if (!canManagePreferred) {
      return {
        hospitals: [] as readonly Hospital[],
        savedIds: [] as readonly string[],
        removedStaleCount: 0,
        storageError: null as PreferredHospitalsStorageError | null,
      };
    }
    return loadVerifiedPreferredHospitals(recordsSource);
  }, [canManagePreferred, recordsSource, revision]);

  const savedIdSet = useMemo(() => new Set(loaded.savedIds), [loaded.savedIds]);

  const isHospitalSaved = useCallback(
    (hospitalId: string) => savedIdSet.has(hospitalId),
    [savedIdSet],
  );

  const togglePreferredHospital = useCallback(
    (hospitalId: string) => {
      if (!canManagePreferred) {
        return;
      }
      if (savedIdSet.has(hospitalId)) {
        const res = removePreferredHospital(hospitalId, recordsSource);
        setRevision((prev) => prev + 1);
        setFeedback(res.ok ? { kind: 'removed', hospitalId } : { kind: 'storage_error' });
        return;
      }

      const res = savePreferredHospital(hospitalId, recordsSource);
      setRevision((prev) => prev + 1);
      if (res.ok) {
        setFeedback({ kind: 'saved', hospitalId });
      } else if (res.reason === 'ineligible_hospital') {
        setFeedback({ kind: 'ineligible' });
      } else {
        setFeedback({ kind: 'storage_error' });
      }
    },
    [canManagePreferred, savedIdSet, recordsSource],
  );

  const removeHospital = useCallback(
    (hospitalId: string) => {
      if (!canManagePreferred) {
        return;
      }
      const res = removePreferredHospital(hospitalId, recordsSource);
      setRevision((prev) => prev + 1);
      setFeedback(res.ok ? { kind: 'removed', hospitalId } : { kind: 'storage_error' });
    },
    [canManagePreferred, recordsSource],
  );

  const clearFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  return {
    canManagePreferred,
    hospitals: loaded.hospitals,
    savedIds: loaded.savedIds,
    storageError: loaded.storageError,
    feedback: canManagePreferred ? feedback : null,
    isHospitalSaved,
    togglePreferredHospital,
    removeHospital,
    clearFeedback,
  };
}
