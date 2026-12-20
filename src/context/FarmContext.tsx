import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { EMPTY_FARM_PROFILE, ILLUSTRATIVE_DEMO_FARM } from '../data/demoFarmProfile';
import {
  SYNTHETIC_DEMO_WEATHER,
  SYNTHETIC_INITIAL_ALERTS,
  SYNTHETIC_INITIAL_MATCHES,
  SYNTHETIC_INITIAL_TRANSFERS,
  SYNTHETIC_NEARBY_SHORTAGES,
  SYNTHETIC_VILLAGE_LISTINGS,
} from '../data/villageSupportData';
import { evaluateFrostRiskOrNull } from '../engine/winterRiskEngine';
import { generateDeterministicWinterPlan } from '../engine/winterRulesEngine';
import {
  clearAllLocalFarmData,
  createFarmProfile,
  deleteSavedPlan,
  generateWinterPlan,
  getApiRuntimeInfo,
  getFarmProfile,
  getLastGeneratedPlanSync,
  getSavedPlans,
  loadActionStatusesSync,
  loadMorningObservationsSync,
  loadVillageStateSync,
  saveActionStatusesSync,
  saveMorningObservationsSync,
  saveVillageStateSync,
  saveWinterPlan,
  type ApiRuntimeInfo,
} from '../services/api';
import { fetchNdmaSachetAlerts } from '../services/sachetService';
import {
  clearSavedWeatherLocation,
  fetchOpenMeteoForecast,
  getSavedWeatherLocation,
  saveWeatherLocation,
} from '../services/weatherService';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  fetchVillageSnapshot,
  flushPendingVillageQueue,
  getOfflineQueueCounts,
  submitListingStatusUpdate,
  submitMatchStatusUpdate,
  submitShortageStatusUpdate,
  submitVillageClaimAtomic,
  submitVillageOffer,
  submitVillageRequest,
  type VillagePersistenceDisclosure,
  type VillageRemoteSnapshot,
} from '../repositories/villageRepository';
import type {
  ActionCompletionStatus,
  AlertNotificationItem,
  BilingualText,
  FarmProfile,
  FrostRiskAssessment,
  LanguageCode,
  LiveWeatherReport,
  MatchStatus,
  MorningAfterObservation,
  NearbyFarmShortage,
  ResourceKey,
  RiskCategory,
  SachetAlertResponse,
  SavedPlanRecord,
  TransferHistoryItem,
  VillageResourceListing,
  VillageResourceMatch,
  WeatherLocationChoice,
  WeatherSourceState,
  WinterPlan,
} from '../types/khetkavach';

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

interface DemoVillageState {
  listings: VillageResourceListing[];
  shortages: NearbyFarmShortage[];
  matches: VillageResourceMatch[];
  transfers: TransferHistoryItem[];
}

function createInitialDemoVillageState(): DemoVillageState {
  return {
    listings: JSON.parse(JSON.stringify(SYNTHETIC_VILLAGE_LISTINGS)) as VillageResourceListing[],
    shortages: JSON.parse(JSON.stringify(SYNTHETIC_NEARBY_SHORTAGES)) as NearbyFarmShortage[],
    matches: JSON.parse(JSON.stringify(SYNTHETIC_INITIAL_MATCHES)) as VillageResourceMatch[],
    transfers: JSON.parse(JSON.stringify(SYNTHETIC_INITIAL_TRANSFERS)) as TransferHistoryItem[],
  };
}

function createInitialDemoProfile(): FarmProfile {
  return {
    ...(JSON.parse(JSON.stringify(ILLUSTRATIVE_DEMO_FARM)) as FarmProfile),
    updatedAt: new Date().toISOString(),
  };
}

function buildDemoWeatherContext() {
  return {
    placeName: SYNTHETIC_DEMO_WEATHER.location.name,
    expectedMinTempC: SYNTHETIC_DEMO_WEATHER.nightEarlyMorning.minTempC,
    coldestHourLabel: '05:00',
    windSpeedKmh: SYNTHETIC_DEMO_WEATHER.windSpeedKmh,
    humidityPct: SYNTHETIC_DEMO_WEATHER.currentHumidityPct,
    cloudCoverPct: SYNTHETIC_DEMO_WEATHER.currentCloudCoverPct,
    sunshineHours: SYNTHETIC_DEMO_WEATHER.todaySunshineHours,
  };
}

