import { EMPTY_FARM_PROFILE } from '../data/demoFarmProfile';
import { inventoryMetaToFarmResources } from '../engine/ruleLibrary';
import { generateDeterministicWinterPlan } from '../engine/winterRulesEngine';
import type {
  FarmProfile,
  FarmResources,
  MorningAfterObservation,
  NearbyFarmShortage,
  SavedPlanRecord,
  TransferHistoryItem,
  VillageResourceListing,
  VillageResourceMatch,
  WinterPlan,
} from '../types/khetkavach';

const STORAGE_KEYS = {
  FARM_PROFILE: 'khetkavach_farm_profile_v1',
  SAVED_PLANS: 'khetkavach_saved_plans_v1',
  LAST_PLAN: 'khetkavach_last_plan_v1',
  ACTION_STATUSES: 'khetkavach_action_statuses_v1',
  MORNING_LOGS: 'khetkavach_morning_logs_v1',
  VILLAGE_STATE: 'khetkavach_village_state_v1',
} as const;

const AWS_LAMBDA_URL = (import.meta.env.VITE_AWS_LAMBDA_URL as string | undefined)?.trim() || '';

export interface ApiRuntimeInfo {
  isAwsConfigured: boolean;
  endpointConfigured: string;
  modeLabel: 'AWS Lambda + DynamoDB' | 'Local Rules Engine Mode';
}

export function getApiRuntimeInfo(): ApiRuntimeInfo {
  const configured = Boolean(AWS_LAMBDA_URL && AWS_LAMBDA_URL.startsWith('http'));
  return {
    isAwsConfigured: configured,
    endpointConfigured: configured ? AWS_LAMBDA_URL : '',
    modeLabel: configured ? 'AWS Lambda + DynamoDB' : 'Local Rules Engine Mode',
  };
}

