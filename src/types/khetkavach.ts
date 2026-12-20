export type LanguageCode = 'en' | 'hi';

export interface BilingualText {
  en: string;
  hi: string;
}

export type WinterCondition =
  | 'normal_winter'
  | 'dense_fog'
  | 'frost_risk'
  | 'cold_wave';

export type CropGrowthStage =
  | 'sowing'
  | 'seedling'
  | 'early_growth'
  | 'vegetative'
  | 'flowering'
  | 'fruiting'
  | 'pod_grain_filling'
  | 'maturity'
  | 'harvested';

export type AreaUnit = 'acre' | 'hectare' | 'bigha';
export type IrrigationAvailability = 'yes' | 'no' | 'not_sure';

export type LivestockAgeGroup = 'young' | 'adult' | 'old';
export type LivestockSpecialCondition = 'none' | 'lactating' | 'pregnant' | 'weak_recovering';

export type LivestockVulnerability =
  | 'healthy_adult'
  | 'lactating'
  | 'young_calf'
  | 'pregnant'
  | 'aged_sick';

export type ShelterType = 'pucca_shed' | 'semi_covered' | 'open_thatch' | 'open_yard';
export type ShelterCondition = 'good' | 'drafty' | 'damp_floor' | 'needs_repair';

export interface CropEntry {
  id: string;
  cropKey: string;
  cropLabel: string;
  customCropName?: string;
  areaAcres: number; // canonical value in acres used by rules engine
  areaInputValue?: number; // raw user-entered value in chosen unit
  areaUnit?: AreaUnit;
  sowingDate?: string; // optional YYYY-MM-DD
  growthStage: CropGrowthStage;
  irrigationAvailable?: IrrigationAvailability;
  concern?: string;
}

export interface LivestockEntry {
  id: string;
  animalKey: string;
  animalLabel: string;
  customAnimalName?: string;
  count: number;
  ageGroup?: LivestockAgeGroup;
  specialCondition?: LivestockSpecialCondition;
  vulnerability: LivestockVulnerability;
}

export type ResourceAvailabilityState = 'available' | 'not_available' | 'not_sure';
export type WeightUnit = 'kg' | 'quintal' | 'bori';

export interface ResourceFieldMeta {
  status: ResourceAvailabilityState;
  rawValue: number | null; // null means omitted or not sure — never silently coerced to 0
  unit?: WeightUnit;
  committedToOtherUse?: boolean;
  committedQuantity?: number | null;
}

export interface FarmResourcesInventoryMeta {
  dryStraw: ResourceFieldMeta;
  tarpaulinSheets: ResourceFieldMeta;
  gunnyBags: ResourceFieldMeta;
  dryFodder: ResourceFieldMeta;
  greenFodder: ResourceFieldMeta;
  cropCoverMaterial: ResourceFieldMeta;
  mulch: ResourceFieldMeta;
  labour: ResourceFieldMeta;
  budget: ResourceFieldMeta;
  shelterType: ShelterType;
  shelterCondition: ShelterCondition;
}

export interface ExistingProtectionMeta {
  cropCoverAvailable: boolean;
  cropCoverDetails?: string;
  livestockShelterAvailable: boolean;
  livestockShelterDetails?: string;
  windProtectionAvailable: boolean;
  windProtectionDetails?: string;
  drainageAvailable: boolean;
  drainageDetails?: string;
  otherProtectionNotes?: string;
}

export type FarmerProblemKey =
  | 'frost_risk'
  | 'leaves_yellowing'
  | 'cold_effect_plants'
  | 'livestock_chilled'
  | 'dense_fog'
  | 'fodder_shortage'
  | 'shelter_shortage'
  | 'none_currently'
  | 'other';

export interface FarmerProblemReport {
  problems: FarmerProblemKey[];
  otherProblemText?: string;
  notes?: string;
  photoName?: string;
  photoDataUrl?: string; // local preview reference only — never analyzed/diagnosed by AI
  reportedAt?: string;
}

export interface FarmResources {
  dryStrawKg: number;
  mulchKg: number;
  coveringSheets: number; // combined effective tarpaulin + gunny/crop-cover sheets
  fodderKg: number; // combined dry + green fodder equivalent
  labourUnits: number; // available adult person-days for urgent winter prep
  budgetInr: number;
}

export interface FarmLocation {
  state: string;
  district: string;
  block: string;
  village?: string;
  lat?: number;
  lon?: number;
  weatherPlaceName?: string;
}

