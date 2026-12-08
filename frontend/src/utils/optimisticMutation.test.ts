import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runOptimisticMutation } from './optimisticMutation';

test('runOptimisticMutation updates state immediately and reconciles with server result', async () => {
  let granted = false;
  let syncedTimestamp: string | null = null;
  const timeline: string[] = [];

  const promise = runOptimisticMutation({
    captureSnapshot: () => granted,
    applyOptimistic: () => {
      granted = true;
      timeline.push(`optimistic:${granted}`);
    },
    commit: async () => {
      timeline.push('server_start');
      await new Promise((r) => setTimeout(r, 15));
      return { success: true, data: { granted: true, grantedAt: '2026-12-08T12:00:00Z' } };
    },
    onSuccess: (res) => {
      granted = res.data.granted;
      syncedTimestamp = res.data.grantedAt;
      timeline.push(`reconciled:${syncedTimestamp}`);
    },
    rollback: () => {
      assert.fail('rollback should not run on success');
    },
  });

  // Immediately after invocation (before server resolves), UI state is already updated
  assert.equal(granted, true);
  assert.equal(timeline[0], 'optimistic:true');

  const outcome = await promise;
  assert.equal(outcome.ok, true);
  assert.equal(outcome.rolledBack, false);
  assert.equal(granted, true);
  assert.equal(syncedTimestamp, '2026-12-08T12:00:00Z');
  assert.deepEqual(timeline, [
    'optimistic:true',
    'server_start',
    'reconciled:2026-12-08T12:00:00Z',
  ]);
});

test('runOptimisticMutation rolls back state and surfaces error when server returns failure', async () => {
  let items = ['ticket-1'];
  let errorShown: string | null = null;

  const outcome = await runOptimisticMutation({
    captureSnapshot: () => [...items],
    applyOptimistic: () => {
      items = ['PENDING-1', ...items];
    },
    commit: async () => ({ success: false, error: 'Database timeout' }),
    rollback: (snapshot, errorMessage) => {
      items = snapshot;
      errorShown = errorMessage;
    },
  });

  assert.equal(outcome.ok, false);
  assert.equal(outcome.rolledBack, true);
  assert.deepEqual(items, ['ticket-1']);
  assert.equal(errorShown, 'Database timeout');
});

test('runOptimisticMutation rolls back state cleanly when commit throws', async () => {
  let nominee = { name: 'Initial Name', contact: '9876543210' };
  let rollbackMessage: string | null = null;

  const outcome = await runOptimisticMutation({
    captureSnapshot: () => ({ ...nominee }),
    applyOptimistic: () => {
      nominee = { name: 'Updated Name', contact: '9999999999' };
    },
    commit: async () => {
      throw new Error('Network unavailable');
    },
    rollback: (snapshot, errorMessage) => {
      nominee = snapshot;
      rollbackMessage = errorMessage;
    },
  });

  assert.equal(outcome.ok, false);
  assert.equal(outcome.rolledBack, true);
  assert.deepEqual(nominee, { name: 'Initial Name', contact: '9876543210' });
  assert.equal(rollbackMessage, 'Network unavailable');
});
