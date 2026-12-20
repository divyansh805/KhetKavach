import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import type {
  BilingualText,
  MatchStatus,
  NearbyFarmShortage,
  ResourceKey,
  RiskCategory,
  TransferHistoryItem,
  VillageResourceListing,
  VillageResourceMatch,
} from '../src/types/khetkavach';

export interface VillageStoreSnapshot {
  listings: VillageResourceListing[];
  shortages: NearbyFarmShortage[];
  matches: VillageResourceMatch[];
  transfers: TransferHistoryItem[];
  updatedAt: string;
  persistenceDisclosure: {
    mode: 'single-instance-json-store';
    storagePathLabel: string;
    en: string;
    hi: string;
  };
}

interface StoredIdempotencyRecord {
  statusCode: number;
  body: Record<string, unknown>;
  createdAt: string;
}

interface PersistedVillageFile extends VillageStoreSnapshot {
  idempotencyLog: Record<string, StoredIdempotencyRecord>;
}

export interface ClaimListingInput {
  listingId: string;
  quantity: number;
  recipientName: string;
  recipientVillage: string;
  recipientDistrict?: string;
  distanceKm?: number | null;
  requiredByDate?: string;
  notes?: string;
  contactMethod?: string;
  idempotencyKey?: string;
}

export interface PublishRequestInput {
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
  idempotencyKey?: string;
}

export interface PublishOfferInput {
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
  idempotencyKey?: string;
}

export interface UpdateMatchStatusInput {
  matchId: string;
  nextStatus: MatchStatus;
  idempotencyKey?: string;
}

export interface RepoResult<T> {
  ok: boolean;
  statusCode: number;
  data?: T;
  error?: string;
  code?: string;
  replayed?: boolean;
}

function roundQty(val: number): number {
  return Math.round(val * 10) / 10;
}