export function validateFarmProfileInput(
  profile: FarmProfile,
  lang: 'en' | 'hi' = 'en'
): { valid: boolean; errors: string[] } {
  const isHi = lang === 'hi';
  const errors: string[] = [];
  if (!profile.location.state.trim()) {
    errors.push(isHi ? 'राज्य चुनना आवश्यक है।' : 'State is required.');
  }
  if (!profile.location.district.trim()) {
    errors.push(isHi ? 'जिला दर्ज करना आवश्यक है।' : 'District is required.');
  }
  if (!profile.location.block.trim()) {
    errors.push(isHi ? 'ब्लॉक या तहसील दर्ज करना आवश्यक है।' : 'Block or Tehsil is required.');
  }

  if (profile.crops.length === 0 && profile.livestock.length === 0) {
    errors.push(
      isHi
        ? 'कम से कम एक फसल या एक पशुधन समूह जोड़ें।'
        : 'Add at least one crop or one livestock group.'
    );
  }

  for (const crop of profile.crops) {
    if (!crop.cropKey || crop.areaAcres <= 0 || Number.isNaN(crop.areaAcres)) {
      errors.push(
        isHi
          ? `${crop.cropLabel || 'फसल'} का क्षेत्रफल मान्य नहीं है।`
          : `Enter a valid cultivated area above 0 for ${crop.cropLabel || 'crop'}.`
      );
    }
    if (crop.cropKey === 'other' && !crop.customCropName?.trim()) {
      errors.push(
        isHi
          ? 'कस्टम फसल चुनने पर कृपया फसल का नाम लिखें।'
          : 'Please enter the crop name when selecting Other / Custom Crop.'
      );
    }
  }
  for (const animal of profile.livestock) {
    if (!animal.animalKey || animal.count <= 0 || !Number.isInteger(animal.count)) {
      errors.push(
        isHi
          ? `${animal.animalLabel || 'पशुधन'} की संख्या 1 या अधिक पूर्ण संख्या होनी चाहिए।`
          : `Enter a valid whole number (1 or more) for ${animal.animalLabel || 'livestock'}.`
      );
    }
  }

  if (profile.inventoryMeta) {
    const meta = profile.inventoryMeta;
    const checks: Array<[string, { status: string; rawValue: number | null }]> = [
      [isHi ? 'सूखा पुआल' : 'Dry straw', meta.dryStraw],
      [isHi ? 'तिरपाल चादरें' : 'Tarpaulin sheets', meta.tarpaulinSheets],
      [isHi ? 'जूट के बोरे' : 'Gunny bags', meta.gunnyBags],
      [isHi ? 'सूखा चारा' : 'Dry fodder', meta.dryFodder],
      [isHi ? 'हरा चारा' : 'Green fodder', meta.greenFodder],
      [isHi ? 'फसल ढकने की सामग्री' : 'Crop-cover material', meta.cropCoverMaterial],
      [isHi ? 'जैविक मल्च' : 'Organic mulch', meta.mulch],
      [isHi ? 'उपलब्ध श्रम' : 'Available labour', meta.labour],
      [isHi ? 'उपलब्ध बजट' : 'Available budget', meta.budget],
    ];
    for (const [label, f] of checks) {
      if (f.status === 'available' && (f.rawValue === null || Number.isNaN(f.rawValue) || f.rawValue < 0)) {
        errors.push(
          isHi
            ? `${label} के लिए "उपलब्ध" चुना गया है — कृपया 0 या अधिक संख्या दर्ज करें (या "निश्चित नहीं" चुनें)।`
            : `${label} is marked Available — enter a valid quantity (0 or more) or choose "Not sure".`
        );
      }
    }
  } else {
    const r = profile.resources;
    const numericFields: Array<[string, number]> = [
      [isHi ? 'सूखा पुआल' : 'Dry straw', r.dryStrawKg],
      [isHi ? 'मल्च' : 'Mulch', r.mulchKg],
      [isHi ? 'तिरपाल/कवर सामग्री' : 'Covering material', r.coveringSheets],
      [isHi ? 'उपलब्ध चारा' : 'Available fodder', r.fodderKg],
      [isHi ? 'उपलब्ध श्रम' : 'Available labour', r.labourUnits],
      [isHi ? 'आपातकालीन बजट' : 'Available budget', r.budgetInr],
    ];
    for (const [label, val] of numericFields) {
      if (typeof val !== 'number' || Number.isNaN(val) || val < 0) {
        errors.push(isHi ? `${label} ऋणात्मक नहीं हो सकता।` : `${label} cannot be negative.`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

async function callAwsLambda<T>(action: string, payload?: unknown): Promise<T> {
  if (!AWS_LAMBDA_URL) {
    throw new Error('AWS Lambda Function URL is not configured.');
  }
  const response = await fetch(AWS_LAMBDA_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ action, payload }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`AWS Lambda request failed (${response.status}): ${errText || response.statusText}`);
  }
  return (await response.json()) as T;
}

export async function createFarmProfile(
  profile: FarmProfile
): Promise<{ profile: FarmProfile; mode: 'local' | 'aws-lambda'; warning?: string }> {
  const normalizedResources = profile.inventoryMeta
    ? inventoryMetaToFarmResources(profile.inventoryMeta)
    : profile.resources;

  const cleanProfile: FarmProfile = {
    ...profile,
    resources: normalizedResources,
    id: profile.id || `farm-${Date.now()}`,
    updatedAt: new Date().toISOString(),
  };

  const validation = validateFarmProfileInput(cleanProfile);
  if (!validation.valid) {
    throw new Error(validation.errors.join(' '));
  }

  if (getApiRuntimeInfo().isAwsConfigured) {
    try {
      const result = await callAwsLambda<{ profile: FarmProfile }>('createFarmProfile', cleanProfile);
      localStorage.setItem(STORAGE_KEYS.FARM_PROFILE, JSON.stringify(result.profile));
      return { profile: result.profile, mode: 'aws-lambda' };
    } catch (err) {
      localStorage.setItem(STORAGE_KEYS.FARM_PROFILE, JSON.stringify(cleanProfile));
      return {
        profile: cleanProfile,
        mode: 'local',
        warning: err instanceof Error ? err.message : 'AWS endpoint unreachable; saved locally.',
      };
    }
  }

  localStorage.setItem(STORAGE_KEYS.FARM_PROFILE, JSON.stringify(cleanProfile));
  return { profile: cleanProfile, mode: 'local' };
}


export async function getFarmProfile(): Promise<{
  profile: FarmProfile;
  mode: 'local' | 'aws-lambda';
}> {
  let localProfile: FarmProfile | null = null;

  // Read the existing local profile and its ID.
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FARM_PROFILE);

    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FarmProfile>;

      localProfile = {
        ...EMPTY_FARM_PROFILE,
        ...parsed,
        location: {
          ...EMPTY_FARM_PROFILE.location,
          ...(parsed.location || {}),
        },
        resources: {
          ...EMPTY_FARM_PROFILE.resources,
          ...(parsed.resources || {}),
        },
        crops: Array.isArray(parsed.crops) ? parsed.crops : [],
        livestock: Array.isArray(parsed.livestock) ? parsed.livestock : [],
      };
    }
  } catch {
    localProfile = null;
  }

  // Use the same profile ID for DynamoDB retrieval.
  const profileId = localProfile?.id || 'farmer-profile-local';

  if (getApiRuntimeInfo().isAwsConfigured) {
    try {
      const result = await callAwsLambda<{
        profile: FarmProfile | null;
      }>('getFarmProfile', { profileId });

      if (result.profile) {
        localStorage.setItem(
          STORAGE_KEYS.FARM_PROFILE,
          JSON.stringify(result.profile)
        );

        return {
          profile: result.profile,
          mode: 'aws-lambda',
        };
      }
    } catch (err) {
      console.warn('AWS profile fetch failed; using local profile.', err);
    }
  }

  return {
    profile: localProfile || { ...EMPTY_FARM_PROFILE },
    mode: 'local',
  };
}

