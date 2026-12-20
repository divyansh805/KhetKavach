import type {
  ActionTier,
  BilingualText,
  CropEntry,
  CropPriorityResult,
  FarmerProblemKey,
  FarmProfile,
  FarmResources,
  FeasibilityStatus,
  LivestockEntry,
  LivestockPriorityResult,
  MorningAfterObservation,
  PriorityActionStep,
  ResourceAvailabilityState,
  ResourceGapItem,
  ResourceKey,
  ResourceRequirementBundle,
  RiskCategory,
  WinterCondition,
  WinterPlan,
} from '../types/khetkavach';
import { AGRICULTURAL_RULE_LIBRARY } from './ruleLibrary';
import {
  translateAnimalName,
  translateCropName,
  translateGrowthStage,
  translateVulnerability,
} from '../i18n/translations';

function roundToOne(val: number): number {
  return Math.round(val * 10) / 10;
}

function roundWhole(val: number): number {
  return Math.round(val);
}

function conditionSeverityMultiplier(condition: WinterCondition): number {
  switch (condition) {
    case 'cold_wave':
      return 1.2;
    case 'frost_risk':
      return 1.1;
    case 'dense_fog':
      return 0.95;
    case 'normal_winter':
    default:
      return 0.75;
  }
}

function riskFromScore(score: number): RiskCategory {
  if (score >= 88) return 'Critical';
  if (score >= 70) return 'High';
  if (score >= 48) return 'Moderate';
  return 'Low';
}

function findMatchingRule(
  category: 'crop' | 'livestock',
  subjectKey: string,
  stageOrVuln: string,
  condition: WinterCondition
) {
  const exact = AGRICULTURAL_RULE_LIBRARY.find(
    (r) =>
      r.category === category &&
      r.subjectKeys.includes(subjectKey) &&
      r.stagesOrVulnerabilities.includes(stageOrVuln) &&
      r.conditions.includes(condition)
  );
  if (exact) return exact;

  const bySubjectAndCondition = AGRICULTURAL_RULE_LIBRARY.find(
    (r) =>
      r.category === category &&
      r.subjectKeys.includes(subjectKey) &&
      r.conditions.includes(condition)
  );
  if (bySubjectAndCondition) return bySubjectAndCondition;

  const bySubject = AGRICULTURAL_RULE_LIBRARY.find(
    (r) => r.category === category && r.subjectKeys.includes(subjectKey)
  );
  if (bySubject) return bySubject;

  if (category === 'livestock') {
    return (
      AGRICULTURAL_RULE_LIBRARY.find((r) => r.ruleId === 'KK-LIVE-BUFFALO-DAIRY-02') ||
      AGRICULTURAL_RULE_LIBRARY[0]
    );
  }
  return (
    AGRICULTURAL_RULE_LIBRARY.find((r) => r.ruleId === 'KK-CROP-GENERAL-UNVERIFIED') ||
    AGRICULTURAL_RULE_LIBRARY[AGRICULTURAL_RULE_LIBRARY.length - 1]
  );
}

interface AllocationPool {
  dryStrawKg: number;
  mulchKg: number;
  coveringSheets: number;
  fodderKg: number;
  labourUnits: number;
}

function allocateBundle(
  pool: AllocationPool,
  needed: ResourceRequirementBundle
): {
  allocated: ResourceRequirementBundle;
  shortage: ResourceRequirementBundle;
  status: FeasibilityStatus;
} {
  const allocated: ResourceRequirementBundle = {};
  const shortage: ResourceRequirementBundle = {};

  let totalNeededSignals = 0;
  let totalMetSignals = 0;

  const keys: Array<keyof AllocationPool> = [
    'dryStrawKg',
    'mulchKg',
    'coveringSheets',
    'fodderKg',
    'labourUnits',
  ];

  for (const key of keys) {
    const req = needed[key] ?? 0;
    if (req > 0) {
      totalNeededSignals += 1;
      const avail = Math.max(0, pool[key]);
      const given = Math.min(avail, req);
      const rem = Math.max(0, roundToOne(req - given));
      pool[key] = Math.max(0, roundToOne(avail - given));
      allocated[key] = roundToOne(given);
      shortage[key] = rem;

      if (rem <= 0.01) {
        totalMetSignals += 1;
      } else if (given > 0) {
        totalMetSignals += 0.5;
      }
    }
  }

  let status: FeasibilityStatus = 'Feasible';
  if (totalNeededSignals === 0) {
    status = 'Feasible';
  } else if (totalMetSignals === totalNeededSignals) {
    status = 'Feasible';
  } else if (totalMetSignals > 0) {
    status = 'Partially Covered';
  } else {
    status = 'Resource Constrained';
  }

  return { allocated, shortage, status };
}

function formatBundleText(bundle: ResourceRequirementBundle, lang: 'en' | 'hi'): string {
  const parts: string[] = [];
  if ((bundle.dryStrawKg ?? 0) > 0) {
    parts.push(`${bundle.dryStrawKg} ${lang === 'hi' ? 'किग्रा सूखा पुआल' : 'kg dry straw'}`);
  }
  if ((bundle.mulchKg ?? 0) > 0) {
    parts.push(`${bundle.mulchKg} ${lang === 'hi' ? 'किग्रा मल्च' : 'kg mulch'}`);
  }
  if ((bundle.coveringSheets ?? 0) > 0) {
    parts.push(`${bundle.coveringSheets} ${lang === 'hi' ? 'तिरपाल/पर्दे' : 'sheets/curtains'}`);
  }
  if ((bundle.fodderKg ?? 0) > 0) {
    parts.push(`${bundle.fodderKg} ${lang === 'hi' ? 'किग्रा चारा' : 'kg fodder'}`);
  }
  if ((bundle.labourUnits ?? 0) > 0) {
    parts.push(`${bundle.labourUnits} ${lang === 'hi' ? 'व्यक्ति-दिवस श्रम' : 'person-days labour'}`);
  }
  return parts.length > 0
    ? parts.join(' · ')
    : lang === 'hi'
    ? 'कोई निश्चित सामग्री मात्रा लागू नहीं'
    : 'No calculated material bundle';
}

function getTimingLabel(cat: 'before_sunset' | 'overnight_dawn' | 'morning'): BilingualText {
  switch (cat) {
    case 'before_sunset':
      return {
        en: 'Before sunset (complete by 5:30 PM)',
        hi: 'सूर्यास्त से पहले (शाम 5:30 बजे तक पूरा करें)',
      };
    case 'overnight_dawn':
      return {
        en: 'Overnight & pre-dawn (2:00 AM – 6:00 AM watch)',
        hi: 'रात व भोर (रात 2:00 से सुबह 6:00 बजे तक निगरानी)',
      };
    case 'morning':
      return {
        en: 'Morning window (after sunrise / fog lift)',
        hi: 'सुबह का समय (सूर्योदय / कोहरा छंटने के बाद)',
      };
  }
}

