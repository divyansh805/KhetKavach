import { loadVillageStateSync, saveVillageStateSync } from '../services/api';
import {
  enqueueOfflineMutation,
  flushOfflineQueue,
  loadOfflineQueue,
} from '../services/offlineSyncQueue';
import type {
  BilingualText,
  MatchStatus,
  NearbyFarmShortage,
  ResourceKey,
  RiskCategory,
  TransferHistoryItem,
  VillageResourceListing,
  VillageResourceMatch,
} from '../types/khetkavach';

export interface VillagePersistenceDisclosure {
  mode: 'single-instance-json-store';
  storagePathLabel: string;
  en: string;
  hi: string;
}

export interface VillageRemoteSnapshot {
  listings: VillageResourceListing[];
  shortages: NearbyFarmShortage[];
  matches: VillageResourceMatch[];
  transfers: TransferHistoryItem[];
  updatedAt?: string;
  persistenceDisclosure?: VillagePersistenceDisclosure;
}

export function createIdempotencyKey(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function isBrowserOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

function cacheSnapshotLocally(snapshot: VillageRemoteSnapshot): void {
  saveVillageStateSync({
    listings: snapshot.listings,
    shortages: snapshot.shortages,
    matches: snapshot.matches,
    transfers: snapshot.transfers,
  });
}

export function getCachedVillageFallback(): VillageRemoteSnapshot {
  const cached = loadVillageStateSync();
  if (cached) {
    return {
      listings: cached.listings.filter((l) => !l.isSyntheticDemo),
      shortages: cached.shortages.filter((s) => !s.isSyntheticDemo),
      matches: cached.matches.filter((m) => !m.isSyntheticDemo),
      transfers: cached.transfers,
      persistenceDisclosure: {
        mode: 'single-instance-json-store',
        storagePathLabel: '/data/village-store.json',
        en: 'Viewing cached snapshot locally. Reconnect to sync or submit shared claims.',
        hi: 'अभी स्थानीय कैश से जानकारी दिख रही है। साझा दावे व मिलान भेजने हेतु इंटरनेट आवश्यक है।',
      },
    };
  }
  return {
    listings: [],
    shortages: [],
    matches: [],
    transfers: [],
  };
}

export async function fetchVillageSnapshot(): Promise<{
  snapshot: VillageRemoteSnapshot;
  fromServer: boolean;
}> {
  if (isBrowserOffline()) {
    return { snapshot: getCachedVillageFallback(), fromServer: false };
  }
  try {
    const res = await fetch('/api/village/state', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return { snapshot: getCachedVillageFallback(), fromServer: false };
    }
    const data = (await res.json()) as VillageRemoteSnapshot;
    cacheSnapshotLocally(data);
    return { snapshot: data, fromServer: true };
  } catch {
    return { snapshot: getCachedVillageFallback(), fromServer: false };
  }
}

export async function submitVillageClaimAtomic(input: {
  listingId: string;
  quantity: number;
  recipientName: string;
  recipientVillage: string;
  recipientDistrict?: string;
  distanceKm?: number | null;
  requiredByDate?: string;
  notes?: string;
  contactMethod?: string;
}): Promise<{
  ok: boolean;
  offlineBlocked?: boolean;
  conflict?: boolean;
  error?: string;
  snapshot?: VillageRemoteSnapshot;
}> {
  if (isBrowserOffline()) {
    return {
      ok: false,
      offlineBlocked: true,
      error: 'Internet connection required to claim shared village stock.',
    };
  }

  const idempotencyKey = createIdempotencyKey('claim');
  try {
    const res = await fetch('/api/village/claims', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({ ...input, idempotencyKey }),
    });
    const json = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
      snapshot?: VillageRemoteSnapshot;
    };

    if (!res.ok || !json.ok) {
      // Refresh latest state cleanly if conflict occurred so UI reflects remaining stock
      const refreshed = await fetchVillageSnapshot().catch(() => null);
      return {
        ok: false,
        conflict: res.status === 409,
        error: json.error || `Claim failed (${res.status}).`,
        snapshot: json.snapshot || refreshed?.snapshot,
      };
    }

    if (json.snapshot) {
      cacheSnapshotLocally(json.snapshot);
    }
    return { ok: true, snapshot: json.snapshot };
  } catch {
    return {
      ok: false,
      offlineBlocked: true,
      error: 'Unable to reach village server to reserve shared stock.',
    };
  }
}