export async function generateWinterPlan(
  profile: FarmProfile,
  options?: {
    isDemo?: boolean;
    resourceOverride?: FarmResources;
    weatherContext?: {
      placeName: string;
      expectedMinTempC: number;
      coldestHourLabel: string;
      windSpeedKmh: number;
      humidityPct?: number | null;
      cloudCoverPct?: number | null;
      sunshineHours?: number | null;
    };
    latestObservation?: MorningAfterObservation | null;
  }
): Promise<{ plan: WinterPlan; mode: 'local' | 'aws-lambda'; warning?: string }> {
  const validation = validateFarmProfileInput(profile);
  if (!validation.valid) {
    throw new Error(validation.errors.join(' '));
  }

  if (getApiRuntimeInfo().isAwsConfigured && !options?.isDemo && !options?.resourceOverride) {
    try {
      const result = await callAwsLambda<{ plan: WinterPlan }>('generateWinterPlan', profile);
      if (isModernWinterPlan(result.plan)) {
        localStorage.setItem(STORAGE_KEYS.LAST_PLAN, JSON.stringify(result.plan));
        return { plan: { ...result.plan, engineMode: 'aws-lambda' }, mode: 'aws-lambda' };
      }
    } catch (err) {
      const localPlan = generateDeterministicWinterPlan(profile, {
        engineMode: 'local',
        isDemo: options?.isDemo,
        resourceOverride: options?.resourceOverride,
        weatherContext: options?.weatherContext,
        latestObservation: options?.latestObservation,
      });
      if (!options?.isDemo && !options?.resourceOverride) {
        localStorage.setItem(STORAGE_KEYS.LAST_PLAN, JSON.stringify(localPlan));
      }
      return {
        plan: localPlan,
        mode: 'local',
        warning: err instanceof Error ? err.message : 'AWS Lambda unreachable; evaluated using local rules engine.',
      };
    }
  }

  const localPlan = generateDeterministicWinterPlan(profile, {
    engineMode: 'local',
    isDemo: options?.isDemo,
    resourceOverride: options?.resourceOverride,
    weatherContext: options?.weatherContext,
    latestObservation: options?.latestObservation,
  });

  if (!options?.isDemo && !options?.resourceOverride) {
    localStorage.setItem(STORAGE_KEYS.LAST_PLAN, JSON.stringify(localPlan));
  }

  return { plan: localPlan, mode: 'local' };
}