function evaluateLivestockEntry(
  entry: LivestockEntry,
  condition: WinterCondition,
  shelterType?: string,
  shelterCondition?: string,
  windSpeedKmh?: number
): {
  rule: ReturnType<typeof findMatchingRule>;
  score: number;
  needed: ResourceRequirementBundle;
  shelterNote: BilingualText | null;
} {
  const effectiveKey =
    entry.vulnerability === 'young_calf' && (entry.animalKey === 'buffalo' || entry.animalKey === 'cow')
      ? 'calf'
      : entry.animalKey;

  const rule = findMatchingRule('livestock', effectiveKey, entry.vulnerability, condition);
  const vulnBoost =
    entry.vulnerability === 'young_calf' || entry.vulnerability === 'aged_sick'
      ? 8
      : entry.vulnerability === 'pregnant' || entry.vulnerability === 'lactating'
      ? 4
      : 0;
  const condBoost = condition === 'cold_wave' ? 6 : condition === 'frost_risk' ? 4 : 0;
  const shelterExposed =
    shelterType === 'open_yard' ||
    shelterCondition === 'drafty' ||
    shelterCondition === 'damp_floor' ||
    shelterCondition === 'needs_repair';
  const shelterBoost = shelterExposed ? 4 : 0;
  const windBoost = (windSpeedKmh ?? 0) >= 14 ? 2 : 0;

  const score = Math.min(100, rule.baseRiskScore + vulnBoost + condBoost + shelterBoost + windBoost);

  const mult = condition === 'cold_wave' ? 1.15 : condition === 'frost_risk' ? 1 : 0.85;
  const dampStrawMult = shelterCondition === 'damp_floor' ? 1.25 : 1;
  const needed: ResourceRequirementBundle = {};

  if (rule.verifiedCalculationAvailable && rule.perUnitNeed) {
    if (rule.perUnitNeed.dryStrawKg) {
      needed.dryStrawKg = roundWhole(rule.perUnitNeed.dryStrawKg * entry.count * mult * dampStrawMult);
    }
    if (rule.perUnitNeed.coveringSheets) {
      const extraCurtain = shelterType === 'open_yard' || shelterCondition === 'drafty' ? 1 : 0;
      needed.coveringSheets = roundWhole(
        Math.max(1, rule.perUnitNeed.coveringSheets * entry.count) + extraCurtain
      );
    }
    if (rule.perUnitNeed.fodderKg) {
      needed.fodderKg = roundWhole(rule.perUnitNeed.fodderKg * entry.count);
    }
    if (rule.perUnitNeed.labourUnits) {
      needed.labourUnits = roundToOne(
        Math.max(0.5, rule.perUnitNeed.labourUnits * Math.min(entry.count, 3))
      );
    }
  }

  let shelterNote: BilingualText | null = null;
  if (shelterCondition === 'damp_floor') {
    shelterNote = {
      en: 'Damp floor reported in your shelter profile (+25% dry straw bedding allocated).',
      hi: 'आपकी प्रोफ़ाइल में गीला फर्श दर्ज है (इसलिए +25% सूखा पुआल बिछावन जोड़ा गया है)।',
    };
  } else if (shelterType === 'open_yard' || shelterCondition === 'drafty') {
    shelterNote = {
      en: 'Open/drafty shelter reported (+1 extra windbreak sheet included).',
      hi: 'खुला/हवादार आश्रय दर्ज है (इसलिए +1 अतिरिक्त हवा-रोधी पर्दा शामिल किया गया है)।',
    };
  }

  return { rule, score, needed, shelterNote };
}

function evaluateCropEntry(
  entry: CropEntry,
  condition: WinterCondition,
  windSpeedKmh?: number
): {
  rule: ReturnType<typeof findMatchingRule>;
  score: number;
  needed: ResourceRequirementBundle;
  irrigationAdjustment: BilingualText | null;
} {
  const rule = findMatchingRule('crop', entry.cropKey, entry.growthStage, condition);
  const stageBoost =
    entry.growthStage === 'seedling' || entry.growthStage === 'early_growth' || entry.growthStage === 'sowing'
      ? 6
      : entry.growthStage === 'flowering' || entry.growthStage === 'fruiting'
      ? 5
      : 0;
  const condBoost = condition === 'cold_wave' ? 8 : condition === 'frost_risk' ? 5 : 0;
  const concernBoost = entry.concern?.trim() ? 3 : 0;
  const windBoost = (windSpeedKmh ?? 0) >= 14 && entry.cropKey !== 'wheat' ? 2 : 0;

  const baseModifier = condition === 'normal_winter' ? 0.82 : 1;
  const score = Math.min(
    96,
    Math.round(rule.baseRiskScore * baseModifier + stageBoost + condBoost + concernBoost + windBoost)
  );

  const needed: ResourceRequirementBundle = {};
  if (rule.verifiedCalculationAvailable && rule.perUnitNeed) {
    const mult = conditionSeverityMultiplier(condition);
    if (rule.perUnitNeed.mulchKg) {
      needed.mulchKg = roundWhole(rule.perUnitNeed.mulchKg * entry.areaAcres * (mult >= 1 ? 1 : 0.85));
    }
    if (rule.perUnitNeed.coveringSheets) {
      needed.coveringSheets = Math.ceil(rule.perUnitNeed.coveringSheets * entry.areaAcres);
    }
    if (rule.perUnitNeed.labourUnits) {
      needed.labourUnits = roundToOne(Math.max(0.5, rule.perUnitNeed.labourUnits * entry.areaAcres));
    }
  }

  let irrigationAdjustment: BilingualText | null = null;
  if (entry.irrigationAvailable === 'no' && (entry.cropKey === 'mustard' || entry.cropKey === 'chickpea' || entry.cropKey === 'pea' || entry.cropKey === 'potato')) {
    irrigationAdjustment = {
      en: 'Irrigation marked unavailable: skip evening irrigation step and focus strictly on windward bund barriers and morning inspection.',
      hi: 'सिंचाई उपलब्ध नहीं चुनी गई है: शाम की सिंचाई के बजाय हवा-रोधी मेड़ बचाव और सुबह की जांच पर ध्यान दें।',
    };
  }

  return { rule, score, needed, irrigationAdjustment };
}