export interface FarmProfile {
  id: string;
  farmerName?: string;
  location: FarmLocation;
  crops: CropEntry[];
  livestock: LivestockEntry[];
  resources: FarmResources;
  inventoryMeta?: FarmResourcesInventoryMeta;
  existingProtection?: ExistingProtectionMeta;
  problemReport?: FarmerProblemReport;
  bighaAcresConversion?: number; // configurable region-specific acres per Bigha (default 0.625)
  safetyReservePct?: number; // configurable safety reserve % for Village Surplus (default 15)
  winterCondition: WinterCondition;
  updatedAt: string;
}

export type ResourceKey =
  | 'dryStrawKg'
  | 'mulchKg'
  | 'coveringSheets'
  | 'fodderKg'
  | 'labourUnits'
  | 'budgetInr';

export interface ResourceRequirementBundle {
  dryStrawKg?: number;
  mulchKg?: number;
  coveringSheets?: number;
  fodderKg?: number;
  labourUnits?: number;
}

export type VisualGuideId =
  | 'calf_shelter'
  | 'dairy_shelter'
  | 'small_ruminant_shelter'
  | 'poultry_shelter'
  | 'nursery_cover'
  | 'mustard_irrigation'
  | 'potato_ridge_mulch'
  | 'wheat_winter_care'
  | 'pulse_frost_care'
  | 'fog_inspection';

export interface AgriculturalRule {
  ruleId: string;
  sourceReference: string;
  category: 'crop' | 'livestock';
  subjectKeys: string[];
  stagesOrVulnerabilities: string[];
  conditions: WinterCondition[];
  regionApplicability: string;
  baseRiskScore: number;
  verifiedCalculationAvailable: boolean;
  visualGuideId: VisualGuideId;
  timingCategory: 'before_sunset' | 'overnight_dawn' | 'morning';
  perUnitNeed?: {
    dryStrawKg?: number;
    mulchKg?: number;
    coveringSheets?: number;
    fodderKg?: number;
    labourUnits?: number;
  };
  recommendation: BilingualText;
  actionSteps: BilingualText[];
  reasonTemplate: BilingualText;
  safetyNotes: BilingualText;
  fallbackAlternative: BilingualText;
}

export type RiskCategory = 'Critical' | 'High' | 'Moderate' | 'Low';
export type FeasibilityStatus =
  | 'Feasible'
  | 'Partially Covered'
  | 'Resource Constrained'
  | 'Guidance Only';

export interface CropPriorityResult {
  cropId: string;
  cropName: string;
  cropKey: string;
  areaAcres: number;
  growthStage: CropGrowthStage;
  irrigationAvailable: IrrigationAvailability;
  concern?: string;
  riskCategory: RiskCategory;
  feasibilityStatus: FeasibilityStatus;
  priorityScore: number;
  visualGuideId: VisualGuideId;
  timingCategory: 'before_sunset' | 'overnight_dawn' | 'morning';
  reason: BilingualText;
  recommendedAction: BilingualText;
  actionSteps: BilingualText[];
  safetyNote: BilingualText;
  fallbackAlternative: BilingualText;
  ruleId: string;
  sourceReference: string;
  regionApplicability: string;
  verifiedCalculationAvailable: boolean;
  resourcesNeeded: ResourceRequirementBundle;
  resourcesAllocated: ResourceRequirementBundle;
  remainingShortage: ResourceRequirementBundle;
}

export interface LivestockPriorityResult {
  livestockId: string;
  animalType: string;
  animalKey: string;
  count: number;
  vulnerability: LivestockVulnerability;
  riskCategory: RiskCategory;
  feasibilityStatus: FeasibilityStatus;
  priorityScore: number;
  visualGuideId: VisualGuideId;
  timingCategory: 'before_sunset' | 'overnight_dawn' | 'morning';
  winterRisk: BilingualText;
  recommendedAction: BilingualText;
  actionSteps: BilingualText[];
  safetyWarning: BilingualText;
  fallbackAlternative: BilingualText;
  ruleId: string;
  sourceReference: string;
  regionApplicability: string;
  verifiedCalculationAvailable: boolean;
  resourcesNeeded: ResourceRequirementBundle;
  resourcesAllocated: ResourceRequirementBundle;
  remainingShortage: ResourceRequirementBundle;
}

export interface ResourceGapItem {
  resourceKey: ResourceKey;
  label: BilingualText;
  unit: BilingualText;
  availabilityState: ResourceAvailabilityState;
  available: number;
  rawAvailable: number | null; // null if not_sure / omitted
  required: number | null;
  safetyReserve: number;
  usableQuantity: number | null;
  shortage: number;
  safeSurplus: number; // available - required - safetyReserve (>= 0)
  status: 'Sufficient' | 'Tight' | 'Shortage' | 'Not Sure' | 'Guidance Only';
  hasUnverifiedPortion: boolean;
  formulaNote: BilingualText;
  suggestedNextStep: BilingualText;
  alternativeAction: BilingualText;
}