function isModernWinterPlan(plan: WinterPlan | null | undefined): boolean {
  if (!plan || !Array.isArray(plan.resourceGaps) || !Array.isArray(plan.prioritySequence)) {
    return false;
  }
  const gapsValid = plan.resourceGaps.every(
    (g) => Boolean(g.formulaNote) && Boolean(g.alternativeAction) && typeof g.safetyReserve === 'number'
  );
  const stepsValid = plan.prioritySequence.every(
    (s) =>
      Boolean(s.timingLabel) &&
      Array.isArray(s.actionBullets) &&
      Boolean(s.requiredSummary) &&
      Boolean(s.fallbackAlternative) &&
      Boolean(s.visualGuideId)
  );
  return gapsValid && stepsValid;
}

export function getLastGeneratedPlanSync(): WinterPlan | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LAST_PLAN);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WinterPlan;
    return isModernWinterPlan(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveWinterPlan(
  title: string,
  farmSnapshot: FarmProfile,
  plan: WinterPlan
): Promise<{ record: SavedPlanRecord; mode: 'local' | 'aws-dynamodb' }> {
  const cleanTitle = title.trim() || `Winter Plan — ${farmSnapshot.location.district || 'My Farm'}`;
  const record: SavedPlanRecord = {
    id: `saved-${Date.now()}`,
    title: cleanTitle,
    createdAt: new Date().toISOString(),
    farmSnapshot: JSON.parse(JSON.stringify(farmSnapshot)) as FarmProfile,
    plan: JSON.parse(JSON.stringify(plan)) as WinterPlan,
    storageMode: 'local',
  };

  if (getApiRuntimeInfo().isAwsConfigured) {
    try {
      const result = await callAwsLambda<{ record: SavedPlanRecord }>('saveWinterPlan', record);
      const existing = await getSavedPlansLocal();
      localStorage.setItem(STORAGE_KEYS.SAVED_PLANS, JSON.stringify([result.record, ...existing]));
      return { record: result.record, mode: 'aws-dynamodb' };
    } catch {
      // Fall back to local storage
    }
  }

  const existing = await getSavedPlansLocal();
  localStorage.setItem(STORAGE_KEYS.SAVED_PLANS, JSON.stringify([record, ...existing]));
  return { record, mode: 'local' };
}

function normalizeSavedPlanRecord(rec: SavedPlanRecord): SavedPlanRecord {
  if (isModernWinterPlan(rec.plan)) return rec;
  const legacyPlan = rec.plan as Partial<WinterPlan> | undefined;
  const snapshot: FarmProfile = {
    ...EMPTY_FARM_PROFILE,
    ...(rec.farmSnapshot || {}),
    location: {
      ...EMPTY_FARM_PROFILE.location,
      ...(rec.farmSnapshot?.location || {}),
    },
    resources: {
      ...EMPTY_FARM_PROFILE.resources,
      ...(rec.farmSnapshot?.resources || {}),
    },
    crops: Array.isArray(rec.farmSnapshot?.crops) ? rec.farmSnapshot.crops : [],
    livestock: Array.isArray(rec.farmSnapshot?.livestock) ? rec.farmSnapshot.livestock : [],
  };
  const upgraded = generateDeterministicWinterPlan(snapshot, {
    engineMode: legacyPlan?.engineMode ?? 'local',
  });
  return {
    ...rec,
    farmSnapshot: snapshot,
    plan: {
      ...upgraded,
      id: legacyPlan?.id ?? upgraded.id,
      generatedAt: legacyPlan?.generatedAt ?? rec.createdAt,
    },
  };
}

async function getSavedPlansLocal(): Promise<SavedPlanRecord[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SAVED_PLANS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedPlanRecord[];
    return Array.isArray(parsed) ? parsed.map(normalizeSavedPlanRecord) : [];
  } catch {
    return [];
  }
}

