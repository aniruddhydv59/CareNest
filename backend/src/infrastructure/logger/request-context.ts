import { AsyncLocalStorage } from 'async_hooks';

export interface RequestLogContext {
  request_id?: string;
  user_id?: string;
  organization_id?: string;
}

const storage = new AsyncLocalStorage<RequestLogContext>();

export function runWithRequestContext<T>(
  initial: RequestLogContext,
  callback: () => T,
): T {
  return storage.run({ ...initial }, callback);
}

export function updateRequestContext(partial: Partial<RequestLogContext>): void {
  const store = storage.getStore();
  if (!store) return;
  if (partial.request_id !== undefined) store.request_id = partial.request_id;
  if (partial.user_id !== undefined) store.user_id = partial.user_id;
  if (partial.organization_id !== undefined) store.organization_id = partial.organization_id;
}

export function getRequestContext(): RequestLogContext | undefined {
  return storage.getStore();
}