export interface PublishRequestClientPayload {
  farmerName: string;
  village: string;
  lat?: number;
  lon?: number;
  resourceKey: ResourceKey;
  resourceLabel: BilingualText;
  quantity: number;
  unit: BilingualText;
  requiredByDate?: string;
  notes?: string;
  contactMethod?: string;
  urgency?: RiskCategory;
}

export async function submitVillageRequest(
  payload: PublishRequestClientPayload
): Promise<{
  ok: boolean;
  queuedOffline?: boolean;
  error?: string;
  snapshot?: VillageRemoteSnapshot;
}> {
  const idempotencyKey = createIdempotencyKey('req');
  if (isBrowserOffline()) {
    enqueueOfflineMutation('village_publish_request', payload as unknown as Record<string, unknown>, idempotencyKey);
    return { ok: true, queuedOffline: true };
  }

  try {
    const res = await fetch('/api/village/requests', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({ ...payload, idempotencyKey }),
    });
    const json = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
      snapshot?: VillageRemoteSnapshot;
    };
    if (!res.ok || !json.ok) {
      return { ok: false, error: json.error || 'Could not publish request.' };
    }
    if (json.snapshot) {
      cacheSnapshotLocally(json.snapshot);
    }
    return { ok: true, snapshot: json.snapshot };
  } catch {
    enqueueOfflineMutation('village_publish_request', payload as unknown as Record<string, unknown>, idempotencyKey);
    return { ok: true, queuedOffline: true };
  }
}

export interface PublishOfferClientPayload {
  donorName: string;
  village: string;
  lat?: number;
  lon?: number;
  resourceKey: ResourceKey;
  resourceLabel: BilingualText;
  quantity: number;
  unit: BilingualText;
  sharingTerms: BilingualText;
  verifiedSafeNote?: BilingualText;
  contactMethod?: string;
}

export async function submitVillageOffer(
  payload: PublishOfferClientPayload
): Promise<{
  ok: boolean;
  queuedOffline?: boolean;
  error?: string;
  snapshot?: VillageRemoteSnapshot;
}> {
  const idempotencyKey = createIdempotencyKey('offer');
  if (isBrowserOffline()) {
    enqueueOfflineMutation('village_publish_offer', payload as unknown as Record<string, unknown>, idempotencyKey);
    return { ok: true, queuedOffline: true };
  }

  try {
    const res = await fetch('/api/village/offers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({ ...payload, idempotencyKey }),
    });
    const json = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
      snapshot?: VillageRemoteSnapshot;
    };
    if (!res.ok || !json.ok) {
      return { ok: false, error: json.error || 'Could not publish surplus offer.' };
    }
    if (json.snapshot) {
      cacheSnapshotLocally(json.snapshot);
    }
    return { ok: true, snapshot: json.snapshot };
  } catch {
    enqueueOfflineMutation('village_publish_offer', payload as unknown as Record<string, unknown>, idempotencyKey);
    return { ok: true, queuedOffline: true };
  }
}