function calcDistanceKm(lat1?: number, lon1?: number, lat2?: number, lon2?: number): number | null {
  if (
    typeof lat1 !== 'number' ||
    typeof lon1 !== 'number' ||
    typeof lat2 !== 'number' ||
    typeof lon2 !== 'number'
  ) {
    return null;
  }
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function buildInitialStore(): PersistedVillageFile {
  return {
    listings: [],
    shortages: [],
    matches: [],
    transfers: [],
    updatedAt: new Date().toISOString(),
    persistenceDisclosure: {
      mode: 'single-instance-json-store',
      storagePathLabel: '/data/village-store.json',
      en: 'Shared village listings and claims persist on this single Express server (/data/village-store.json) with serialized write locking and idempotency checks. Multi-instance cloud deployment requires PostgreSQL or DynamoDB.',
      hi: 'गाँव सहयोग की सूची और दावे इस एकल सर्वर के सुरक्षित भंडार (/data/village-store.json) पर क्रमागत लॉक के साथ सहेजे जाते हैं। बहु-सर्वर विस्तार के लिए PostgreSQL या DynamoDB डेटाबेस आवश्यक होगा।',
    },
    idempotencyLog: {},
  };
}

export function createVillageRepository(customStoreFilePath?: string) {
  const storePath =
    customStoreFilePath || path.resolve(process.cwd(), 'data', 'village-store.json');

  // Strict FIFO async write-mutex to serialize mutations safely under concurrent requests
  let lockChain: Promise<void> = Promise.resolve();

  function withWriteLock<T>(task: () => Promise<T>): Promise<T> {
    const run = lockChain.then(task, task);
    lockChain = run.then(
      () => undefined,
      () => undefined
    );
    return run;
  }

  async function readOrSeedStore(): Promise<PersistedVillageFile> {
    try {
      const raw = await fsp.readFile(storePath, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PersistedVillageFile>;
      if (
        Array.isArray(parsed.listings) &&
        Array.isArray(parsed.shortages) &&
        Array.isArray(parsed.matches) &&
        Array.isArray(parsed.transfers)
      ) {
        return {
          listings: parsed.listings,
          shortages: parsed.shortages,
          matches: parsed.matches,
          transfers: parsed.transfers,
          updatedAt: parsed.updatedAt || new Date().toISOString(),
          persistenceDisclosure:
            parsed.persistenceDisclosure || buildInitialStore().persistenceDisclosure,
          idempotencyLog:
            parsed.idempotencyLog && typeof parsed.idempotencyLog === 'object'
              ? parsed.idempotencyLog
              : {},
        };
      }
    } catch {
      // Seed clean store if missing or corrupted
    }
    const seeded = buildInitialStore();
    await persistStoreAtomic(seeded);
    return seeded;
  }

  async function persistStoreAtomic(store: PersistedVillageFile): Promise<void> {
    const dir = path.dirname(storePath);
    if (!fs.existsSync(dir)) {
      await fsp.mkdir(dir, { recursive: true });
    }
    // Prune idempotency cache safely to last 250 entries
    const keys = Object.keys(store.idempotencyLog);
    if (keys.length > 250) {
      const trimmed: Record<string, StoredIdempotencyRecord> = {};
      for (const key of keys.slice(keys.length - 250)) {
        trimmed[key] = store.idempotencyLog[key];
      }
      store.idempotencyLog = trimmed;
    }

    store.updatedAt = new Date().toISOString();
    const tmpPath = `${storePath}.${process.pid}.${Date.now()}.${Math.random()
      .toString(36)
      .slice(2, 7)}.tmp`;
    await fsp.writeFile(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
    await fsp.rename(tmpPath, storePath);
  }

  function toPublicSnapshot(store: PersistedVillageFile): VillageStoreSnapshot {
    return {
      listings: store.listings,
      shortages: store.shortages,
      matches: store.matches,
      transfers: store.transfers,
      updatedAt: store.updatedAt,
      persistenceDisclosure: store.persistenceDisclosure,
    };
  }

  async function getState(): Promise<VillageStoreSnapshot> {
    return withWriteLock(async () => {
      const store = await readOrSeedStore();
      return toPublicSnapshot(store);
    });
  }

  async function claimListingAtomic(
    input: ClaimListingInput
  ): Promise<RepoResult<{ match: VillageResourceMatch; snapshot: VillageStoreSnapshot }>> {
    return withWriteLock(async () => {
      const store = await readOrSeedStore();
      const idempKey = input.idempotencyKey?.trim();
      if (idempKey && store.idempotencyLog[idempKey]) {
        const cached = store.idempotencyLog[idempKey];
        return {
          ok: cached.statusCode >= 200 && cached.statusCode < 300,
          statusCode: cached.statusCode,
          data: {
            match: (cached.body.match as VillageResourceMatch) ?? store.matches[0],
            snapshot: toPublicSnapshot(store),
          },
          error: typeof cached.body.error === 'string' ? cached.body.error : undefined,
          code: typeof cached.body.code === 'string' ? cached.body.code : undefined,
          replayed: true,
        };
      }

      const qty = Number(input.quantity);
      if (!input.listingId || !Number.isFinite(qty) || qty <= 0) {
        return {
          ok: false,
          statusCode: 400,
          code: 'INVALID_QUANTITY',
          error: 'Valid positive quantity and listingId are required.',
        };
      }

      const listingIndex = store.listings.findIndex((l) => l.id === input.listingId);
      if (listingIndex === -1) {
        return {
          ok: false,
          statusCode: 404,
          code: 'LISTING_NOT_FOUND',
          error: 'Village listing was not found.',
        };
      }

      const listing = store.listings[listingIndex];
      const currentStatus = listing.status ?? 'available';
      if (
        currentStatus === 'cancelled' ||
        currentStatus === 'expired' ||
        currentStatus === 'completed'
      ) {
        const resp = {
          ok: false,
          statusCode: 409,
          code: 'LISTING_INACTIVE',
          error: 'This listing is no longer active.',
        };
        if (idempKey) {
          store.idempotencyLog[idempKey] = {
            statusCode: 409,
            body: resp,
            createdAt: new Date().toISOString(),
          };
          await persistStoreAtomic(store);
        }
        return resp;
      }

      if (listing.quantityAvailable <= 0 || listing.quantityAvailable < qty) {
        const resp = {
          ok: false,
          statusCode: 409,
          code: 'INSUFFICIENT_STOCK',
          error: `Only ${listing.quantityAvailable} ${listing.unit.en} remaining on this listing.`,
        };
        if (idempKey) {
          store.idempotencyLog[idempKey] = {
            statusCode: 409,
            body: resp,
            createdAt: new Date().toISOString(),
          };
          await persistStoreAtomic(store);
        }
        return resp;
      }

      const remaining = roundQty(Math.max(0, listing.quantityAvailable - qty));
      store.listings[listingIndex] = {
        ...listing,
        quantityAvailable: remaining,
        status: remaining === 0 ? 'requested' : listing.status ?? 'available',
      };

      const recipientName = input.recipientName.trim() || 'Self-reported farmer';
      const recipientVillage = input.recipientVillage.trim() || 'Local Village';
      const nowIso = new Date().toISOString();

      const newMatch: VillageResourceMatch = {
        id: `match-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        listingId: listing.id,
        donorName: listing.donorName,
        donorVillage: listing.village,
        recipientName,
        recipientVillage,
        distanceKm: input.distanceKm ?? null,
        resourceKey: listing.resourceKey,
        resourceLabel: listing.resourceLabel,
        quantityAvailable: remaining,
        quantityRequested: qty,
        unit: listing.unit,
        requiredByDate: input.requiredByDate,
        notes: input.notes,
        contactMethod: input.contactMethod || listing.contactMethod,
        matchReason: {
          en: `Atomic claim reserved ${qty} ${listing.unit.en} via Village Cooperation pool.`,
          hi: `गाँव सहयोग पूल से ${qty} ${listing.unit.hi} का दावा सुरक्षित किया गया।`,
        },
        status: 'requested',
        updatedAt: nowIso,
        isSyntheticDemo: listing.isSyntheticDemo,
      };

      const newTransfer: TransferHistoryItem = {
        id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowIso,
        actionType: 'request_sent',
        donorName: listing.donorName,
        recipientName,
        resourceLabel: listing.resourceLabel,
        quantity: qty,
        unit: listing.unit,
        note: {
          en: 'Atomic claim recorded and stock reserved on server.',
          hi: 'सहयोग दावा दर्ज हुआ और स्टॉक सर्वर पर सुरक्षित किया गया।',
        },
      };

      store.matches = [newMatch, ...store.matches];
      store.transfers = [newTransfer, ...store.transfers];

      if (idempKey) {
        store.idempotencyLog[idempKey] = {
          statusCode: 201,
          body: { match: newMatch },
          createdAt: nowIso,
        };
      }

      await persistStoreAtomic(store);
      return {
        ok: true,
        statusCode: 201,
        data: { match: newMatch, snapshot: toPublicSnapshot(store) },
      };
    });
  }

  async function publishRequest(
    input: PublishRequestInput
  ): Promise<
    RepoResult<{
      shortage: NearbyFarmShortage;
      autoMatch?: VillageResourceMatch;
      snapshot: VillageStoreSnapshot;
    }>
  > {
    return withWriteLock(async () => {
      const store = await readOrSeedStore();
      const idempKey = input.idempotencyKey?.trim();
      if (idempKey && store.idempotencyLog[idempKey]) {
        const cached = store.idempotencyLog[idempKey];
        return {
          ok: true,
          statusCode: cached.statusCode,
          data: {
            shortage: (cached.body.shortage as NearbyFarmShortage) ?? store.shortages[0],
            autoMatch: cached.body.autoMatch as VillageResourceMatch | undefined,
            snapshot: toPublicSnapshot(store),
          },
          replayed: true,
        };
      }

      const qty = Number(input.quantity);
      if (!Number.isFinite(qty) || qty <= 0 || !input.village.trim()) {
        return {
          ok: false,
          statusCode: 400,
          code: 'INVALID_REQUEST',
          error: 'Positive quantity and village location are required.',
        };
      }

      const nowIso = new Date().toISOString();
      const reqItem: NearbyFarmShortage = {
        id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        farmerName: input.farmerName.trim() || 'Self-reported farmer',
        village: input.village.trim(),
        lat: input.lat,
        lon: input.lon,
        distanceKm:
          typeof input.lat === 'number' && typeof input.lon === 'number' ? 0 : null,
        atRiskAsset: {
          en: input.notes?.trim() || 'Winter farm protection shortage',
          hi: input.notes?.trim() || 'शीतकालीन सुरक्षा सामग्री आवश्यकता',
        },
        resourceKey: input.resourceKey,
        resourceLabel: input.resourceLabel,
        quantityNeeded: qty,
        unit: input.unit,
        requiredByDate: input.requiredByDate,
        notes: input.notes,
        contactMethod: input.contactMethod,
        createdAt: nowIso,
        status: 'available',
        urgency: input.urgency ?? 'High',
        isSyntheticDemo: false,
      };
      store.shortages = [reqItem, ...store.shortages];

      let autoMatch: VillageResourceMatch | undefined;
      const compatible = store.listings.find(
        (l) =>
          l.resourceKey === input.resourceKey &&
          l.quantityAvailable > 0 &&
          (l.status ?? 'available') === 'available'
      );
      if (compatible) {
        autoMatch = {
          id: `match-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          listingId: compatible.id,
          shortageId: reqItem.id,
          donorName: compatible.donorName,
          donorVillage: compatible.village,
          recipientName: reqItem.farmerName,
          recipientVillage: reqItem.village,
          distanceKm: calcDistanceKm(input.lat, input.lon, compatible.lat, compatible.lon),
          resourceKey: input.resourceKey,
          resourceLabel: input.resourceLabel,
          quantityAvailable: compatible.quantityAvailable,
          quantityRequested: Math.min(qty, compatible.quantityAvailable),
          unit: input.unit,
          requiredByDate: input.requiredByDate,
          notes: input.notes,
          contactMethod: input.contactMethod || compatible.contactMethod,
          matchReason: {
            en: 'Matched with available village offer for your requested material.',
            hi: 'आपकी मांगी गई सामग्री के लिए गाँव के उपलब्ध प्रस्ताव से मिलान मिला।',
          },
          status: 'available',
          updatedAt: nowIso,
          isSyntheticDemo: compatible.isSyntheticDemo,
        };
        store.matches = [autoMatch, ...store.matches];
      }

      if (idempKey) {
        store.idempotencyLog[idempKey] = {
          statusCode: 201,
          body: { shortage: reqItem, autoMatch },
          createdAt: nowIso,
        };
      }

      await persistStoreAtomic(store);
      return {
        ok: true,
        statusCode: 201,
        data: { shortage: reqItem, autoMatch, snapshot: toPublicSnapshot(store) },
      };
    });
  }

  async function publishOffer(
    input: PublishOfferInput
  ): Promise<RepoResult<{ listing: VillageResourceListing; snapshot: VillageStoreSnapshot }>> {
    return withWriteLock(async () => {
      const store = await readOrSeedStore();
      const idempKey = input.idempotencyKey?.trim();
      if (idempKey && store.idempotencyLog[idempKey]) {
        const cached = store.idempotencyLog[idempKey];
        return {
          ok: true,
          statusCode: cached.statusCode,
          data: {
            listing: (cached.body.listing as VillageResourceListing) ?? store.listings[0],
            snapshot: toPublicSnapshot(store),
          },
          replayed: true,
        };
      }

      const qty = Number(input.quantity);
      if (!Number.isFinite(qty) || qty <= 0) {
        return {
          ok: false,
          statusCode: 400,
          code: 'INVALID_OFFER',
          error: 'Offer quantity must be greater than zero.',
        };
      }

      const nowIso = new Date().toISOString();
      const hasCoords = typeof input.lat === 'number' && typeof input.lon === 'number';
      const newListing: VillageResourceListing = {
        id: `offer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        donorName: input.donorName.trim() || 'Self-reported farmer',
        village: input.village.trim() || 'Local Village',
        lat: input.lat,
        lon: input.lon,
        distanceKm: hasCoords ? 0 : null,
        resourceKey: input.resourceKey,
        resourceLabel: input.resourceLabel,
        quantityAvailable: roundQty(qty),
        unit: input.unit,
        sharingTerms: input.sharingTerms,
        verifiedSafeNote: input.verifiedSafeNote ?? {
          en: 'Safe surplus calculated after subtracting own farm needs and safety reserve (identity not verified).',
          hi: 'खेत की जरूरत और सुरक्षा रिज़र्व घटाने के बाद अतिरिक्त स्टॉक (पहचान सत्यापित नहीं है)।',
        },
        contactMethod: input.contactMethod,
        createdAt: nowIso,
        status: 'available',
        isSyntheticDemo: false,
      };
      store.listings = [newListing, ...store.listings];

      if (idempKey) {
        store.idempotencyLog[idempKey] = {
          statusCode: 201,
          body: { listing: newListing },
          createdAt: nowIso,
        };
      }

      await persistStoreAtomic(store);
      return {
        ok: true,
        statusCode: 201,
        data: { listing: newListing, snapshot: toPublicSnapshot(store) },
      };
    });
  }

  async function updateMatchStatusAtomic(
    input: UpdateMatchStatusInput
  ): Promise<RepoResult<{ match: VillageResourceMatch; snapshot: VillageStoreSnapshot }>> {
    return withWriteLock(async () => {
      const store = await readOrSeedStore();
      const idempKey = input.idempotencyKey?.trim();
      if (idempKey && store.idempotencyLog[idempKey]) {
        const cached = store.idempotencyLog[idempKey];
        return {
          ok: cached.statusCode >= 200 && cached.statusCode < 300,
          statusCode: cached.statusCode,
          data: {
            match: (cached.body.match as VillageResourceMatch) ?? store.matches[0],
            snapshot: toPublicSnapshot(store),
          },
          error: typeof cached.body.error === 'string' ? cached.body.error : undefined,
          code: typeof cached.body.code === 'string' ? cached.body.code : undefined,
          replayed: true,
        };
      }

      const idx = store.matches.findIndex((m) => m.id === input.matchId);
      if (idx === -1) {
        return {
          ok: false,
          statusCode: 404,
          code: 'MATCH_NOT_FOUND',
          error: 'Resource match was not found.',
        };
      }

      const target = store.matches[idx];
      const terminalStates: MatchStatus[] = ['completed', 'declined', 'cancelled', 'expired'];
      if (terminalStates.includes(target.status)) {
        return {
          ok: false,
          statusCode: 409,
          code: 'MATCH_ALREADY_TERMINAL',
          error: `Match is already ${target.status} and cannot transition to ${input.nextStatus}.`,
        };
      }

      const nowIso = new Date().toISOString();

      // Transition from available/suggested -> requested reserves stock atomically
      if (
        input.nextStatus === 'requested' &&
        (target.status === 'available' || target.status === 'suggested')
      ) {
        const listingIdx = store.listings.findIndex(
          (l) =>
            l.id === target.listingId ||
            (l.donorName === target.donorName && l.resourceKey === target.resourceKey)
        );
        if (listingIdx !== -1) {
          const listing = store.listings[listingIdx];
          if (listing.quantityAvailable < target.quantityRequested) {
            return {
              ok: false,
              statusCode: 409,
              code: 'INSUFFICIENT_STOCK',
              error: `Only ${listing.quantityAvailable} ${listing.unit.en} remaining on the source offer.`,
            };
          }
          const remaining = roundQty(Math.max(0, listing.quantityAvailable - target.quantityRequested));
          store.listings[listingIdx] = {
            ...listing,
            quantityAvailable: remaining,
            status: remaining === 0 ? 'requested' : listing.status ?? 'available',
          };
          target.quantityAvailable = remaining;
        }
      }

      // Release reserved stock on decline/cancel/expire from requested or approved
      if (
        (input.nextStatus === 'declined' ||
          input.nextStatus === 'cancelled' ||
          input.nextStatus === 'expired') &&
        target.listingId &&
        (target.status === 'requested' || target.status === 'approved')
      ) {
        const listingIdx = store.listings.findIndex((l) => l.id === target.listingId);
        if (listingIdx !== -1) {
          const listing = store.listings[listingIdx];
          const restored = roundQty(listing.quantityAvailable + target.quantityRequested);
          store.listings[listingIdx] = {
            ...listing,
            quantityAvailable: restored,
            status: 'available',
          };
          target.quantityAvailable = restored;
        }
      }

      const updatedMatch: VillageResourceMatch = {
        ...target,
        status: input.nextStatus,
        updatedAt: nowIso,
      };
      store.matches[idx] = updatedMatch;

      const actionTypeMap: Record<MatchStatus, TransferHistoryItem['actionType']> = {
        available: 'request_sent',
        suggested: 'request_sent',
        requested: 'request_sent',
        approved: 'claim_approved',
        declined: 'claim_declined',
        completed: 'transfer_completed',
        cancelled: 'request_cancelled',
        expired: 'listing_expired',
      };

      const noteMap: Record<MatchStatus, BilingualText> = {
        available: { en: 'Match available.', hi: 'सहयोग उपलब्ध।' },
        suggested: { en: 'Match suggested.', hi: 'मिलान सुझाया गया।' },
        requested: { en: 'Resource claim requested.', hi: 'संसाधन सहयोग का अनुरोध किया गया।' },
        approved: { en: 'Request accepted by donor.', hi: 'दाता द्वारा सहयोग स्वीकृत किया गया।' },
        declined: {
          en: 'Claim declined; reserved stock released back to pool.',
          hi: 'अनुरोध अस्वीकृत; आरक्षित स्टॉक पुनः पूल में वापस किया गया।',
        },
        completed: {
          en: 'Handover completed and recorded.',
          hi: 'हस्तांतरण पूरा हुआ और रिकॉर्ड दर्ज हुआ।',
        },
        cancelled: {
          en: 'Request cancelled; reserved stock returned to pool.',
          hi: 'अनुरोध रद्द किया गया; आरक्षित स्टॉक वापस लौटाया गया।',
        },
        expired: {
          en: 'Listing or request expired; reserved stock released.',
          hi: 'प्रस्ताव या अनुरोध समाप्त; आरक्षित स्टॉक वापस लौटाया गया।',
        },
      };

      store.transfers = [
        {
          id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: nowIso,
          actionType: actionTypeMap[input.nextStatus],
          donorName: updatedMatch.donorName,
          recipientName: updatedMatch.recipientName,
          resourceLabel: updatedMatch.resourceLabel,
          quantity: updatedMatch.quantityRequested,
          unit: updatedMatch.unit,
          note: noteMap[input.nextStatus],
        },
        ...store.transfers,
      ];

      if (idempKey) {
        store.idempotencyLog[idempKey] = {
          statusCode: 200,
          body: { match: updatedMatch },
          createdAt: nowIso,
        };
      }

      await persistStoreAtomic(store);
      return {
        ok: true,
        statusCode: 200,
        data: { match: updatedMatch, snapshot: toPublicSnapshot(store) },
      };
    });
  }

  async function updateListingStatus(
    listingId: string,
    nextStatus: 'available' | 'requested' | 'approved' | 'completed' | 'cancelled' | 'expired'
  ): Promise<RepoResult<{ snapshot: VillageStoreSnapshot }>> {
    return withWriteLock(async () => {
      const store = await readOrSeedStore();
      const idx = store.listings.findIndex((l) => l.id === listingId);
      if (idx === -1) {
        return { ok: false, statusCode: 404, error: 'Listing not found.' };
      }
      store.listings[idx] = { ...store.listings[idx], status: nextStatus };
      await persistStoreAtomic(store);
      return { ok: true, statusCode: 200, data: { snapshot: toPublicSnapshot(store) } };
    });
  }

  async function updateShortageStatus(
    shortageId: string,
    nextStatus: 'available' | 'requested' | 'approved' | 'completed' | 'cancelled' | 'expired'
  ): Promise<RepoResult<{ snapshot: VillageStoreSnapshot }>> {
    return withWriteLock(async () => {
      const store = await readOrSeedStore();
      const idx = store.shortages.findIndex((s) => s.id === shortageId);
      if (idx === -1) {
        return { ok: false, statusCode: 404, error: 'Shortage request not found.' };
      }
      store.shortages[idx] = { ...store.shortages[idx], status: nextStatus };
      await persistStoreAtomic(store);
      return { ok: true, statusCode: 200, data: { snapshot: toPublicSnapshot(store) } };
    });
  }

  return {
    storePath,
    getState,
    claimListingAtomic,
    publishRequest,
    publishOffer,
    updateMatchStatusAtomic,
    updateListingStatus,
    updateShortageStatus,
  };
}

export const villageRepository = createVillageRepository();