function getAvailabilityState(
  profile: FarmProfile,
  key: ResourceKey
): { state: ResourceAvailabilityState; rawAvailable: number | null } {
  const meta = profile.inventoryMeta;
  if (!meta) {
    return { state: 'available', rawAvailable: profile.resources[key] };
  }
  switch (key) {
    case 'dryStrawKg':
      return {
        state: meta.dryStraw.status,
        rawAvailable:
          meta.dryStraw.status === 'available'
            ? profile.resources.dryStrawKg
            : meta.dryStraw.status === 'not_available'
            ? 0
            : null,
      };
    case 'mulchKg':
      return {
        state: meta.mulch.status,
        rawAvailable:
          meta.mulch.status === 'available'
            ? profile.resources.mulchKg
            : meta.mulch.status === 'not_available'
            ? 0
            : null,
      };
    case 'coveringSheets': {
      const states = [
        meta.tarpaulinSheets.status,
        meta.gunnyBags.status,
        meta.cropCoverMaterial.status,
      ];
      if (states.includes('available')) {
        return { state: 'available', rawAvailable: profile.resources.coveringSheets };
      }
      if (states.every((s) => s === 'not_available')) {
        return { state: 'not_available', rawAvailable: 0 };
      }
      return { state: 'not_sure', rawAvailable: null };
    }
    case 'fodderKg': {
      const states = [meta.dryFodder.status, meta.greenFodder.status];
      if (states.includes('available')) {
        return { state: 'available', rawAvailable: profile.resources.fodderKg };
      }
      if (states.every((s) => s === 'not_available')) {
        return { state: 'not_available', rawAvailable: 0 };
      }
      return { state: 'not_sure', rawAvailable: null };
    }
    case 'labourUnits':
      return {
        state: meta.labour.status,
        rawAvailable:
          meta.labour.status === 'available'
            ? profile.resources.labourUnits
            : meta.labour.status === 'not_available'
            ? 0
            : null,
      };
    case 'budgetInr':
      return {
        state: meta.budget.status,
        rawAvailable:
          meta.budget.status === 'available'
            ? profile.resources.budgetInr
            : meta.budget.status === 'not_available'
            ? 0
            : null,
      };
  }
}

function computeSafetyReserve(key: ResourceKey, available: number, reservePct = 15): number {
  if (available <= 0) return 0;
  const ratio = Math.min(0.4, Math.max(0.05, reservePct / 100));
  switch (key) {
    case 'dryStrawKg':
      return Math.round(available * ratio);
    case 'mulchKg':
      return Math.round(available * Math.min(0.2, ratio));
    case 'coveringSheets':
      return available >= 3 ? Math.max(1, Math.floor(available * (ratio / 2))) : 0;
    case 'fodderKg':
      return Math.round(available * Math.max(0.15, ratio));
    case 'labourUnits':
      return available >= 2 ? 0.5 : 0;
    case 'budgetInr':
      return Math.round(available * Math.max(0.2, ratio));
  }
}

/**
 * Pure, deterministic Winter Protection Rules Engine.
 * Integrates weather context (incl. humidity/sunshine), shelter state, existing protections,
 * farmer-reported symptoms/problems, irrigation availability, configurable safety reserves,
 * and optional morning-after observations while never fabricating values or diagnoses.
 */
