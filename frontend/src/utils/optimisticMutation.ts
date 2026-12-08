export interface OptimisticMutationConfig<TSnapshot, TResult> {
  /** Capture current state before applying the optimistic update */
  captureSnapshot: () => TSnapshot;
  /** Apply the optimistic UI update immediately before awaiting the server */
  applyOptimistic: () => void;
  /** Execute the async server request */
  commit: () => Promise<TResult>;
  /** Determine whether the server result succeeded (defaults to `{ success: true }`) */
  isSuccess?: (result: TResult) => boolean;
  /** Reconcile UI state with the authoritative server response on success */
  onSuccess?: (result: TResult, snapshot: TSnapshot) => void;
  /** Restore state from snapshot and show a visible rollback error message */
  rollback: (snapshot: TSnapshot, errorMessage: string) => void;
  /** Extract a user-friendly error message from a failed result or thrown error */
  getErrorMessage?: (resultOrError: unknown) => string;
}

export interface OptimisticMutationOutcome<TResult> {
  readonly ok: boolean;
  readonly rolledBack: boolean;
  readonly result?: TResult;
  readonly errorMessage?: string;
}

function defaultIsSuccess(result: unknown): boolean {
  if (result && typeof result === 'object' && 'success' in result) {
    return Boolean((result as { success?: unknown }).success);
  }
  return true;
}

function defaultGetErrorMessage(resultOrError: unknown): string {
  if (resultOrError instanceof Error && resultOrError.message) {
    return resultOrError.message;
  }
  if (resultOrError && typeof resultOrError === 'object') {
    const record = resultOrError as { error?: unknown; message?: unknown };
    if (typeof record.error === 'string' && record.error.trim()) {
      return record.error;
    }
    if (typeof record.message === 'string' && record.message.trim()) {
      return record.message;
    }
  }
  return 'Request failed. Changes were rolled back to the previous state.';
}

/**
 * Executes an optimistic UI mutation:
 * 1. Captures a rollback snapshot
 * 2. Applies the optimistic state immediately
 * 3. Awaits the server request and reconciles on success, or rolls back on failure
 */
export async function runOptimisticMutation<TSnapshot, TResult>(
  config: OptimisticMutationConfig<TSnapshot, TResult>,
): Promise<OptimisticMutationOutcome<TResult>> {
  const snapshot = config.captureSnapshot();
  config.applyOptimistic();

  const checkSuccess = config.isSuccess ?? defaultIsSuccess;
  const extractError = config.getErrorMessage ?? defaultGetErrorMessage;

  try {
    const result = await config.commit();
    if (!checkSuccess(result)) {
      const errorMessage = extractError(result);
      config.rollback(snapshot, errorMessage);
      return { ok: false, rolledBack: true, result, errorMessage };
    }

    config.onSuccess?.(result, snapshot);
    return { ok: true, rolledBack: false, result };
  } catch (err) {
    const errorMessage = extractError(err);
    config.rollback(snapshot, errorMessage);
    return { ok: false, rolledBack: true, errorMessage };
  }
}