interface FarmContextValue {
  farmProfile: FarmProfile;
  isProfileEmpty: boolean;
  latestPlan: WinterPlan | null;
  savedPlans: SavedPlanRecord[];
  language: LanguageCode;
  largeText: boolean;
  isLoading: boolean;
  apiInfo: ApiRuntimeInfo;
  // Isolated Demo Mode (strictly in-memory; never touches real localStorage or backend)
  isDemoMode: boolean;
  enterDemoMode: () => void;
  exitDemoMode: () => void;
  resetDemoMode: () => void;
  // Action tracker & Morning-after inspection
  actionStatuses: Record<string, ActionCompletionStatus>;
  setActionStatus: (ruleIdOrStepKey: string, status: ActionCompletionStatus) => void;
  morningObservations: MorningAfterObservation[];
  recordMorningObservation: (
    obs: Omit<MorningAfterObservation, 'id' | 'recordedAt' | 'nextNightAdjustment'>
  ) => Promise<void>;
  // Live Weather & Frost Intelligence
  selectedWeatherLocation: WeatherLocationChoice | null;
  liveWeather: LiveWeatherReport | null;
  weatherState: WeatherSourceState;
  weatherLoading: boolean;
  weatherError: string | null;
  frostAssessment: FrostRiskAssessment | null;
  sachetResponse: SachetAlertResponse | null;
  sachetLoading: boolean;
  setWeatherLocation: (loc: WeatherLocationChoice) => Promise<void>;
  refreshWeather: (forceRefresh?: boolean) => Promise<void>;
  refreshSachet: () => Promise<void>;
  syncConditionFromWeather: () => Promise<void>;
  // Offline & Sync Queue state
  isOnline: boolean;
  pendingSyncCount: number;
  failedSyncCount: number;
  isSyncing: boolean;
  retryOfflineSync: () => Promise<void>;
  // Village Cooperation
  villageListings: VillageResourceListing[];
  nearbyShortages: NearbyFarmShortage[];
  villageMatches: VillageResourceMatch[];
  transferHistory: TransferHistoryItem[];
  villageFromServer: boolean;
  villagePersistenceDisclosure?: VillagePersistenceDisclosure;
  notifications: AlertNotificationItem[];
  unreadAlertsCount: number;
  setLanguage: (lang: LanguageCode) => void;
  setLargeText: (enabled: boolean) => void;
  saveFarmProfile: (profile: FarmProfile) => Promise<{ warning?: string }>;
  runPlanGeneration: (profileOverride?: FarmProfile) => Promise<{ plan: WinterPlan; warning?: string }>;
  saveCurrentPlan: (title: string, planToSave: WinterPlan) => Promise<SavedPlanRecord>;
  removeSavedPlan: (planId: string) => Promise<void>;
  refreshVillageState: () => Promise<void>;
  requestVillageResource: (
    listingId: string,
    quantity: number,
    details?: { requiredByDate?: string; notes?: string; contactMethod?: string }
  ) => Promise<{ ok: boolean; offlineBlocked?: boolean; conflict?: boolean; error?: string }>;
  publishFarmRequest: (params: {
    resourceKey: ResourceKey;
    resourceLabel: BilingualText;
    quantity: number;
    unit: BilingualText;
    location: string;
    requiredByDate?: string;
    notes?: string;
    contactMethod?: string;
    urgency?: RiskCategory;
  }) => Promise<{ ok: boolean; queuedOffline?: boolean; error?: string }>;
  publishFarmSurplusOffer: (params: {
    resourceKey: ResourceKey;
    resourceLabel: BilingualText;
    quantity: number;
    unit: BilingualText;
    terms: BilingualText;
    location?: string;
    contactMethod?: string;
  }) => Promise<{ ok: boolean; queuedOffline?: boolean; error?: string }>;
  updateMatchStatus: (
    matchId: string,
    nextStatus: MatchStatus
  ) => Promise<{ ok: boolean; offlineBlocked?: boolean; error?: string }>;
  updateListingStatus: (
    listingId: string,
    nextStatus: 'available' | 'requested' | 'approved' | 'completed' | 'cancelled' | 'expired'
  ) => Promise<void>;
  updateShortageStatus: (
    shortageId: string,
    nextStatus: 'available' | 'requested' | 'approved' | 'completed' | 'cancelled' | 'expired'
  ) => Promise<void>;
  markAllNotificationsRead: () => void;
  resetFarmWorkspace: () => void;
}

const FarmContext = createContext<FarmContextValue | null>(null);

function deriveMorningAdjustment(
  obs: Omit<MorningAfterObservation, 'id' | 'recordedAt' | 'nextNightAdjustment'>
): BilingualText {
  const actionsEn: string[] = [];
  const actionsHi: string[] = [];

  if (obs.shelterBeddingCondition === 'damp') {
    actionsEn.push('Replace damp shed bedding with fresh dry straw and clean floor drainage before 4:30 PM');
    actionsHi.push('शाम 4:30 बजे से पहले गीला बिछावन हटाकर सूखा पुआल बिछाएं और नाली साफ करें');
  } else if (obs.shelterBeddingCondition === 'wind_exposed') {
    actionsEn.push('Reinforce windward gunny/tarpaulin curtains on the north-west shelter side while keeping upper vent open');
    actionsHi.push('ऊपरी हवा निकासी खुली रखते हुए पशुशाला की उत्तर-पश्चिम दिशा में पर्दे और मजबूत करें');
  }

  if (obs.nurseryCondition !== 'good') {
    actionsEn.push('Open nursery cover gently during warm midday sun (10 AM–3 PM) and re-seal tightly before dusk');
    actionsHi.push('दोपहर की धूप (10 से 3 बजे) में नर्सरी कवर हल्का खोलें और शाम से पहले वापस ढक दें');
  }

  if (obs.cropCondition !== 'good') {
    actionsEn.push('Inspect frost-exposed outer plot edges and contact local KVK if leaf browning expands');
    actionsHi.push('खेत के बाहरी किनारों पर पाले का असर देखें और पत्तियाँ अधिक झुलसने पर स्थानीय KVK से संपर्क करें');
  }

  if (obs.animalCondition !== 'good') {
    actionsEn.push('Keep animals dry, offer lukewarm drinking water, and consult a veterinarian if shivering or lethargy continues');
    actionsHi.push('पशुओं को सूखा रखें, गुनगुना पानी पिलाएं और सुस्ती/कंपकंपी बनी रहने पर पशु चिकित्सक को दिखाएं');
  }

  if (obs.newProblemObserved && obs.newProblemNote?.trim()) {
    actionsEn.push(`Review new observation ("${obs.newProblemNote.trim()}") with local KVK advisor`);
    actionsHi.push(`नई दर्ज समस्या ("${obs.newProblemNote.trim()}") पर स्थानीय KVK से सलाह लें`);
  }

  if (actionsEn.length === 0) {
    return {
      en: 'Morning inspection looks stable. Maintain dry bedding, clean fodder, and pre-sunset shelter routine tonight.',
      hi: 'सुबह की जांच सामान्य रही। आज रात भी सूखा बिछावन, साफ चारा और सूर्यास्त से पहले आश्रय सुरक्षा जारी रखें।',
    };
  }

  return {
    en: actionsEn.join('. ') + '.',
    hi: actionsHi.join('। ') + '।',
  };
}