export async function getSavedPlans(): Promise<{
  plans: SavedPlanRecord[];
  mode: 'local' | 'aws-dynamodb';
}> {
  if (getApiRuntimeInfo().isAwsConfigured) {
    try {
      const result = await callAwsLambda<{ plans: SavedPlanRecord[] }>('getSavedPlans');
      const normalized = Array.isArray(result.plans)
        ? result.plans.map(normalizeSavedPlanRecord)
        : [];
      return { plans: normalized, mode: 'aws-dynamodb' };
    } catch {
      // Fall back cleanly
    }
  }

  const plans = await getSavedPlansLocal();
  return { plans, mode: 'local' };
}

export async function deleteSavedPlan(planId: string): Promise<SavedPlanRecord[]> {
  const existing = await getSavedPlansLocal();
  const updated = existing.filter((p) => p.id !== planId);
  localStorage.setItem(STORAGE_KEYS.SAVED_PLANS, JSON.stringify(updated));
  return updated;
}

export function loadActionStatusesSync(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTION_STATUSES);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function saveActionStatusesSync(map: Record<string, string>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ACTION_STATUSES, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function loadMorningObservationsSync(): MorningAfterObservation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MORNING_LOGS);
    return raw ? (JSON.parse(raw) as MorningAfterObservation[]) : [];
  } catch {
    return [];
  }
}

export function saveMorningObservationsSync(logs: MorningAfterObservation[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.MORNING_LOGS, JSON.stringify(logs));
  } catch {
    // ignore
  }
}

export interface PersistedVillageState {
  listings: VillageResourceListing[];
  shortages: NearbyFarmShortage[];
  matches: VillageResourceMatch[];
  transfers: TransferHistoryItem[];
}

export function loadVillageStateSync(): PersistedVillageState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.VILLAGE_STATE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedVillageState;
    if (
      Array.isArray(parsed.listings) &&
      Array.isArray(parsed.shortages) &&
      Array.isArray(parsed.matches) &&
      Array.isArray(parsed.transfers)
    ) {
      return {
        listings: parsed.listings.filter((l) => !l.isSyntheticDemo),
        shortages: parsed.shortages.filter((s) => !s.isSyntheticDemo),
        matches: parsed.matches.filter((m) => !m.isSyntheticDemo),
        transfers: parsed.transfers.filter(
          (t) =>
            t.id !== 'tr-1' &&
            t.id !== 'tr-2' &&
            !t.donorName?.includes('(Demo)') &&
            !t.recipientName?.includes('(Demo)')
        ),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveVillageStateSync(state: PersistedVillageState): void {
  try {
    localStorage.setItem(STORAGE_KEYS.VILLAGE_STATE, JSON.stringify(state));
  } catch {
    // ignore storage quota
  }
}

export function clearAllLocalFarmData(): void {
  localStorage.removeItem(STORAGE_KEYS.FARM_PROFILE);
  localStorage.removeItem(STORAGE_KEYS.LAST_PLAN);
  localStorage.removeItem(STORAGE_KEYS.SAVED_PLANS);
  localStorage.removeItem(STORAGE_KEYS.ACTION_STATUSES);
  localStorage.removeItem(STORAGE_KEYS.MORNING_LOGS);
  localStorage.removeItem(STORAGE_KEYS.VILLAGE_STATE);
}