export function generateDeterministicWinterPlan(
  profile: FarmProfile,
  options?: {
    engineMode?: 'local' | 'aws-lambda';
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
): WinterPlan {
  const resources = options?.resourceOverride ?? profile.resources;
  const reportedProblems: FarmerProblemKey[] = profile.problemReport?.problems ?? [];
  const safetyReservePct = profile.safetyReservePct ?? 15;

  // If farmer explicitly reported frost or dense fog, factor into effective condition only if current is normal
  let condition: WinterCondition = profile.winterCondition;
  if (condition === 'normal_winter' && reportedProblems.includes('frost_risk')) {
    condition = 'frost_risk';
  } else if (condition === 'normal_winter' && reportedProblems.includes('dense_fog')) {
    condition = 'dense_fog';
  }

  const shelterType = profile.inventoryMeta?.shelterType;
  const shelterCondition = profile.inventoryMeta?.shelterCondition;
  const windSpeedKmh = options?.weatherContext?.windSpeedKmh;

  // Usable pool keeps the farm's own safety reserve protected before allocating
  const reserveStraw = computeSafetyReserve('dryStrawKg', resources.dryStrawKg, safetyReservePct);
  const reserveMulch = computeSafetyReserve('mulchKg', resources.mulchKg, safetyReservePct);
  const reserveSheets = computeSafetyReserve('coveringSheets', resources.coveringSheets, safetyReservePct);
  const reserveFodder = computeSafetyReserve('fodderKg', resources.fodderKg, safetyReservePct);
  const reserveLabour = computeSafetyReserve('labourUnits', resources.labourUnits, safetyReservePct);

  const pool: AllocationPool = {
    dryStrawKg: Math.max(0, roundToOne(resources.dryStrawKg - reserveStraw)),
    mulchKg: Math.max(0, roundToOne(resources.mulchKg - reserveMulch)),
    coveringSheets: Math.max(0, roundToOne(resources.coveringSheets - reserveSheets)),
    fodderKg: Math.max(0, roundToOne(resources.fodderKg - reserveFodder)),
    labourUnits: Math.max(0, roundToOne(resources.labourUnits - reserveLabour)),
  };

  // Evaluate livestock first
  const rawLivestock = profile.livestock.map((l) => ({
    entry: l,
    evalResult: evaluateLivestockEntry(l, condition, shelterType, shelterCondition, windSpeedKmh),
  }));
  rawLivestock.sort((a, b) => b.evalResult.score - a.evalResult.score);

  const livestockPriorities: LivestockPriorityResult[] = rawLivestock.map(({ entry, evalResult }) => {
    const { rule, score, needed, shelterNote } = evalResult;
    const alloc = rule.verifiedCalculationAvailable
      ? allocateBundle(pool, needed)
      : { allocated: {}, shortage: {}, status: 'Guidance Only' as FeasibilityStatus };

    const combinedWhy: BilingualText = shelterNote
      ? {
          en: `${rule.reasonTemplate.en} ${shelterNote.en}`,
          hi: `${rule.reasonTemplate.hi} ${shelterNote.hi}`,
        }
      : rule.reasonTemplate;

    return {
      livestockId: entry.id,
      animalType: translateAnimalName(entry.animalKey, entry.customAnimalName, entry.count, 'en'),
      animalKey: entry.animalKey,
      count: entry.count,
      vulnerability: entry.vulnerability,
      riskCategory: riskFromScore(score),
      feasibilityStatus: alloc.status,
      priorityScore: score,
      visualGuideId: rule.visualGuideId,
      timingCategory: rule.timingCategory,
      winterRisk: combinedWhy,
      recommendedAction: rule.recommendation,
      actionSteps: rule.actionSteps,
      safetyWarning: rule.safetyNotes,
      fallbackAlternative: rule.fallbackAlternative,
      ruleId: rule.ruleId,
      sourceReference: rule.sourceReference,
      regionApplicability: rule.regionApplicability,
      verifiedCalculationAvailable: rule.verifiedCalculationAvailable,
      resourcesNeeded: needed,
      resourcesAllocated: alloc.allocated,
      remainingShortage: alloc.shortage,
    };
  });

  // Evaluate crops next
  const rawCrops = profile.crops.map((c) => ({
    entry: c,
    evalResult: evaluateCropEntry(c, condition, windSpeedKmh),
  }));
  rawCrops.sort((a, b) => b.evalResult.score - a.evalResult.score);

  const cropPriorities: CropPriorityResult[] = rawCrops.map(({ entry, evalResult }) => {
    const { rule, score, needed, irrigationAdjustment } = evalResult;
    const alloc = rule.verifiedCalculationAvailable
      ? allocateBundle(pool, needed)
      : { allocated: {}, shortage: {}, status: 'Guidance Only' as FeasibilityStatus };

    const combinedAction: BilingualText = irrigationAdjustment
      ? {
          en: `${rule.recommendation.en} ${irrigationAdjustment.en}`,
          hi: `${rule.recommendation.hi} ${irrigationAdjustment.hi}`,
        }
      : rule.recommendation;

    return {
      cropId: entry.id,
      cropName: translateCropName(entry.cropKey, entry.customCropName, 'en'),
      cropKey: entry.cropKey,
      areaAcres: entry.areaAcres,
      growthStage: entry.growthStage,
      irrigationAvailable: entry.irrigationAvailable ?? 'not_sure',
      concern: entry.concern,
      riskCategory: riskFromScore(score),
      feasibilityStatus: alloc.status,
      priorityScore: score,
      visualGuideId: rule.visualGuideId,
      timingCategory: rule.timingCategory,
      reason: entry.concern?.trim()
        ? {
            en: `${rule.reasonTemplate.en} Noted farm concern: "${entry.concern.trim()}".`,
            hi: `${rule.reasonTemplate.hi} दर्ज खेत चिंता: "${entry.concern.trim()}"।`,
          }
        : rule.reasonTemplate,
      recommendedAction: combinedAction,
      actionSteps: rule.actionSteps,
      safetyNote: rule.safetyNotes,
      fallbackAlternative: rule.fallbackAlternative,
      ruleId: rule.ruleId,
      sourceReference: rule.sourceReference,
      regionApplicability: rule.regionApplicability,
      verifiedCalculationAvailable: rule.verifiedCalculationAvailable,
      resourcesNeeded: needed,
      resourcesAllocated: alloc.allocated,
      remainingShortage: alloc.shortage,
    };
  });

  // Aggregate totals
  const totalReq = {
    dryStrawKg: 0,
    mulchKg: 0,
    coveringSheets: 0,
    fodderKg: 0,
    labourUnits: 0,
  };
  let hasUnverifiedCropRule = false;

  for (const l of livestockPriorities) {
    if (!l.verifiedCalculationAvailable) hasUnverifiedCropRule = true;
    totalReq.dryStrawKg += l.resourcesNeeded.dryStrawKg ?? 0;
    totalReq.coveringSheets += l.resourcesNeeded.coveringSheets ?? 0;
    totalReq.fodderKg += l.resourcesNeeded.fodderKg ?? 0;
    totalReq.labourUnits += l.resourcesNeeded.labourUnits ?? 0;
  }
  for (const c of cropPriorities) {
    if (!c.verifiedCalculationAvailable) hasUnverifiedCropRule = true;
    totalReq.mulchKg += c.resourcesNeeded.mulchKg ?? 0;
    totalReq.coveringSheets += c.resourcesNeeded.coveringSheets ?? 0;
    totalReq.labourUnits += c.resourcesNeeded.labourUnits ?? 0;
  }

  const gapMeta: Array<{
    key: ResourceKey;
    label: BilingualText;
    unit: BilingualText;
    available: number;
    required: number | null;
    reserveFormulaDesc: BilingualText;
    nextStepTight: BilingualText;
    nextStepOk: BilingualText;
    alternative: BilingualText;
  }> = [
    {
      key: 'dryStrawKg',
      label: { en: 'Dry Straw / Parali (Bedding)', hi: 'सूखा पुआल / पराली (बिछावन)' },
      unit: { en: 'kg', hi: 'किग्रा' },
      available: resources.dryStrawKg,
      required: roundWhole(totalReq.dryStrawKg),
      reserveFormulaDesc: {
        en: 'Usable = Stock − 15% morning re-bedding reserve',
        hi: 'उपयोगी मात्रा = कुल स्टॉक − सुबह बदलाव हेतु 15% आरक्षित',
      },
      nextStepTight: {
        en: 'Keep all dry straw strictly for calves and damp animal shed floors; do not spread in open fields.',
        hi: 'सारा सूखा पुआल केवल बछड़ों व नम पशु बाड़े के फर्श के लिए रखें; खुले खेत में न डालें।',
      },
      nextStepOk: {
        en: 'Dry straw covers 7-day livestock bedding plus morning replacement reserve.',
        hi: 'उपलब्ध सूखा पुआल 7 दिन के बिछावन और सुबह के आरक्षित स्टॉक दोनों को पूरा करता है।',
      },
      alternative: {
        en: 'Request surplus straw via Village Cooperation or layer dry husk/gunny sacks under young animals.',
        hi: 'गाँव सहयोग से अतिरिक्त पुआल मांगें या बछड़ों के नीचे सूखा भूसा व जूट बोरे बिछाएं।',
      },
    },
    {
      key: 'coveringSheets',
      label: { en: 'Tarpaulin, Gunny & Crop Covers', hi: 'तिरपाल, बोरे व फसल कवर' },
      unit: { en: 'sheets', hi: 'चादरें/पर्दे' },
      available: resources.coveringSheets,
      required: roundWhole(totalReq.coveringSheets),
      reserveFormulaDesc: {
        en: 'Usable = Effective Sheets − 1 emergency spare (if ≥ 3)',
        hi: 'उपयोगी मात्रा = कुल चादरें − 1 आपातकालीन अतिरिक्त (यदि ≥ 3)',
      },
      nextStepTight: {
        en: 'Hang covers on livestock shelter windward openings first, then highest-risk vegetable nursery beds.',
        hi: 'उपलब्ध चादरें पहले पशुशाला की हवा वाली दिशा में लगाएं, फिर संवेदनशील नर्सरी ढकें।',
      },
      nextStepOk: {
        en: 'Available sheets cover shed windbreaks and low-tunnel nursery rows safely.',
        hi: 'उपलब्ध चादरें पशुशाला पर्दों और नर्सरी लो-टनल दोनों के लिए पर्याप्त हैं।',
      },
      alternative: {
        en: 'Borrow frost-night tarpaulins from Village Cooperation or erect paddy-straw thatch windscreens.',
        hi: 'गाँव सहयोग से पाले की रात के लिए तिरपाल उधार लें या पुआल की टट्टी खड़ी करें।',
      },
    },
    {
      key: 'mulchKg',
      label: { en: 'Organic Mulch / Crop Cover Residue', hi: 'जैविक मल्च (पलवार)' },
      unit: { en: 'kg', hi: 'किग्रा' },
      available: resources.mulchKg,
      required: roundWhole(totalReq.mulchKg),
      reserveFormulaDesc: {
        en: 'Usable = Stock − 10% wind-blow patch reserve',
        hi: 'उपयोगी मात्रा = कुल स्टॉक − 10% मेड़ मरम्मत आरक्षित',
      },
      nextStepTight: {
        en: 'Concentrate mulch around young nursery roots and outer windward potato ridges.',
        hi: 'उपलब्ध पलवार केवल नर्सरी की जड़ों और बाहरी आलू मेड़ों पर लगाएं।',
      },
      nextStepOk: {
        en: 'Organic mulch stock covers calculated nursery and border-ridge protection.',
        hi: 'जैविक पलवार नर्सरी और बाहरी मेड़ों की गणना की गई आवश्यकता पूरी करती है।',
      },
      alternative: {
        en: 'Collect dry chaff, husk, or clean sugarcane trash from farm bunds as zero-cost mulch.',
        hi: 'बिना खर्च के लिए मेड़ पर मौजूद सूखे पत्ते, भूसा या गन्ने की सूखी पत्तियां उपयोग करें।',
      },
    },
    {
      key: 'fodderKg',
      label: { en: 'Dry & Green Fodder Reserve', hi: 'सूखा व हरा चारा भंडार' },
      unit: { en: 'kg', hi: 'किग्रा' },
      available: resources.fodderKg,
      required: roundWhole(totalReq.fodderKg),
      reserveFormulaDesc: {
        en: 'Usable = (Dry + 0.35×Green) − 20% fog-delay buffer',
        hi: 'उपयोगी मात्रा = (सूखा + 0.35×हरा चारा) − 20% कोहरा/बारिश आरक्षित',
      },
      nextStepTight: {
        en: 'Plan safe clean fodder top-up via Village Cooperation before prolonged fog halts grazing.',
        hi: 'लंबे कोहरे में चराई रुकने से पहले गाँव सहयोग से साफ चारे की व्यवस्था करें।',
      },
      nextStepOk: {
        en: 'Fodder stock covers 7-day maintenance needs plus a 20% weather-delay buffer.',
        hi: 'चारा स्टॉक 7 दिन की जरूरत और 20% अतिरिक्त मौसम बफर को पूरा करता है।',
      },
      alternative: {
        en: 'Source verified dry bhusa locally; never substitute unfamiliar or moldy waste fodder.',
        hi: 'स्थानीय स्तर पर साफ सूखा भूसा लें; कभी भी फफूंद लगा या खराब चारा न दें।',
      },
    },
    {
      key: 'labourUnits',
      label: { en: 'Available Labour (People / Days)', hi: 'उपलब्ध श्रम (व्यक्ति-दिवस)' },
      unit: { en: 'person-days', hi: 'व्यक्ति-दिवस' },
      available: resources.labourUnits,
      required: roundToOne(totalReq.labourUnits),
      reserveFormulaDesc: {
        en: 'Usable = Stock − 0.5 day morning-after check reserve (if ≥ 2)',
        hi: 'उपयोगी मात्रा = कुल श्रम − सुबह जांच हेतु 0.5 दिन आरक्षित',
      },
      nextStepTight: {
        en: 'Complete calf bedding, shed curtains, and nursery covers before sunset; defer daytime tasks to tomorrow morning.',
        hi: 'सूर्यास्त से पहले बछड़ा बिछावन, पर्दे व नर्सरी कवर पूरा करें; बाकी काम कल सुबह करें।',
      },
      nextStepOk: {
        en: 'Available hands are enough to finish evening setup before sunset and inspect fields at dawn.',
        hi: 'सूर्यास्त से पहले सभी सुरक्षा कार्य और सुबह खेत जांच करने के लिए श्रम पर्याप्त है।',
      },
      alternative: {
        en: 'Coordinate mutual Shramdaan (evening labour exchange) with a neighbor in Village Cooperation.',
        hi: 'गाँव सहयोग में पड़ोसी किसान के साथ आपसी श्रमदान (शाम की मदद) का समन्वय करें।',
      },
    },
    {
      key: 'budgetInr',
      label: { en: 'Available Winter Prep Budget', hi: 'उपलब्ध नकद बजट' },
      unit: { en: 'INR (₹)', hi: 'रुपये (₹)' },
      available: resources.budgetInr,
      required: null,
      reserveFormulaDesc: {
        en: '25% retained as household emergency contingency; local mandi prices vary.',
        hi: '25% घरेलू आपातकालीन सुरक्षा हेतु आरक्षित; स्थानीय दरें अलग होती हैं।',
      },
      nextStepTight: {
        en: 'Prioritize zero-cash actions (on-farm straw, light irrigation, gunny curtains) before purchasing materials.',
        hi: 'बिना खर्च वाले उपायों (खेत का पुआल, हल्की सिंचाई, पुराने बोरे) को सबसे पहले अपनाएं।',
      },
      nextStepOk: {
        en: 'Use emergency cash only to close physical shortages (fodder/sheets)—never on unverified chemical sprays.',
        hi: 'बजट का उपयोग केवल चारा, पुआल या तिरपाल की वास्तविक कमी दूर करने में करें।',
      },
      alternative: {
        en: 'Use Village Cooperation temporary sheet loans instead of buying new tarpaulins.',
        hi: 'नया तिरपाल खरीदने के बजाय गाँव सहयोग से अस्थायी उधार चादरें प्राप्त करें।',
      },
    },
  ];

  const resourceGaps: ResourceGapItem[] = gapMeta.map((item) => {
    const availState = options?.resourceOverride
      ? { state: 'available' as ResourceAvailabilityState, rawAvailable: item.available }
      : getAvailabilityState(profile, item.key);

    const safetyReserve =
      availState.rawAvailable === null
        ? 0
        : computeSafetyReserve(item.key, item.available, safetyReservePct);
    const usableQuantity =
      availState.rawAvailable === null
        ? null
        : Math.max(0, roundToOne(item.available - safetyReserve));

    if (item.required === null) {
      return {
        resourceKey: item.key,
        label: item.label,
        unit: item.unit,
        availabilityState: availState.state,
        available: item.available,
        rawAvailable: availState.rawAvailable,
        required: null,
        safetyReserve,
        usableQuantity,
        shortage: 0,
        safeSurplus: 0,
        status: availState.state === 'not_sure' ? 'Not Sure' : 'Guidance Only',
        hasUnverifiedPortion: true,
        formulaNote: item.reserveFormulaDesc,
        suggestedNextStep: item.available < 1000 ? item.nextStepTight : item.nextStepOk,
        alternativeAction: item.alternative,
      };
    }

    const req = item.required;
    const isNotSure = availState.state === 'not_sure' || availState.rawAvailable === null;
    const shortage = isNotSure
      ? req
      : Math.max(0, roundToOne(req - (usableQuantity ?? 0)));
    const safeSurplus = isNotSure
      ? 0
      : Math.max(0, roundToOne((usableQuantity ?? 0) - req));

    let status: ResourceGapItem['status'];
    if (isNotSure) {
      status = req === 0 ? 'Guidance Only' : 'Not Sure';
    } else if (req === 0) {
      status = hasUnverifiedCropRule ? 'Guidance Only' : 'Sufficient';
    } else if (shortage > 0) {
      status = 'Shortage';
    } else if ((usableQuantity ?? 0) <= req * 1.15) {
      status = 'Tight';
    } else {
      status = 'Sufficient';
    }

    return {
      resourceKey: item.key,
      label: item.label,
      unit: item.unit,
      availabilityState: availState.state,
      available: item.available,
      rawAvailable: availState.rawAvailable,
      required: req,
      safetyReserve,
      usableQuantity,
      shortage,
      safeSurplus,
      status,
      hasUnverifiedPortion:
        hasUnverifiedCropRule &&
        (item.key === 'mulchKg' || item.key === 'coveringSheets' || item.key === 'labourUnits'),
      formulaNote: item.reserveFormulaDesc,
      suggestedNextStep: isNotSure
        ? {
            en: 'Quantity marked "Not Sure". Count your actual stock in Step 2 so shortage & surplus can be verified.',
            hi: 'मात्रा "निश्चित नहीं" के रूप में दर्ज है। सटीक गणना के लिए चरण 2 में अपना वास्तविक स्टॉक दर्ज करें।',
          }
        : shortage > 0
        ? item.nextStepTight
        : item.nextStepOk,
      alternativeAction: item.alternative,
    };
  });

  // Build rich, self-explanatory PriorityActionStep cards
  const combinedItems: Array<{
    score: number;
    targetType: 'livestock' | 'crop';
    targetName: string;
    targetLabel: BilingualText;
    visualGuideId: PriorityActionStep['visualGuideId'];
    timingCategory: PriorityActionStep['timingCategory'];
    title: BilingualText;
    instruction: BilingualText;
    actionBullets: BilingualText[];
    why: BilingualText;
    safety: BilingualText;
    fallbackAlternative: BilingualText;
    verifiedCalculationAvailable: boolean;
    needed: ResourceRequirementBundle;
    allocated: ResourceRequirementBundle;
    shortage: ResourceRequirementBundle;
    feasibility: 'Ready' | 'Partial' | 'Constrained';
    ruleId: string;
    sourceReference: string;
  }> = [];

  for (const l of livestockPriorities) {
    const f: 'Ready' | 'Partial' | 'Constrained' =
      l.feasibilityStatus === 'Feasible'
        ? 'Ready'
        : l.feasibilityStatus === 'Partially Covered'
        ? 'Partial'
        : 'Constrained';
    const enAnimal = translateAnimalName(l.animalKey, l.animalType, l.count, 'en');
    const hiAnimalTitle = translateAnimalName(l.animalKey, l.animalType, l.count, 'hi', true);
    const hiAnimalDisplay = translateAnimalName(l.animalKey, l.animalType, l.count, 'hi', false);
    const enVuln = translateVulnerability(l.vulnerability, 'en');
    const hiVuln = translateVulnerability(l.vulnerability, 'hi');

    combinedItems.push({
      score: l.priorityScore,
      targetType: 'livestock',
      targetName: `${l.count} ${enAnimal}`,
      targetLabel: {
        en: `${l.count} ${enAnimal} (${enVuln})`,
        hi: `${l.count} ${hiAnimalDisplay} (${hiVuln})`,
      },
      visualGuideId: l.visualGuideId,
      timingCategory: l.timingCategory,
      title: {
        en: `Protect ${l.count} ${enAnimal} (${enVuln})`,
        hi: `${l.count} ${hiAnimalTitle} की सुरक्षा करें`,
      },
      instruction: l.recommendedAction,
      actionBullets: l.actionSteps,
      why: l.winterRisk,
      safety: l.safetyWarning,
      fallbackAlternative: l.fallbackAlternative,
      verifiedCalculationAvailable: l.verifiedCalculationAvailable,
      needed: l.resourcesNeeded,
      allocated: l.resourcesAllocated,
      shortage: l.remainingShortage,
      feasibility: f,
      ruleId: l.ruleId,
      sourceReference: l.sourceReference,
    });
  }

  for (const c of cropPriorities) {
    const f: 'Ready' | 'Partial' | 'Constrained' =
      c.feasibilityStatus === 'Feasible' || c.feasibilityStatus === 'Guidance Only'
        ? 'Ready'
        : c.feasibilityStatus === 'Partially Covered'
        ? 'Partial'
        : 'Constrained';
    const enCrop = translateCropName(c.cropKey, c.cropName, 'en');
    const hiCrop = translateCropName(c.cropKey, c.cropName, 'hi');
    const enStage = translateGrowthStage(c.growthStage, 'en');
    const hiStage = translateGrowthStage(c.growthStage, 'hi');

    combinedItems.push({
      score: c.priorityScore,
      targetType: 'crop',
      targetName: `${enCrop} (${c.areaAcres} ac)`,
      targetLabel: {
        en: `${enCrop} (${c.areaAcres} ac · ${enStage})`,
        hi: `${hiCrop} (${c.areaAcres} एकड़ · ${hiStage})`,
      },
      visualGuideId: c.visualGuideId,
      timingCategory: c.timingCategory,
      title: {
        en: `Protect ${enCrop} — ${c.areaAcres} ac (${enStage})`,
        hi: `${hiCrop} (${c.areaAcres} एकड़) की सुरक्षा करें`,
      },
      instruction: c.recommendedAction,
      actionBullets: c.actionSteps,
      why: c.reason,
      safety: c.safetyNote,
      fallbackAlternative: c.fallbackAlternative,
      verifiedCalculationAvailable: c.verifiedCalculationAvailable,
      needed: c.resourcesNeeded,
      allocated: c.resourcesAllocated,
      shortage: c.remainingShortage,
      feasibility: f,
      ruleId: c.ruleId,
      sourceReference: c.sourceReference,
    });
  }

  combinedItems.sort((a, b) => b.score - a.score);

  const prioritySequence: PriorityActionStep[] = combinedItems.map((item, index) => {
    const tier: ActionTier =
      item.score >= 85 ? 'Immediate' : item.score >= 65 ? 'High Priority' : 'Preventive';

    return {
      id: `step-${index + 1}-${item.ruleId}`,
      order: index + 1,
      tier,
      targetType: item.targetType,
      targetName: item.targetName,
      targetLabel: item.targetLabel,
      visualGuideId: item.visualGuideId,
      timingCategory: item.timingCategory,
      timingLabel: getTimingLabel(item.timingCategory),
      title: item.title,
      instruction: item.instruction,
      actionBullets: item.actionBullets,
      whyThisPriority: item.why,
      requiredSummary: {
        en: item.verifiedCalculationAvailable
          ? formatBundleText(item.needed, 'en')
          : 'Guidance only (no fixed per-acre material ratio calculated)',
        hi: item.verifiedCalculationAvailable
          ? formatBundleText(item.needed, 'hi')
          : 'केवल मार्गदर्शन (निश्चित प्रति-एकड़ सामग्री अनुपात लागू नहीं)',
      },
      availableSummary: {
        en: item.verifiedCalculationAvailable
          ? formatBundleText(item.allocated, 'en')
          : 'Routine field care & monitoring',
        hi: item.verifiedCalculationAvailable
          ? formatBundleText(item.allocated, 'hi')
          : 'नियमित देखभाल और निगरानी',
      },
      shortageSummary: {
        en: item.verifiedCalculationAvailable
          ? formatBundleText(item.shortage, 'en')
          : 'None calculated',
        hi: item.verifiedCalculationAvailable
          ? formatBundleText(item.shortage, 'hi')
          : 'कोई कमी गणना नहीं',
      },
      fallbackAlternative: item.fallbackAlternative,
      verifiedCalculationAvailable: item.verifiedCalculationAvailable,
      safetyWarning: item.safety,
      feasibility: item.feasibility,
      ruleId: item.ruleId,
      sourceReference: item.sourceReference,
    };
  });

  // If latest Morning-After check reported damp shelter or mild crop/nursery stress, surface an explicit follow-up adjustment step
  if (
    options?.latestObservation &&
    (options.latestObservation.shelterBeddingCondition !== 'dry' ||
      options.latestObservation.cropCondition !== 'good' ||
      options.latestObservation.nurseryCondition !== 'good' ||
      options.latestObservation.animalCondition !== 'good')
  ) {
    prioritySequence.unshift({
      id: `step-0-morning-followup-${options.latestObservation.id}`,
      order: 1,
      tier: 'Immediate',
      targetType: 'resource',
      targetName: 'Morning-After Follow-Up',
      targetLabel: {
        en: 'Morning-After Follow-Up',
        hi: 'सुबह की जांच का सुधार कार्य',
      },
      visualGuideId:
        options.latestObservation.shelterBeddingCondition !== 'dry'
          ? 'calf_shelter'
          : 'fog_inspection',
      timingCategory: 'before_sunset',
      timingLabel: getTimingLabel('before_sunset'),
      title: {
        en: 'Morning-After Observation Follow-Up',
        hi: 'पिछली सुबह की जांच के अनुसार सुधार कार्य',
      },
      instruction: options.latestObservation.nextNightAdjustment,
      actionBullets: [
        options.latestObservation.nextNightAdjustment,
        {
          en: 'Re-check vulnerable beds and shelter dryness 1 hour before dusk; consult your local KVK or veterinarian if symptoms persist.',
          hi: 'सूर्यास्त से 1 घंटा पहले संवेदनशील क्यारियों व आश्रय के सूखेपन की दोबारा जांच करें; समस्या बनी रहे तो KVK या पशु चिकित्सक से सलाह लें।',
        },
      ],
      whyThisPriority: {
        en: 'Recorded from your latest Morning-After Check log to adjust tonight’s preparation.',
        hi: 'आज रात की तैयारी सुधारने के लिए आपकी पिछली सुबह की जांच के आधार पर जोड़ा गया।',
      },
      requiredSummary: {
        en: 'Use your 15% dry straw & spare cover reserve',
        hi: 'अपना 15% आरक्षित सूखा पुआल व अतिरिक्त कवर उपयोग करें',
      },
      availableSummary: {
        en: `${reserveStraw} kg straw reserve`,
        hi: `${reserveStraw} किग्रा आरक्षित पुआल`,
      },
      shortageSummary: { en: 'Check reserve stock', hi: 'आरक्षित स्टॉक जांचें' },
      fallbackAlternative: {
        en: 'Use elevated dry slats or temporary windward gunny curtains if straw reserve is exhausted.',
        hi: 'आरक्षित पुआल खत्म होने पर ऊंचे सूखे तख्त या जूट बोरे का पर्दा लगाएं।',
      },
      verifiedCalculationAvailable: false,
      safetyWarning: {
        en: 'ADVISORY NOTE: KhetKavach adjusts preparation steps based on your notes—it does not diagnose crop or animal diseases.',
        hi: 'सलाह नोट: खेतकवच केवल आपके अवलोकन के आधार पर तैयारी क्रम समायोजित करता है—यह किसी रोग का निदान नहीं करता।',
      },
      feasibility: 'Ready',
      ruleId: 'KK-MORNING-FOLLOWUP',
      sourceReference: 'Morning-After Farm Inspection Log',
    });

    // Re-number sequentially
    prioritySequence.forEach((s, i) => {
      s.order = i + 1;
    });
  }

  // Incorporate Farmer-Reported Symptoms / Problems deterministically without diagnosing diseases
  const activeReported = reportedProblems.filter((p) => p !== 'none_currently');
  if (activeReported.length > 0) {
    const hasLivestockChill =
      activeReported.includes('livestock_chilled') || activeReported.includes('shelter_shortage');
    const hasYellowingOrCold =
      activeReported.includes('leaves_yellowing') || activeReported.includes('cold_effect_plants');

    if (hasLivestockChill && profile.livestock.length > 0) {
      prioritySequence.unshift({
        id: 'step-problem-livestock-chill',
        order: 1,
        tier: 'Immediate',
        targetType: 'problem',
        targetName: 'Reported Livestock Cold Stress',
        targetLabel: {
          en: 'Reported Livestock Cold Stress',
          hi: 'पशुओं में ठंड का असर',
        },
        visualGuideId: 'calf_shelter',
        timingCategory: 'before_sunset',
        timingLabel: getTimingLabel('before_sunset'),
        title: {
          en: 'Immediate Relief for Chilled Livestock (Draft & Wet-Floor Check)',
          hi: 'ठंड से प्रभावित पशुओं के लिए तत्काल आश्रय व बिछावन सुधार',
        },
        instruction: {
          en: 'Move shivering or chilled animals away from drafts immediately, replace wet floor straw, offer lukewarm water, and call a veterinarian if lethargy persists.',
          hi: 'कंपकंपी या ठंड झेल रहे पशुओं को तुरंत हवा की सीधी धार से हटाकर सूखे पुआल पर लाएं, गुनगुना पानी दें और सुस्ती बनी रहने पर पशु चिकित्सक को दिखाएं।',
        },
        actionBullets: [
          {
            en: 'Seal lower windward openings with jute sacks or tarpaulin while keeping top 20 cm ventilated.',
            hi: 'नीचे की ठंडी हवा रोकने हेतु बोरे/तिरपाल लगाएं, पर ऊपर से 20 सेमी हवा निकासी खुली रखें।',
          },
          {
            en: 'Verify drinking water is clean and lukewarm—never ice-cold.',
            hi: 'पीने का पानी साफ और हल्का गुनगुना रखें।',
          },
        ],
        whyThisPriority: {
          en: 'Added because you reported livestock cold stress or shelter shortage in Step 3.',
          hi: 'आपने चरण 3 में पशुओं को ठंड लगने या आश्रय कमी की समस्या दर्ज की है।',
        },
        requiredSummary: {
          en: 'Priority use of dry straw & shelter curtains',
          hi: 'उपलब्ध सूखे पुआल व पर्दों का प्राथमिकता उपयोग',
        },
        availableSummary: {
          en: `${resources.dryStrawKg} kg straw · ${resources.coveringSheets} sheets`,
          hi: `${resources.dryStrawKg} किग्रा पुआल · ${resources.coveringSheets} चादरें`,
        },
        shortageSummary: {
          en: resources.dryStrawKg < 20 ? 'Need dry straw via Village' : 'Ready to act immediately',
          hi: resources.dryStrawKg < 20 ? 'गाँव सहयोग से सूखा पुआल मांगें' : 'तुरंत करने योग्य',
        },
        fallbackAlternative: {
          en: 'If straw is out, raise animals onto dry wooden slats or thick folded dry jute sacks.',
          hi: 'पुआल कम होने पर सूखे तख्त या मोटे जूट के बोरे नीचे बिछाएं।',
        },
        verifiedCalculationAvailable: false,
        safetyWarning: {
          en: 'MEDICAL DISCLAIMER: KhetKavach provides shelter preparedness steps only—it does not provide veterinary diagnosis or medication.',
          hi: 'चिकित्सा अस्वीकरण: खेतकवच केवल आश्रय सुरक्षा मार्गदर्शन देता है—यह कोई पशु रोग निदान या दवा नहीं बताता।',
        },
        feasibility: resources.dryStrawKg > 0 || resources.coveringSheets > 0 ? 'Ready' : 'Constrained',
        ruleId: 'KK-PROB-LIVESTOCK-CHILL',
        sourceReference: 'Farmer-Reported Cold Stress Escalation',
      });
    }

    if (hasYellowingOrCold && profile.crops.length > 0) {
      prioritySequence.push({
        id: 'step-problem-crop-cold',
        order: prioritySequence.length + 1,
        tier: 'High Priority',
        targetType: 'problem',
        targetName: 'Reported Plant Yellowing / Cold Stress',
        targetLabel: {
          en: 'Reported Plant Yellowing / Cold Stress',
          hi: 'फसल पीली पड़ना / ठंड का असर',
        },
        visualGuideId: 'fog_inspection',
        timingCategory: 'morning',
        timingLabel: getTimingLabel('morning'),
        title: {
          en: 'Field Inspection & Drainage Check for Yellowing / Cold-Affected Leaves',
          hi: 'पीली पड़ती या ठंड से प्रभावित फसल की जड़-निकासी व KVK जांच',
        },
        instruction: {
          en: 'Inspect soil moisture and root drainage in yellowing patches before adding fertilizer or irrigation, and share your crop photo directly with your local KVK expert rather than guessing chemical sprays.',
          hi: 'पीले पड़ते हिस्सों में खाद या सिंचाई डालने से पहले मिट्टी की नमी व जल निकासी जांचें, और बिना अनुमान के स्प्रे करने के बजाय स्थानीय KVK विशेषज्ञ को फसल दिखाएं।',
        },
        actionBullets: [
          {
            en: 'Check if excess cold moisture/waterlogging is stressing roots; open field drainage outlets where soil is soggy.',
            hi: 'देखें कि कहीं जड़ों में अधिक नमी या जलभराव तो नहीं है; गीली क्यारियों से पानी निकासी खोलें।',
          },
          {
            en: 'Inspect foliage underside once morning fog clears and document patches for KVK/agro-advisor review.',
            hi: 'कोहरा छंटने पर पत्तियों की निचली सतह देखें और KVK सलाहकार को दिखाने हेतु विवरण सहेजें।',
          },
        ],
        whyThisPriority: {
          en: 'Added because you reported leaf yellowing or visible cold effects on plants in Step 3.',
          hi: 'आपने चरण 3 में पत्तियों के पीले पड़ने या पौधों पर ठंड के असर की सूचना दर्ज की है।',
        },
        requiredSummary: {
          en: 'Field walk + drainage spade check',
          hi: 'खेत निरीक्षण व जल निकासी सफाई',
        },
        availableSummary: {
          en: `${resources.labourUnits} person-days labour`,
          hi: `${resources.labourUnits} व्यक्ति-दिवस श्रम`,
        },
        shortageSummary: { en: 'No material purchase required first', hi: 'पहले किसी खरीद की आवश्यकता नहीं' },
        fallbackAlternative: {
          en: 'Avoid evening irrigation in yellowing plots during foggy or waterlogged weather until soil drains.',
          hi: 'कोहरे या गीलेपन में पीली पड़ती फसल में अतिरिक्त शाम की सिंचाई न करें।',
        },
        verifiedCalculationAvailable: false,
        safetyWarning: {
          en: 'NO DIAGNOSIS CLAIM: Leaf yellowing can stem from cold stress, nutrient deficiency, drainage issues, or disease. Consult KVK before chemical application.',
          hi: 'रोग निदान अस्वीकरण: पत्तियां पीली पड़ने के कई कारण (ठंड, जलभराव, पोषक तत्व या रोग) हो सकते हैं। किसी भी दवा से पहले KVK से पुष्टि करें।',
        },
        feasibility: 'Ready',
        ruleId: 'KK-PROB-CROP-SYMPTOM',
        sourceReference: 'Farmer-Reported Crop Observation Boundary Rule',
      });
    }

    prioritySequence.forEach((s, i) => {
      s.order = i + 1;
    });
  }

  const topScore = Math.max(
    0,
    ...livestockPriorities.map((l) => l.priorityScore),
    ...cropPriorities.map((c) => c.priorityScore)
  );
  const overallRiskLevel: RiskCategory =
    profile.crops.length === 0 && profile.livestock.length === 0
      ? 'Low'
      : riskFromScore(topScore);

  return {
    id: `plan-${Date.now()}`,
    farmProfileId: profile.id,
    generatedAt: new Date().toISOString(),
    winterCondition: condition,
    overallRiskLevel,
    weatherContextUsed: options?.weatherContext,
    reportedProblemsUsed: reportedProblems,
    cropPriorities,
    livestockPriorities,
    resourceGaps,
    prioritySequence,
    safetyDisclaimer: {
      en: 'Preparedness Guidance Only: Calculations transparently separate your saved stock, safety reserves, and verified extension rule requirements. KhetKavach does not invent yield-loss percentages, diagnose diseases, or replace local KVK and veterinary advice.',
      hi: 'केवल तैयारी मार्गदर्शन: गणना में आपका उपलब्ध स्टॉक, सुरक्षा आरक्षित हिस्सा और सत्यापित कृषि नियम स्पष्ट रूप से अलग दिखाए गए हैं। खेतकवच उपज नुकसान का अनुमान या रोग निदान नहीं करता और स्थानीय KVK व पशु चिकित्सक का स्थान नहीं लेता।',
    },
    engineMode: options?.engineMode ?? 'local',
    isDemo: options?.isDemo,
  };
}