export function FarmProvider({ children }: { children: React.ReactNode }) {
  // Real user state (persisted locally & via server)
  const [realFarmProfile, setRealFarmProfile] = useState<FarmProfile>({ ...EMPTY_FARM_PROFILE });
  const [realLatestPlan, setRealLatestPlan] = useState<WinterPlan | null>(null);
  const [savedPlans, setSavedPlans] = useState<SavedPlanRecord[]>([]);

  const [realActionStatuses, setRealActionStatuses] = useState<Record<string, ActionCompletionStatus>>(
    () => loadActionStatusesSync() as Record<string, ActionCompletionStatus>
  );
  const [realMorningObservations, setRealMorningObservations] = useState<MorningAfterObservation[]>(() =>
    loadMorningObservationsSync()
  );

  // Isolated Demo Mode state (strictly in-memory; never saved to localStorage or server)
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [demoFarmProfile, setDemoFarmProfile] = useState<FarmProfile>(() => createInitialDemoProfile());
  const [demoLatestPlan, setDemoLatestPlan] = useState<WinterPlan | null>(null);
  const [demoActionStatuses, setDemoActionStatuses] = useState<Record<string, ActionCompletionStatus>>({});
  const [demoMorningObservations, setDemoMorningObservations] = useState<MorningAfterObservation[]>([]);
  const [demoVillageState, setDemoVillageState] = useState<DemoVillageState>(() =>
    createInitialDemoVillageState()
  );
  const [demoNotifications, setDemoNotifications] = useState<AlertNotificationItem[]>(() =>
    JSON.parse(JSON.stringify(SYNTHETIC_INITIAL_ALERTS)) as AlertNotificationItem[]
  );

  // Hindi-first default unless the user explicitly selected 'en'
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('khetkavach_lang');
    return saved === 'en' ? 'en' : 'hi';
  });

  const [largeText, setLargeTextState] = useState<boolean>(() => {
    return localStorage.getItem('khetkavach_large_text') === 'true';
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const apiInfo = getApiRuntimeInfo();

  const [selectedWeatherLocation, setSelectedWeatherLocation] = useState<WeatherLocationChoice | null>(() =>
    getSavedWeatherLocation()
  );
  const [liveWeather, setLiveWeather] = useState<LiveWeatherReport | null>(null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [sachetResponse, setSachetResponse] = useState<SachetAlertResponse | null>(null);
  const [sachetLoading, setSachetLoading] = useState<boolean>(false);

  const isOnline = useOnlineStatus();
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(
    () => getOfflineQueueCounts().pendingCount
  );
  const [failedSyncCount, setFailedSyncCount] = useState<number>(
    () => getOfflineQueueCounts().failedCount
  );
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Normal mode MUST start completely empty unless real user/server records exist
  const initialVillage = useMemo(() => loadVillageStateSync(), []);
  const [realVillageListings, setRealVillageListings] = useState<VillageResourceListing[]>(
    () => initialVillage?.listings ?? []
  );
  const [realNearbyShortages, setRealNearbyShortages] = useState<NearbyFarmShortage[]>(
    () => initialVillage?.shortages ?? []
  );
  const [realVillageMatches, setRealVillageMatches] = useState<VillageResourceMatch[]>(
    () => initialVillage?.matches ?? []
  );
  const [realTransferHistory, setRealTransferHistory] = useState<TransferHistoryItem[]>(
    () => initialVillage?.transfers ?? []
  );
  const [villageFromServer, setVillageFromServer] = useState<boolean>(false);
  const [villagePersistenceDisclosure, setVillagePersistenceDisclosure] = useState<
    VillagePersistenceDisclosure | undefined
  >(undefined);
  const [realNotifications, setRealNotifications] = useState<AlertNotificationItem[]>([]);

  const applyVillageSnapshot = useCallback((snapshot: VillageRemoteSnapshot) => {
    setRealVillageListings(snapshot.listings.filter((l) => !l.isSyntheticDemo));
    setRealNearbyShortages(snapshot.shortages.filter((s) => !s.isSyntheticDemo));
    setRealVillageMatches(snapshot.matches.filter((m) => !m.isSyntheticDemo));
    setRealTransferHistory(
      snapshot.transfers.filter(
        (t) =>
          t.id !== 'tr-1' &&
          t.id !== 'tr-2' &&
          !t.donorName?.includes('(Demo)') &&
          !t.recipientName?.includes('(Demo)')
      )
    );
    if (snapshot.persistenceDisclosure) {
      setVillagePersistenceDisclosure(snapshot.persistenceDisclosure);
    }
  }, []);

  const refreshQueueCounts = useCallback(() => {
    const counts = getOfflineQueueCounts();
    setPendingSyncCount(counts.pendingCount);
    setFailedSyncCount(counts.failedCount);
  }, []);

  const refreshVillageState = useCallback(async () => {
    const { snapshot, fromServer } = await fetchVillageSnapshot();
    applyVillageSnapshot(snapshot);
    setVillageFromServer(fromServer);
  }, [applyVillageSnapshot]);

  const retryOfflineSync = useCallback(async () => {
    if (!isOnline || isSyncing) return;
    const current = getOfflineQueueCounts();
    if (current.pendingCount === 0 && current.failedCount === 0) return;
    setIsSyncing(true);
    try {
      const res = await flushPendingVillageQueue();
      if (res.latestSnapshot) {
        applyVillageSnapshot(res.latestSnapshot);
        setVillageFromServer(true);
      } else if (res.syncedCount > 0) {
        await refreshVillageState();
      }
      refreshQueueCounts();
    } finally {
      setIsSyncing(false);
    }
  }, [isOnline, isSyncing, applyVillageSnapshot, refreshVillageState, refreshQueueCounts]);

  useEffect(() => {
    document.documentElement.lang = language === 'hi' ? 'hi' : 'en';
  }, [language]);

  useEffect(() => {
    document.documentElement.classList.toggle('kk-large-text', largeText);
  }, [largeText]);

  // Persist ONLY real village state (never demo state)
  useEffect(() => {
    saveVillageStateSync({
      listings: realVillageListings,
      shortages: realNearbyShortages,
      matches: realVillageMatches,
      transfers: realTransferHistory,
    });
  }, [realVillageListings, realNearbyShortages, realVillageMatches, realTransferHistory]);

  useEffect(() => {
    void refreshVillageState();
  }, [refreshVillageState]);

  useEffect(() => {
    if (isOnline && (pendingSyncCount > 0 || failedSyncCount > 0)) {
      void retryOfflineSync();
    }
  }, [isOnline, pendingSyncCount, failedSyncCount, retryOfflineSync]);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      setIsLoading(true);
      try {
        const [{ profile }, { plans }] = await Promise.all([getFarmProfile(), getSavedPlans()]);
        if (!active) return;
        setRealFarmProfile(profile);
        setSavedPlans(plans);
        if (typeof profile.location.lat === 'number' && typeof profile.location.lon === 'number') {
          const profLoc: WeatherLocationChoice = {
            name: profile.location.weatherPlaceName || profile.location.district || 'Farm Location',
            state: profile.location.state || 'India',
            district: profile.location.district || 'District',
            lat: profile.location.lat,
            lon: profile.location.lon,
            source: 'farm_profile',
          };
          setSelectedWeatherLocation(profLoc);
        }
        const cachedPlan = getLastGeneratedPlanSync();
        if (profile.crops.length > 0 || profile.livestock.length > 0) {
          if (cachedPlan) {
            setRealLatestPlan(cachedPlan);
          } else {
            const fresh = await generateWinterPlan(profile);
            if (active) setRealLatestPlan(fresh.plan);
          }
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  const refreshWeather = useCallback(
    async (forceRefresh = false) => {
      if (!selectedWeatherLocation) {
        setLiveWeather(null);
        setWeatherError(null);
        setWeatherLoading(false);
        return;
      }
      setWeatherLoading(true);
      setWeatherError(null);
      try {
        const report = await fetchOpenMeteoForecast(selectedWeatherLocation, { forceRefresh });
        setLiveWeather(report);
      } catch (err) {
        // Never keep another location's cached weather if the current location failed with no cache
        setLiveWeather(null);
        setWeatherError(err instanceof Error ? err.message : 'Unable to reach Open-Meteo API.');
      } finally {
        setWeatherLoading(false);
      }
    },
    [selectedWeatherLocation]
  );

  const refreshSachet = useCallback(async () => {
    const state = realFarmProfile.location.state || selectedWeatherLocation?.state;
    const district = realFarmProfile.location.district || selectedWeatherLocation?.district;
    if (!state && !district) {
      setSachetResponse(null);
      setSachetLoading(false);
      return;
    }
    setSachetLoading(true);
    try {
      const res = await fetchNdmaSachetAlerts({
        state: state || '',
        district: district || '',
      });
      setSachetResponse(res);
    } finally {
      setSachetLoading(false);
    }
  }, [
    realFarmProfile.location.state,
    realFarmProfile.location.district,
    selectedWeatherLocation?.state,
    selectedWeatherLocation?.district,
  ]);

  useEffect(() => {
    if (!selectedWeatherLocation) return;
    void refreshWeather(false);
  }, [selectedWeatherLocation, refreshWeather]);

  useEffect(() => {
    if (!realFarmProfile.location.state && !selectedWeatherLocation?.state) return;
    void refreshSachet();
  }, [realFarmProfile.location.state, selectedWeatherLocation?.state, refreshSachet]);

  const setWeatherLocation = useCallback(async (loc: WeatherLocationChoice) => {
    saveWeatherLocation(loc);
    setLiveWeather(null);
    setWeatherError(null);
    setSelectedWeatherLocation(loc);
  }, []);

  // Effective weather & provenance state
  const effectiveWeather: LiveWeatherReport | null = useMemo(
    () => (isDemoMode ? SYNTHETIC_DEMO_WEATHER : liveWeather),
    [isDemoMode, liveWeather]
  );

  const weatherState: WeatherSourceState = useMemo(() => {
    if (isDemoMode) return 'demo';
    if (!effectiveWeather) return 'unavailable';
    if (effectiveWeather.fromCache || Boolean(weatherError)) return 'cached';
    return 'live';
  }, [isDemoMode, effectiveWeather, weatherError]);

  const frostAssessment: FrostRiskAssessment | null = useMemo(
    () => evaluateFrostRiskOrNull(effectiveWeather),
    [effectiveWeather]
  );

  const weatherContextObj = useMemo(() => {
    if (!effectiveWeather || !frostAssessment) return undefined;
    return {
      placeName: isDemoMode
        ? SYNTHETIC_DEMO_WEATHER.location.name
        : selectedWeatherLocation?.name || effectiveWeather.location.name,
      expectedMinTempC: frostAssessment.expectedMinTempC,
      coldestHourLabel: frostAssessment.coldestHourLabel,
      windSpeedKmh: effectiveWeather.windSpeedKmh,
      humidityPct: effectiveWeather.currentHumidityPct,
      cloudCoverPct: effectiveWeather.currentCloudCoverPct,
      sunshineHours: effectiveWeather.todaySunshineHours,
    };
  }, [effectiveWeather, frostAssessment, isDemoMode, selectedWeatherLocation?.name]);

  const enterDemoMode = useCallback(() => {
    const freshDemoProfile = createInitialDemoProfile();
    const freshDemoPlan = generateDeterministicWinterPlan(freshDemoProfile, {
      engineMode: 'local',
      isDemo: true,
      weatherContext: buildDemoWeatherContext(),
    });
    setDemoFarmProfile(freshDemoProfile);
    setDemoLatestPlan(freshDemoPlan);
    setDemoVillageState(createInitialDemoVillageState());
    setDemoActionStatuses({});
    setDemoMorningObservations([]);
    setDemoNotifications(
      JSON.parse(JSON.stringify(SYNTHETIC_INITIAL_ALERTS)) as AlertNotificationItem[]
    );
    setIsDemoMode(true);
  }, []);

  const exitDemoMode = useCallback(() => {
    setIsDemoMode(false);
  }, []);

  const resetDemoMode = useCallback(() => {
    const freshDemoProfile = createInitialDemoProfile();
    const freshDemoPlan = generateDeterministicWinterPlan(freshDemoProfile, {
      engineMode: 'local',
      isDemo: true,
      weatherContext: buildDemoWeatherContext(),
    });
    setDemoFarmProfile(freshDemoProfile);
    setDemoLatestPlan(freshDemoPlan);
    setDemoVillageState(createInitialDemoVillageState());
    setDemoActionStatuses({});
    setDemoMorningObservations([]);
    setDemoNotifications(
      JSON.parse(JSON.stringify(SYNTHETIC_INITIAL_ALERTS)) as AlertNotificationItem[]
    );
  }, []);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem('khetkavach_lang', lang);
  }, []);

  const setLargeText = useCallback((enabled: boolean) => {
    setLargeTextState(enabled);
    localStorage.setItem('khetkavach_large_text', String(enabled));
  }, []);

  const setActionStatus = useCallback(
    (key: string, status: ActionCompletionStatus) => {
      if (isDemoMode) {
        setDemoActionStatuses((prev) => ({ ...prev, [key]: status }));
        return;
      }
      setRealActionStatuses((prev) => {
        const next = { ...prev, [key]: status };
        saveActionStatusesSync(next);
        return next;
      });
    },
    [isDemoMode]
  );

  const saveFarmProfile = useCallback(
    async (profile: FarmProfile) => {
      if (isDemoMode) {
        const updatedDemo: FarmProfile = {
          ...profile,
          updatedAt: new Date().toISOString(),
        };
        const generated = generateDeterministicWinterPlan(updatedDemo, {
          engineMode: 'local',
          isDemo: true,
          weatherContext: buildDemoWeatherContext(),
          latestObservation: demoMorningObservations[0] ?? null,
        });
        setDemoFarmProfile(updatedDemo);
        setDemoLatestPlan(generated);
        return {};
      }

      const res = await createFarmProfile(profile);
      setRealFarmProfile(res.profile);
      if (typeof res.profile.location.lat === 'number' && typeof res.profile.location.lon === 'number') {
        const locChoice: WeatherLocationChoice = {
          name:
            res.profile.location.weatherPlaceName ||
            res.profile.location.district ||
            selectedWeatherLocation?.name ||
            'Farm Location',
          state: res.profile.location.state,
          district: res.profile.location.district,
          lat: res.profile.location.lat,
          lon: res.profile.location.lon,
          source: 'farm_profile',
        };
        saveWeatherLocation(locChoice);
        setSelectedWeatherLocation(locChoice);
      }
      const generated = await generateWinterPlan(res.profile, {
        weatherContext: weatherContextObj,
        latestObservation: realMorningObservations[0] ?? null,
      });
      setRealLatestPlan(generated.plan);
      setRealNotifications((prev) => [
        {
          id: `al-${Date.now()}`,
          timestamp: new Date().toISOString(),
          category: 'winter_risk',
          title: {
            en: 'Protection Plan Updated',
            hi: 'शीत सुरक्षा योजना अपडेट की गई',
          },
          message: {
            en: `Evaluated ${generated.plan.cropPriorities.length} crop(s) and ${generated.plan.livestockPriorities.length} livestock group(s).`,
            hi: `${generated.plan.cropPriorities.length} फसल और ${generated.plan.livestockPriorities.length} पशुधन समूहों का मूल्यांकन पूरा हुआ।`,
          },
          read: false,
        },
        ...prev,
      ]);
      return { warning: res.warning || generated.warning };
    },
    [
      isDemoMode,
      demoMorningObservations,
      selectedWeatherLocation?.name,
      weatherContextObj,
      realMorningObservations,
    ]
  );

  const recordMorningObservation = useCallback(
    async (obsInput: Omit<MorningAfterObservation, 'id' | 'recordedAt' | 'nextNightAdjustment'>) => {
      const entry: MorningAfterObservation = {
        ...obsInput,
        id: `obs-${Date.now()}`,
        recordedAt: new Date().toISOString(),
        nextNightAdjustment: deriveMorningAdjustment(obsInput),
      };

      if (isDemoMode) {
        const nextLogs = [entry, ...demoMorningObservations].slice(0, 15);
        setDemoMorningObservations(nextLogs);
        if (demoFarmProfile.crops.length > 0 || demoFarmProfile.livestock.length > 0) {
          const updatedPlan = generateDeterministicWinterPlan(demoFarmProfile, {
            engineMode: 'local',
            isDemo: true,
            weatherContext: buildDemoWeatherContext(),
            latestObservation: entry,
          });
          setDemoLatestPlan(updatedPlan);
        }
        return;
      }

      const nextLogs = [entry, ...realMorningObservations].slice(0, 15);
      setRealMorningObservations(nextLogs);
      saveMorningObservationsSync(nextLogs);

      if (realFarmProfile.crops.length > 0 || realFarmProfile.livestock.length > 0) {
        const res = await generateWinterPlan(realFarmProfile, {
          weatherContext: weatherContextObj,
          latestObservation: entry,
        });
        setRealLatestPlan(res.plan);
      }
    },
    [
      isDemoMode,
      demoMorningObservations,
      demoFarmProfile,
      realMorningObservations,
      realFarmProfile,
      weatherContextObj,
    ]
  );

  const activeFarmProfile = isDemoMode ? demoFarmProfile : realFarmProfile;

  const syncConditionFromWeather = useCallback(async () => {
    if (!frostAssessment) return;
    const isEmpty =
      activeFarmProfile.crops.length === 0 &&
      activeFarmProfile.livestock.length === 0 &&
      !activeFarmProfile.location.state;
    if (isEmpty) return;
    await saveFarmProfile({
      ...activeFarmProfile,
      winterCondition: frostAssessment.derivedWinterCondition,
    });
  }, [frostAssessment, activeFarmProfile, saveFarmProfile]);

  const runPlanGeneration = useCallback(
    async (profileOverride?: FarmProfile) => {
      if (isDemoMode) {
        const target = profileOverride ?? demoFarmProfile;
        const plan = generateDeterministicWinterPlan(target, {
          engineMode: 'local',
          isDemo: true,
          weatherContext: buildDemoWeatherContext(),
          latestObservation: demoMorningObservations[0] ?? null,
        });
        setDemoLatestPlan(plan);
        return { plan };
      }

      const target = profileOverride ?? realFarmProfile;
      const res = await generateWinterPlan(target, {
        weatherContext: weatherContextObj,
        latestObservation: realMorningObservations[0] ?? null,
      });
      setRealLatestPlan(res.plan);
      return { plan: res.plan, warning: res.warning };
    },
    [
      isDemoMode,
      demoFarmProfile,
      demoMorningObservations,
      realFarmProfile,
      weatherContextObj,
      realMorningObservations,
    ]
  );

  const saveCurrentPlan = useCallback(
    async (title: string, planToSave: WinterPlan) => {
      if (isDemoMode) {
        // In Demo Mode, do NOT pollute real saved plans in localStorage
        return {
          id: `demo-saved-${Date.now()}`,
          title: title.trim() || 'Demo Plan (Unsaved Preview)',
          createdAt: new Date().toISOString(),
          farmSnapshot: JSON.parse(JSON.stringify(demoFarmProfile)) as FarmProfile,
          plan: JSON.parse(JSON.stringify(planToSave)) as WinterPlan,
          storageMode: 'local' as const,
        };
      }
      const res = await saveWinterPlan(title, realFarmProfile, planToSave);
      setSavedPlans((prev) => [res.record, ...prev]);
      return res.record;
    },
    [isDemoMode, demoFarmProfile, realFarmProfile]
  );

  const removeSavedPlan = useCallback(
    async (planId: string) => {
      if (isDemoMode) return;
      const updated = await deleteSavedPlan(planId);
      setSavedPlans(updated);
    },
    [isDemoMode]
  );

  const requestVillageResource = useCallback(
    async (
      listingId: string,
      quantity: number,
      details?: { requiredByDate?: string; notes?: string; contactMethod?: string }
    ): Promise<{ ok: boolean; offlineBlocked?: boolean; conflict?: boolean; error?: string }> => {
      const currentListings = isDemoMode ? demoVillageState.listings : realVillageListings;
      const listing = currentListings.find((l) => l.id === listingId);
      if (!listing || quantity <= 0 || listing.status === 'cancelled' || listing.status === 'expired') {
        return {
          ok: false,
          error: language === 'hi' ? 'यह संसाधन सूची अब उपलब्ध नहीं है।' : 'Listing unavailable.',
        };
      }

      const recipientLabel =
        activeFarmProfile.farmerName?.trim() || (language === 'hi' ? 'मेरा खेत' : 'Your Farm');
      const recipientVillage =
        activeFarmProfile.location.village ||
        activeFarmProfile.location.district ||
        (language === 'hi' ? 'स्थानीय गाँव' : 'Local Village');

      if (isDemoMode) {
        if (quantity > listing.quantityAvailable) {
          return {
            ok: false,
            conflict: true,
            error: language === 'hi' ? 'पर्याप्त स्टॉक उपलब्ध नहीं है।' : 'Insufficient stock.',
          };
        }
        const now = new Date().toISOString();
        const remaining = Math.max(0, listing.quantityAvailable - quantity);
        setDemoVillageState((prev) => ({
          ...prev,
          listings: prev.listings.map((l) =>
            l.id === listingId
              ? { ...l, quantityAvailable: remaining, status: remaining === 0 ? 'requested' : 'available' }
              : l
          ),
          matches: [
            {
              id: `demo-match-${Date.now()}`,
              listingId,
              donorName: listing.donorName,
              donorVillage: listing.village,
              recipientName: recipientLabel,
              recipientVillage,
              distanceKm: null,
              resourceKey: listing.resourceKey,
              resourceLabel: listing.resourceLabel,
              quantityAvailable: listing.quantityAvailable,
              quantityRequested: quantity,
              unit: listing.unit,
              matchReason: {
                en: 'Demo preview request recorded in memory.',
                hi: 'डेमो मोड में सहयोग अनुरोध अस्थायी रूप से दर्ज किया गया।',
              },
              status: 'requested',
              updatedAt: now,
              isSyntheticDemo: true,
            },
            ...prev.matches,
          ],
          transfers: [
            {
              id: `demo-tr-${Date.now()}`,
              timestamp: now,
              actionType: 'request_sent',
              donorName: listing.donorName,
              recipientName: recipientLabel,
              resourceLabel: listing.resourceLabel,
              quantity,
              unit: listing.unit,
              note: {
                en: 'Demo preview claim (not persisted to server).',
                hi: 'डेमो पूर्वावलोकन अनुरोध (वास्तविक सर्वर पर सहेजा नहीं गया)।',
              },
            },
            ...prev.transfers,
          ],
        }));
        return { ok: true };
      }

      const computedDist = calcDistanceKm(
        realFarmProfile.location.lat,
        realFarmProfile.location.lon,
        listing.lat,
        listing.lon
      );

      const res = await submitVillageClaimAtomic({
        listingId,
        quantity,
        recipientName: recipientLabel,
        recipientVillage,
        recipientDistrict: realFarmProfile.location.district,
        distanceKm: computedDist,
        requiredByDate: details?.requiredByDate,
        notes: details?.notes,
        contactMethod: details?.contactMethod || listing.contactMethod,
      });

      if (res.snapshot) {
        applyVillageSnapshot(res.snapshot);
        setVillageFromServer(true);
      }

      if (!res.ok) {
        return {
          ok: false,
          offlineBlocked: res.offlineBlocked,
          conflict: res.conflict,
          error: res.error,
        };
      }

      setRealNotifications((prev) => [
        {
          id: `al-${Date.now()}`,
          timestamp: new Date().toISOString(),
          category: 'village_match',
          title: {
            en: `Request Sent to ${listing.donorName}`,
            hi: `${listing.donorName} को सहयोग अनुरोध भेजा गया`,
          },
          message: {
            en: `Requested ${quantity} ${listing.unit.en} of ${listing.resourceLabel.en}.`,
            hi: `${quantity} ${listing.unit.hi} ${listing.resourceLabel.hi} का अनुरोध दर्ज हुआ।`,
          },
          read: false,
        },
        ...prev,
      ]);
      return { ok: true };
    },
    [
      isDemoMode,
      demoVillageState.listings,
      realVillageListings,
      language,
      activeFarmProfile,
      realFarmProfile,
      applyVillageSnapshot,
    ]
  );

  const publishFarmRequest = useCallback(
    async (params: {
      resourceKey: ResourceKey;
      resourceLabel: BilingualText;
      quantity: number;
      unit: BilingualText;
      location: string;
      requiredByDate?: string;
      notes?: string;
      contactMethod?: string;
      urgency?: RiskCategory;
    }): Promise<{ ok: boolean; queuedOffline?: boolean; error?: string }> => {
      if (params.quantity <= 0) {
        return { ok: false, error: 'Positive quantity is required.' };
      }
      const farmerName =
        activeFarmProfile.farmerName?.trim() || (language === 'hi' ? 'मेरा खेत' : 'Your Farm');
      const village = params.location.trim() || activeFarmProfile.location.district || 'Local Village';

      if (isDemoMode) {
        const now = new Date().toISOString();
        setDemoVillageState((prev) => ({
          ...prev,
          shortages: [
            {
              id: `demo-short-${Date.now()}`,
              farmerName,
              village,
              distanceKm: null,
              atRiskAsset: {
                en: params.notes?.trim() || 'Demo farm winter protection request',
                hi: params.notes?.trim() || 'डेमो खेत की शीत सुरक्षा आवश्यकता',
              },
              resourceKey: params.resourceKey,
              resourceLabel: params.resourceLabel,
              quantityNeeded: params.quantity,
              unit: params.unit,
              requiredByDate: params.requiredByDate || now.slice(0, 10),
              createdAt: now,
              status: 'requested',
              urgency: params.urgency ?? 'High',
              isSyntheticDemo: true,
            },
            ...prev.shortages,
          ],
        }));
        return { ok: true };
      }

      const res = await submitVillageRequest({
        farmerName,
        village,
        lat: realFarmProfile.location.lat,
        lon: realFarmProfile.location.lon,
        resourceKey: params.resourceKey,
        resourceLabel: params.resourceLabel,
        quantity: params.quantity,
        unit: params.unit,
        requiredByDate: params.requiredByDate,
        notes: params.notes,
        contactMethod: params.contactMethod,
        urgency: params.urgency ?? 'High',
      });

      refreshQueueCounts();

      if (res.snapshot) {
        applyVillageSnapshot(res.snapshot);
        setVillageFromServer(true);
      }

      if (res.queuedOffline) {
        setRealNotifications((prev) => [
          {
            id: `al-${Date.now()}`,
            timestamp: new Date().toISOString(),
            category: 'resource_shortage',
            title: {
              en: 'Request Queued Offline (Not Confirmed)',
              hi: 'ऑफ़लाइन कतार में सहेजा गया (पुष्टि नहीं हुई)',
            },
            message: {
              en: `Saved locally; will sync ${params.quantity} ${params.unit.en} of ${params.resourceLabel.en} when online.`,
              hi: `इंटरनेट आने पर ${params.quantity} ${params.unit.hi} ${params.resourceLabel.hi} का अनुरोध भेजा जाएगा (अभी पुष्टि नहीं हुई)।`,
            },
            read: false,
          },
          ...prev,
        ]);
        return { ok: true, queuedOffline: true };
      }

      if (!res.ok) {
        return { ok: false, error: res.error };
      }

      setRealNotifications((prev) => [
        {
          id: `al-${Date.now()}`,
          timestamp: new Date().toISOString(),
          category: 'resource_shortage',
          title: {
            en: 'Resource Request Published',
            hi: 'संसाधन आवश्यकता गाँव सूची में जुड़ी',
          },
          message: {
            en: `Requested ${params.quantity} ${params.unit.en} of ${params.resourceLabel.en}.`,
            hi: `${params.quantity} ${params.unit.hi} ${params.resourceLabel.hi} का अनुरोध प्रकाशित हुआ।`,
          },
          read: false,
        },
        ...prev,
      ]);
      return { ok: true };
    },
    [
      isDemoMode,
      activeFarmProfile,
      realFarmProfile,
      language,
      applyVillageSnapshot,
      refreshQueueCounts,
    ]
  );

  const publishFarmSurplusOffer = useCallback(
    async (params: {
      resourceKey: ResourceKey;
      resourceLabel: BilingualText;
      quantity: number;
      unit: BilingualText;
      terms: BilingualText;
      location?: string;
      contactMethod?: string;
    }): Promise<{ ok: boolean; queuedOffline?: boolean; error?: string }> => {
      if (params.quantity <= 0) {
        return { ok: false, error: 'Offer quantity must be greater than zero.' };
      }
      const donorName =
        activeFarmProfile.farmerName?.trim() ||
        (language === 'hi' ? 'मेरा खेत (सुरक्षित अतिरिक्त)' : 'Your Farm (Safe Surplus)');
      const village =
        params.location?.trim() ||
        [activeFarmProfile.location.village, activeFarmProfile.location.district]
          .filter(Boolean)
          .join(', ') ||
        (language === 'hi' ? 'स्थानीय गाँव' : 'Local Farm');

      if (isDemoMode) {
        const now = new Date().toISOString();
        setDemoVillageState((prev) => ({
          ...prev,
          listings: [
            {
              id: `demo-vil-${Date.now()}`,
              donorName,
              village,
              distanceKm: null,
              resourceKey: params.resourceKey,
              resourceLabel: params.resourceLabel,
              quantityAvailable: params.quantity,
              unit: params.unit,
              sharingTerms: params.terms,
              verifiedSafeNote: {
                en: 'Demo preview surplus (self-reported, identity not verified).',
                hi: 'डेमो उदाहरण स्टॉक (नाम स्वयं दर्ज, पहचान सत्यापित नहीं)।',
              },
              contactMethod: params.contactMethod,
              createdAt: now,
              status: 'available',
              isSyntheticDemo: true,
            },
            ...prev.listings,
          ],
        }));
        return { ok: true };
      }

      const res = await submitVillageOffer({
        donorName,
        village,
        lat: realFarmProfile.location.lat,
        lon: realFarmProfile.location.lon,
        resourceKey: params.resourceKey,
        resourceLabel: params.resourceLabel,
        quantity: params.quantity,
        unit: params.unit,
        sharingTerms: params.terms,
        verifiedSafeNote: {
          en: `Safe surplus calculated after farm needs and ${realFarmProfile.safetyReservePct ?? 15}% safety reserve (identity not verified).`,
          hi: `खेत की जरूरत व ${realFarmProfile.safetyReservePct ?? 15}% सुरक्षा रिज़र्व घटाने के बाद अतिरिक्त स्टॉक (पहचान सत्यापित नहीं)।`,
        },
        contactMethod: params.contactMethod,
      });

      refreshQueueCounts();

      if (res.snapshot) {
        applyVillageSnapshot(res.snapshot);
        setVillageFromServer(true);
      }

      if (res.queuedOffline) {
        return { ok: true, queuedOffline: true };
      }

      if (!res.ok) {
        return { ok: false, error: res.error };
      }

      setRealNotifications((prev) => [
        {
          id: `al-${Date.now()}`,
          timestamp: new Date().toISOString(),
          category: 'village_match',
          title: {
            en: 'Safe Surplus Listed for Village',
            hi: 'गाँव सहयोग हेतु सुरक्षित अतिरिक्त संसाधन जोड़ा गया',
          },
          message: {
            en: `Offered ${params.quantity} ${params.unit.en} of ${params.resourceLabel.en} without reducing your reserve.`,
            hi: `आपके आरक्षित स्टॉक को सुरक्षित रखते हुए ${params.quantity} ${params.unit.hi} ${params.resourceLabel.hi} साझा करने के लिए जोड़ा गया।`,
          },
          read: false,
        },
        ...prev,
      ]);
      return { ok: true };
    },
    [
      isDemoMode,
      activeFarmProfile,
      realFarmProfile,
      language,
      applyVillageSnapshot,
      refreshQueueCounts,
    ]
  );

  const updateListingStatus = useCallback(
    async (
      listingId: string,
      nextStatus: 'available' | 'requested' | 'approved' | 'completed' | 'cancelled' | 'expired'
    ) => {
      if (isDemoMode) {
        setDemoVillageState((prev) => ({
          ...prev,
          listings: prev.listings.map((l) => (l.id === listingId ? { ...l, status: nextStatus } : l)),
        }));
        return;
      }
      const res = await submitListingStatusUpdate(listingId, nextStatus);
      if (res.snapshot) {
        applyVillageSnapshot(res.snapshot);
      } else {
        setRealVillageListings((prev) =>
          prev.map((l) => (l.id === listingId ? { ...l, status: nextStatus } : l))
        );
      }
    },
    [isDemoMode, applyVillageSnapshot]
  );

  const updateShortageStatus = useCallback(
    async (
      shortageId: string,
      nextStatus: 'available' | 'requested' | 'approved' | 'completed' | 'cancelled' | 'expired'
    ) => {
      if (isDemoMode) {
        setDemoVillageState((prev) => ({
          ...prev,
          shortages: prev.shortages.map((s) => (s.id === shortageId ? { ...s, status: nextStatus } : s)),
        }));
        return;
      }
      const res = await submitShortageStatusUpdate(shortageId, nextStatus);
      if (res.snapshot) {
        applyVillageSnapshot(res.snapshot);
      } else {
        setRealNearbyShortages((prev) =>
          prev.map((s) => (s.id === shortageId ? { ...s, status: nextStatus } : s))
        );
      }
    },
    [isDemoMode, applyVillageSnapshot]
  );

  const updateMatchStatus = useCallback(
    async (
      matchId: string,
      nextStatus: MatchStatus
    ): Promise<{ ok: boolean; offlineBlocked?: boolean; error?: string }> => {
      if (isDemoMode) {
        setDemoVillageState((prev) => ({
          ...prev,
          matches: prev.matches.map((m) =>
            m.id === matchId ? { ...m, status: nextStatus, updatedAt: new Date().toISOString() } : m
          ),
        }));
        return { ok: true };
      }
      const res = await submitMatchStatusUpdate(matchId, nextStatus);
      if (res.snapshot) {
        applyVillageSnapshot(res.snapshot);
        setVillageFromServer(true);
      }
      return {
        ok: res.ok,
        offlineBlocked: res.offlineBlocked,
        error: res.error,
      };
    },
    [isDemoMode, applyVillageSnapshot]
  );

  const markAllNotificationsRead = useCallback(() => {
    if (isDemoMode) {
      setDemoNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      return;
    }
    setRealNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, [isDemoMode]);

  const resetFarmWorkspace = useCallback(() => {
    setIsDemoMode(false);
    clearAllLocalFarmData();
    clearSavedWeatherLocation();
    setSelectedWeatherLocation(null);
    setLiveWeather(null);
    setWeatherError(null);
    setSachetResponse(null);
    setRealFarmProfile({ ...EMPTY_FARM_PROFILE });
    setRealLatestPlan(null);
    setSavedPlans([]);
    setRealActionStatuses({});
    setRealMorningObservations([]);
    setRealNotifications([]);
    void refreshVillageState();
  }, [refreshVillageState]);

  const exposedFarmProfile = isDemoMode ? demoFarmProfile : realFarmProfile;
  const exposedLatestPlan = isDemoMode ? demoLatestPlan : realLatestPlan;
  const exposedActionStatuses = isDemoMode ? demoActionStatuses : realActionStatuses;
  const exposedMorningObservations = isDemoMode ? demoMorningObservations : realMorningObservations;
  const exposedVillageListings = isDemoMode ? demoVillageState.listings : realVillageListings;
  const exposedNearbyShortages = isDemoMode ? demoVillageState.shortages : realNearbyShortages;
  const exposedVillageMatches = isDemoMode ? demoVillageState.matches : realVillageMatches;
  const exposedTransferHistory = isDemoMode ? demoVillageState.transfers : realTransferHistory;
  const exposedNotifications = isDemoMode ? demoNotifications : realNotifications;

  const isProfileEmpty =
    exposedFarmProfile.crops.length === 0 &&
    exposedFarmProfile.livestock.length === 0 &&
    !exposedFarmProfile.location.state;

  const unreadAlertsCount = exposedNotifications.filter((n) => !n.read).length;

  return (
    <FarmContext.Provider
      value={{
        farmProfile: exposedFarmProfile,
        isProfileEmpty,
        latestPlan: exposedLatestPlan,
        savedPlans,
        language,
        largeText,
        isLoading,
        apiInfo,
        isDemoMode,
        enterDemoMode,
        exitDemoMode,
        resetDemoMode,
        isOnline,
        pendingSyncCount,
        failedSyncCount,
        isSyncing,
        retryOfflineSync,
        actionStatuses: exposedActionStatuses,
        setActionStatus,
        morningObservations: exposedMorningObservations,
        recordMorningObservation,
        selectedWeatherLocation: isDemoMode ? SYNTHETIC_DEMO_WEATHER.location : selectedWeatherLocation,
        liveWeather: effectiveWeather,
        weatherState,
        weatherLoading,
        weatherError,
        frostAssessment,
        sachetResponse,
        sachetLoading,
        setWeatherLocation,
        refreshWeather,
        refreshSachet,
        syncConditionFromWeather,
        villageListings: exposedVillageListings,
        nearbyShortages: exposedNearbyShortages,
        villageMatches: exposedVillageMatches,
        transferHistory: exposedTransferHistory,
        villageFromServer: isDemoMode ? false : villageFromServer,
        villagePersistenceDisclosure: isDemoMode ? undefined : villagePersistenceDisclosure,
        notifications: exposedNotifications,
        unreadAlertsCount,
        setLanguage,
        setLargeText,
        saveFarmProfile,
        runPlanGeneration,
        saveCurrentPlan,
        removeSavedPlan,
        refreshVillageState,
        requestVillageResource,
        publishFarmRequest,
        publishFarmSurplusOffer,
        updateMatchStatus,
        updateListingStatus,
        updateShortageStatus,
        markAllNotificationsRead,
        resetFarmWorkspace,
      }}
    >
      {children}
    </FarmContext.Provider>
  );
}

export function useFarmContext(): FarmContextValue {
  const ctx = useContext(FarmContext);
  if (!ctx) {
    throw new Error('useFarmContext must be used inside FarmProvider');
  }
  return ctx;
}