export type ActionTier = 'Immediate' | 'High Priority' | 'Preventive';
export type ActionCompletionStatus =
  | 'not_started'
  | 'in_progress'
  | 'completed'
  | 'resource_unavailable';

export interface PriorityActionStep {
  id: string;
  order: number;
  tier: ActionTier;
  targetType: 'livestock' | 'crop' | 'resource' | 'problem';
  targetName: string;
  targetLabel?: BilingualText;
  visualGuideId: VisualGuideId;
  timingCategory: 'before_sunset' | 'overnight_dawn' | 'morning';
  timingLabel: BilingualText;
  title: BilingualText;
  instruction: BilingualText;
  actionBullets: BilingualText[];
  whyThisPriority: BilingualText;
  requiredSummary: BilingualText;
  availableSummary: BilingualText;
  shortageSummary: BilingualText;
  fallbackAlternative: BilingualText;
  verifiedCalculationAvailable: boolean;
  safetyWarning?: BilingualText;
  feasibility: 'Ready' | 'Partial' | 'Constrained';
  ruleId: string;
  sourceReference: string;
}

export interface WinterPlan {
  id: string;
  farmProfileId: string;
  generatedAt: string;
  winterCondition: WinterCondition;
  overallRiskLevel: RiskCategory;
  weatherContextUsed?: {
    placeName: string;
    expectedMinTempC: number;
    coldestHourLabel: string;
    windSpeedKmh: number;
    humidityPct?: number | null;
    cloudCoverPct?: number | null;
    sunshineHours?: number | null;
  };
  reportedProblemsUsed?: FarmerProblemKey[];
  cropPriorities: CropPriorityResult[];
  livestockPriorities: LivestockPriorityResult[];
  resourceGaps: ResourceGapItem[];
  prioritySequence: PriorityActionStep[];
  safetyDisclaimer: BilingualText;
  engineMode: 'local' | 'aws-lambda';
  isDemo?: boolean;
}

export interface SavedPlanRecord {
  id: string;
  title: string;
  createdAt: string;
  farmSnapshot: FarmProfile;
  plan: WinterPlan;
  storageMode: 'local' | 'aws-dynamodb';
}

export type MorningConditionRating = 'good' | 'mild_stress' | 'needs_attention';

export interface MorningAfterObservation {
  id: string;
  recordedAt: string;
  cropCondition: MorningConditionRating;
  nurseryCondition: MorningConditionRating;
  animalCondition: MorningConditionRating;
  shelterBeddingCondition: 'dry' | 'damp' | 'wind_exposed';
  recommendedActionsCompleted?: boolean;
  newProblemObserved?: boolean;
  newProblemNote?: string;
  notes: string;
  nextNightAdjustment: BilingualText;
}

export interface LanguageRegistryItem {
  code: string;
  nativeName: string;
  englishName: string;
  speechLang: string;
  status: 'active' | 'planned';
}

// =======================================================
// LIVE WEATHER (OPEN-METEO) & FROST INTELLIGENCE TYPES
// =======================================================

export interface WeatherLocationChoice {
  name: string;
  state: string;
  district: string;
  lat: number;
  lon: number;
  source: 'preset' | 'geocoder' | 'farm_profile' | 'browser_consent';
}

export interface HourlyWeatherPoint {
  timeISO: string;
  hourLabel: string;
  temperatureC: number;
  apparentTemperatureC: number;
  precipitationMm: number;
  weatherCode: number;
  cloudCoverPct: number | null;
  humidityPct: number | null;
  sunshineSeconds: number | null;
}

export interface DailyWeatherSummary {
  dateISO: string;
  dayLabel: string;
  minTempC: number;
  maxTempC: number;
  sunshineHours: number | null;
  daylightHours: number | null;
  sunriseISO: string | null;
  sunsetISO: string | null;
  precipitationMm: number | null;
  maxWindKmh: number | null;
}

export interface NightEarlyMorningSummary {
  minTempC: number;
  avgHumidityPct: number | null;
  avgCloudCoverPct: number | null;
  maxWindKmh: number;
  totalPrecipMm: number;
  fogLikely: boolean;
}

export type WeatherSourceState = 'live' | 'cached' | 'unavailable' | 'demo';

