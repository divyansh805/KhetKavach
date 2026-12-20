export type OfflineQueueItemType = 'village_publish_request' | 'village_publish_offer';

export type OfflineSyncState = 'pending_sync' | 'syncing' | 'synced' | 'failed';

export interface OfflineQueuedMutation {
  id: string;
  idempotencyKey: string;
  type: OfflineQueueItemType;
  payload: Record<string, unknown>;
  createdAt: string;
  state: OfflineSyncState;
  errorMessage?: string;
}

const QUEUE_STORAGE_KEY = 'khetkavach_offline_sync_queue_v1';

export function loadOfflineQueue(): OfflineQueuedMutation[] {
  try {
    const raw = localStorage.getItem(QUEUE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as OfflineQueuedMutation[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOfflineQueue(items: OfflineQueuedMutation[]): void {
  try {
    localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors cleanly
  }
}

export function enqueueOfflineMutation(
  type: OfflineQueueItemType,
  payload: Record<string, unknown>,
  idempotencyKey?: string
): OfflineQueuedMutation[] {
  const current = loadOfflineQueue();
  const key = idempotencyKey || `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  if (current.some((item) => item.idempotencyKey === key)) {
    return current;
  }
  const next: OfflineQueuedMutation[] = [
    ...current,
    {
      id: `oq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      idempotencyKey: key,
      type,
      payload,
      createdAt: new Date().toISOString(),
      state: 'pending_sync',
    },
  ];
  saveOfflineQueue(next);
  return next;
}

export async function flushOfflineQueue(
  processor: (item: OfflineQueuedMutation) => Promise<void>
): Promise<{
  remaining: OfflineQueuedMutation[];
  syncedCount: number;
  failedCount: number;
}> {
  const queue = loadOfflineQueue();
  if (queue.length === 0) {
    return { remaining: [], syncedCount: 0, failedCount: 0 };
  }

  let syncedCount = 0;
  let failedCount = 0;
  const remaining: OfflineQueuedMutation[] = [];

  for (const item of queue) {
    if (item.state === 'synced') continue;
    try {
      await processor({ ...item, state: 'syncing' });
      syncedCount += 1;
    } catch (err) {
      failedCount += 1;
      remaining.push({
        ...item,
        state: 'failed',
        errorMessage: err instanceof Error ? err.message : 'Sync failed',
      });
    }
  }

  saveOfflineQueue(remaining);
  return { remaining, syncedCount, failedCount };
}