export async function submitMatchStatusUpdate(
  matchId: string,
  nextStatus: MatchStatus
): Promise<{
  ok: boolean;
  offlineBlocked?: boolean;
  error?: string;
  snapshot?: VillageRemoteSnapshot;
}> {
  if (isBrowserOffline()) {
    return {
      ok: false,
      offlineBlocked: true,
      error: 'Internet connection required to update shared village claim status.',
    };
  }
  const idempotencyKey = createIdempotencyKey('match-status');
  try {
    const res = await fetch(`/api/village/matches/${encodeURIComponent(matchId)}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({ nextStatus, idempotencyKey }),
    });
    const json = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
      snapshot?: VillageRemoteSnapshot;
    };
    if (!res.ok || !json.ok) {
      return { ok: false, error: json.error || 'Unable to update match status.' };
    }
    if (json.snapshot) {
      cacheSnapshotLocally(json.snapshot);
    }
    return { ok: true, snapshot: json.snapshot };
  } catch {
    return {
      ok: false,
      offlineBlocked: true,
      error: 'Village server unreachable; shared match status not updated.',
    };
  }
}

export async function submitListingStatusUpdate(
  listingId: string,
  nextStatus: 'available' | 'requested' | 'approved' | 'completed' | 'cancelled' | 'expired'
): Promise<{ ok: boolean; snapshot?: VillageRemoteSnapshot }> {
  if (isBrowserOffline()) return { ok: false };
  try {
    const res = await fetch(`/api/village/listings/${encodeURIComponent(listingId)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nextStatus }),
    });
    const json = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      snapshot?: VillageRemoteSnapshot;
    };
    if (res.ok && json.ok && json.snapshot) {
      cacheSnapshotLocally(json.snapshot);
      return { ok: true, snapshot: json.snapshot };
    }
    return { ok: false };
  } catch {
    return { ok: false };
  }
}

export async function submitShortageStatusUpdate(
  shortageId: string,
  nextStatus: 'available' | 'requested' | 'approved' | 'completed' | 'cancelled' | 'expired'
): Promise<{ ok: boolean; snapshot?: VillageRemoteSnapshot }> {
  if (isBrowserOffline()) return { ok: false };
  try {
    const res = await fetch(`/api/village/shortages/${encodeURIComponent(shortageId)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nextStatus }),
    });
    const json = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      snapshot?: VillageRemoteSnapshot;
    };
    if (res.ok && json.ok && json.snapshot) {
      cacheSnapshotLocally(json.snapshot);
      return { ok: true, snapshot: json.snapshot };
    }
    return { ok: false };
  } catch {
    return { ok: false };
  }
}

export function getOfflineQueueCounts(): { pendingCount: number; failedCount: number } {
  const q = loadOfflineQueue();
  let pendingCount = 0;
  let failedCount = 0;
  for (const item of q) {
    if (item.state === 'failed') failedCount += 1;
    else if (item.state !== 'synced') pendingCount += 1;
  }
  return { pendingCount, failedCount };
}

export async function flushPendingVillageQueue(): Promise<{
  syncedCount: number;
  failedCount: number;
  latestSnapshot?: VillageRemoteSnapshot;
}> {
  if (isBrowserOffline()) {
    const counts = getOfflineQueueCounts();
    return { syncedCount: 0, failedCount: counts.failedCount };
  }

  let latestSnapshot: VillageRemoteSnapshot | undefined;
  const result = await flushOfflineQueue(async (item) => {
    const endpoint =
      item.type === 'village_publish_request' ? '/api/village/requests' : '/api/village/offers';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Idempotency-Key': item.idempotencyKey,
      },
      body: JSON.stringify({ ...item.payload, idempotencyKey: item.idempotencyKey }),
    });
    if (!res.ok) {
      const errJson = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(errJson.error || `Sync failed (${res.status})`);
    }
    const json = (await res.json().catch(() => ({}))) as { snapshot?: VillageRemoteSnapshot };
    if (json.snapshot) {
      latestSnapshot = json.snapshot;
      cacheSnapshotLocally(json.snapshot);
    }
  });

  return {
    syncedCount: result.syncedCount,
    failedCount: result.failedCount,
    latestSnapshot,
  };
}