export interface LiveWeatherReport {
  location: WeatherLocationChoice;
  currentTempC: number;
  apparentTempC: number;
  currentPrecipitationMm: number;
  windSpeedKmh: number;
  weatherCode: number;
  currentCloudCoverPct: number | null;
  currentHumidityPct: number | null;
  todayMinTempC: number;
  todayMaxTempC: number;
  todaySunshineHours: number | null;
  todayDaylightHours: number | null;
  todaySunriseISO: string | null;
  todaySunsetISO: string | null;
  nightEarlyMorning: NightEarlyMorningSummary;
  hourlyNext24: HourlyWeatherPoint[];
  dailyForecast: DailyWeatherSummary[];
  fetchedAt: string;
  expiresAt: string;
  fromCache: boolean;
  isStale: boolean;
  isDemo?: boolean;
}

export type FrostRiskCategory = 'Normal' | 'Cold Conditions' | 'Frost Risk' | 'Severe Cold Risk';

export interface FrostRiskThresholds {
  severeColdMinTempC: number;
  frostRiskMinTempC: number;
  coldConditionsMinTempC: number;
  suddenDropDeltaC: number;
}

export interface FrostRiskAssessment {
  category: FrostRiskCategory;
  derivedWinterCondition: WinterCondition;
  expectedMinTempC: number;
  coldestHourISO: string;
  coldestHourLabel: string;
  overnightDropC: number;
  isFrostRiskIncreasing: boolean;
  thresholdsUsed: FrostRiskThresholds;
  headline: BilingualText;
  explanation: BilingualText;
  preNightWindowHint: BilingualText;
  scientificBoundaryNote: BilingualText;
}

// =======================================================
// OFFICIAL NDMA SACHET ALERT INTEGRATION TYPES
// =======================================================

export interface SachetAlertItem {
  id: string;
  title: string;
  publishedAt: string;
  summary: string;
  link: string;
  severityHint?: string;
}

export interface SachetAlertResponse {
  status: 'verified_alerts' | 'no_active_alerts' | 'unavailable';
  sourceLabel: string;
  officialPortalUrl: string;
  fetchedAt: string;
  alerts: SachetAlertItem[];
  note: BilingualText;
}

// =======================================================
// GAON SAHYOG (VILLAGE RESOURCE COOPERATION) TYPES
// =======================================================

export type MatchStatus =
  | 'available'
  | 'suggested'
  | 'requested'
  | 'approved'
  | 'declined'
  | 'completed'
  | 'cancelled'
  | 'expired';

export interface VillageResourceListing {
  id: string;
  donorName: string;
  village: string;
  lat?: number;
  lon?: number;
  distanceKm: number | null; // null unless BOTH farm and listing have verified coordinates
  resourceKey: ResourceKey;
  resourceLabel: BilingualText;
  quantityAvailable: number;
  unit: BilingualText;
  sharingTerms: BilingualText;
  verifiedSafeNote: BilingualText;
  contactMethod?: string;
  createdAt?: string;
  expiresAt?: string;
  status?: 'available' | 'requested' | 'approved' | 'completed' | 'cancelled' | 'expired';
  isSyntheticDemo: boolean;
}

export interface NearbyFarmShortage {
  id: string;
  farmerName: string;
  village: string;
  lat?: number;
  lon?: number;
  distanceKm: number | null;
  atRiskAsset: BilingualText;
  resourceKey: ResourceKey;
  resourceLabel: BilingualText;
  quantityNeeded: number;
  unit: BilingualText;
  requiredByDate?: string;
  notes?: string;
  contactMethod?: string;
  createdAt?: string;
  status?: 'available' | 'requested' | 'approved' | 'completed' | 'cancelled' | 'expired';
  urgency: RiskCategory;
  isSyntheticDemo: boolean;
}

export interface VillageResourceMatch {
  id: string;
  listingId?: string;
  shortageId?: string;
  donorName: string;
  donorVillage: string;
  recipientName: string;
  recipientVillage: string;
  distanceKm: number | null;
  resourceKey: ResourceKey;
  resourceLabel: BilingualText;
  quantityAvailable: number;
  quantityRequested: number;
  unit: BilingualText;
  requiredByDate?: string;
  notes?: string;
  contactMethod?: string;
  matchReason: BilingualText;
  status: MatchStatus;
  updatedAt: string;
  isSyntheticDemo: boolean;
}

export interface TransferHistoryItem {
  id: string;
  timestamp: string;
  actionType:
    | 'request_sent'
    | 'claim_approved'
    | 'claim_declined'
    | 'transfer_completed'
    | 'request_cancelled'
    | 'listing_expired';
  donorName: string;
  recipientName: string;
  resourceLabel: BilingualText;
  quantity: number;
  unit: BilingualText;
  note: BilingualText;
}

export interface AlertNotificationItem {
  id: string;
  timestamp: string;
  category: 'winter_risk' | 'village_match' | 'resource_shortage';
  title: BilingualText;
  message: BilingualText;
  read: boolean;
}
