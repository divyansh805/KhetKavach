import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  HelpCircle,
  Home,
  MapPin,
  Minus,
  Plus,
  Save,
  Settings,
  ShieldCheck,
  Sprout,
  Trash2,
} from 'lucide-react';
import { useFarmContext } from '../context/FarmContext';
import { STATE_DISTRICT_DIRECTORY, translateStateLabel } from '../data/indianDistricts';
import {
  AGE_GROUP_OPTIONS,
  BIGHA_CONVERSION_PRESETS,
  BORI_APPROX_KG,
  convertAreaToAcres,
  CROP_OPTIONS,
  createEmptyInventoryMeta,
  GROWTH_STAGE_OPTIONS,
  INDIAN_STATES,
  inventoryMetaToFarmResources,
  LIVESTOCK_OPTIONS,
  SHELTER_CONDITION_OPTIONS,
  SHELTER_TYPE_OPTIONS,
  SPECIAL_CONDITION_OPTIONS,
  WINTER_CONDITION_OPTIONS,
} from '../engine/ruleLibrary';
import { translateAnimalName, translateCropName } from '../i18n/translations';
import { validateFarmProfileInput } from '../services/api';
import { searchIndianLocations } from '../services/weatherService';
import type {
  AreaUnit,
  CropEntry,
  CropGrowthStage,
  ExistingProtectionMeta,
  FarmProfile,
  FarmResourcesInventoryMeta,
  IrrigationAvailability,
  LivestockAgeGroup,
  LivestockEntry,
  LivestockSpecialCondition,
  LivestockVulnerability,
  ResourceAvailabilityState,
  ShelterCondition,
  ShelterType,
  WeightUnit,
  WinterCondition,
} from '../types/khetkavach';

function hydrateInventoryMeta(profile: FarmProfile): FarmResourcesInventoryMeta {
  if (profile.inventoryMeta) {
    return JSON.parse(JSON.stringify(profile.inventoryMeta));
  }
  const base = createEmptyInventoryMeta();
  const r = profile.resources;
  if (r.dryStrawKg > 0) base.dryStraw = { status: 'available', rawValue: r.dryStrawKg, unit: 'kg' };
  if (r.coveringSheets > 0) base.tarpaulinSheets = { status: 'available', rawValue: r.coveringSheets };
  if (r.fodderKg > 0) base.dryFodder = { status: 'available', rawValue: r.fodderKg, unit: 'kg' };
  if (r.mulchKg > 0) base.mulch = { status: 'available', rawValue: r.mulchKg, unit: 'kg' };
  if (r.labourUnits > 0) base.labour = { status: 'available', rawValue: r.labourUnits };
  if (r.budgetInr > 0) base.budget = { status: 'available', rawValue: r.budgetInr };
  return base;
}

function defaultProtection(): ExistingProtectionMeta {
  return {
    cropCoverAvailable: false,
    livestockShelterAvailable: false,
    windProtectionAvailable: false,
    drainageAvailable: false,
  };
}

function mapLivestockVulnerability(
  animalKey: string,
  ageGroup: LivestockAgeGroup,
  specialCondition: LivestockSpecialCondition
): LivestockVulnerability {
  if (animalKey === 'calf' || ageGroup === 'young') return 'young_calf';
  if (specialCondition === 'weak_recovering' || ageGroup === 'old') return 'aged_sick';
  if (specialCondition === 'pregnant') return 'pregnant';
  if (specialCondition === 'lactating') return 'lactating';
  return 'healthy_adult';
}

type InventoryNumericKey = Exclude<
  keyof FarmResourcesInventoryMeta,
  'shelterType' | 'shelterCondition'
>;

interface InventoryRowSpec {
  key: InventoryNumericKey;
  labelEn: string;
  labelHi: string;
  descEn: string;
  descHi: string;
  exampleEn: string;
  exampleHi: string;
  unitEn: string;
  unitHi: string;
  hasWeightSwitch?: boolean;
  step: number;
  presets: number[];
}

const INVENTORY_ROWS: InventoryRowSpec[] = [
  {
    key: 'dryStraw',
    labelEn: 'Dry Straw / Parali',
    labelHi: 'सूखा पुआल / पराली',
    descEn: 'Used for animal shed bedding and frost-row mulch.',
    descHi: 'पशुशाला के बिछावन और फसलों की मेड़ पर बिछाने के लिए।',
    exampleEn: `e.g. 90 kg, 1 quintal, or 4 bori (~${BORI_APPROX_KG} kg/bori)`,
    exampleHi: `उदा. 90 किग्रा, 1 क्विंटल, या 4 बोरी (1 बोरी ≈ ${BORI_APPROX_KG} किग्रा)`,
    unitEn: 'kg',
    unitHi: 'किग्रा',
    hasWeightSwitch: true,
    step: 10,
    presets: [50, 100, 200],
  },
  {
    key: 'tarpaulinSheets',
    labelEn: 'Tarpaulin / Plastic Sheets',
    labelHi: 'तिरपाल / प्लास्टिक चादरें',
    descEn: 'Used for shed windbreak curtains and nursery low-tunnels (1 sheet ≈ 9 sq.m).',
    descHi: 'पशु बाड़े के पर्दे और सब्ज़ी नर्सरी ढकने के लिए।',
    exampleEn: 'e.g. 3 sheets',
    exampleHi: 'उदा. 3 चादरें',
    unitEn: 'sheets',
    unitHi: 'चादरें',
    step: 1,
    presets: [1, 2, 4],
  },
  {
    key: 'gunnyBags',
    labelEn: 'Gunny Bags (Jute Bori)',
    labelHi: 'जूट के बोरे',
    descEn: 'Stitched together as breathable windward shed curtains (4 bags ≈ 1 curtain).',
    descHi: 'हवा-रोधी पर्दा बनाने या नर्सरी ढकने के लिए (4 बोरे ≈ 1 पर्दा)।',
    exampleEn: 'e.g. 8 bags',
    exampleHi: 'उदा. 8 बोरे',
    unitEn: 'bags',
    unitHi: 'बोरे',
    step: 2,
    presets: [4, 8, 12],
  },
  {
    key: 'dryFodder',
    labelEn: 'Dry Fodder (Bhusa)',
    labelHi: 'सूखा चारा (भूसा / कड़बी)',
    descEn: 'Clean dry roughage stock available for the next 7 winter days.',
    descHi: 'अगले 7 दिनों के लिए उपलब्ध साफ़ सूखे चारे का भंडार।',
    exampleEn: 'e.g. 200 kg or 8 bori',
    exampleHi: 'उदा. 200 किग्रा या 8 बोरी',
    unitEn: 'kg',
    unitHi: 'किग्रा',
    hasWeightSwitch: true,
    step: 20,
    presets: [100, 200, 400],
  },
  {
    key: 'greenFodder',
    labelEn: 'Green Fodder (Berseem / Oats)',
    labelHi: 'हरा चारा (बरसीम / जई)',
    descEn: 'Fresh green fodder available now (counted at 35% dry-matter equivalent).',
    descHi: 'ताज़ा हरा चारा उपलब्धता (सूखे चारे के बराबर 35% गिना जाता है)।',
    exampleEn: 'e.g. 100 kg',
    exampleHi: 'उदा. 100 किग्रा',
    unitEn: 'kg',
    unitHi: 'किग्रा',
    hasWeightSwitch: true,
    step: 20,
    presets: [50, 100, 200],
  },
  {
    key: 'cropCoverMaterial',
    labelEn: 'Crop-Cover Cloth / Agro-Net',
    labelHi: 'फसल-कवर कपड़ा / नेट',
    descEn: 'Non-woven cover, cloth, or polytunnel sheet specifically for nursery beds.',
    descHi: 'नर्सरी या पौध क्यारियों को ढकने के लिए कपड़ा या शीट।',
    exampleEn: 'e.g. 2 covers',
    exampleHi: 'उदा. 2 कवर',
    unitEn: 'covers',
    unitHi: 'कवर',
    step: 1,
    presets: [1, 2, 4],
  },
  {
    key: 'mulch',
    labelEn: 'Organic Mulch (Leaves / Husk)',
    labelHi: 'जैविक मल्च (सूखी पत्तियाँ / भूसा)',
    descEn: 'Used over potato ridges and vegetable soil beds to retain ground warmth.',
    descHi: 'आलू की मेड़ और सब्ज़ी क्यारी में ज़मीन की गर्माहट बनाए रखने के लिए।',
    exampleEn: 'e.g. 100 kg',
    exampleHi: 'उदा. 100 किग्रा',
    unitEn: 'kg',
    unitHi: 'किग्रा',
    hasWeightSwitch: true,
    step: 10,
    presets: [50, 100, 200],
  },
  {
    key: 'labour',
    labelEn: 'Available Labour (Before Sunset)',
    labelHi: 'उपलब्ध श्रम (सूर्यास्त से पहले)',
    descEn: 'Family members or helpers available today for setup tasks.',
    descHi: 'आज शाम की तैयारी के लिए उपलब्ध परिवार के सदस्य या सहायक।',
    exampleEn: 'e.g. 2 person-days',
    exampleHi: 'उदा. 2 व्यक्ति-दिवस',
    unitEn: 'person-days',
    unitHi: 'व्यक्ति-दिवस',
    step: 0.5,
    presets: [1, 2, 3],
  },
  {
    key: 'budget',
    labelEn: 'Emergency Budget Ready (₹)',
    labelHi: 'उपलब्ध नकद बजट (₹)',
    descEn: 'Cash immediately usable if emergency tarpaulin, twine, or fodder is needed.',
    descHi: 'जरूरत पड़ने पर तिरपाल, रस्सी या चारा खरीदने के लिए तुरंत उपलब्ध राशि।',
    exampleEn: 'e.g. ₹1000',
    exampleHi: 'उदा. ₹1000',
    unitEn: '₹',
    unitHi: '₹',
    step: 100,
    presets: [500, 1000, 2000],
  },
];

interface FarmSetupFormProps {
  compactMode?: boolean;
  onSavedSuccess?: () => void;
  submitLabelHi?: string;
  submitLabelEn?: string;
}

export const FarmSetupForm: React.FC<FarmSetupFormProps> = ({
  compactMode = false,
  onSavedSuccess,
  submitLabelHi,
  submitLabelEn,
}) => {
  const { farmProfile, saveFarmProfile, language, largeText, setLargeText } = useFarmContext();
  const isHi = language === 'hi';

  const [draft, setDraft] = useState<FarmProfile>(() => {
    const cloned: FarmProfile = JSON.parse(JSON.stringify(farmProfile));
    cloned.inventoryMeta = hydrateInventoryMeta(cloned);
    cloned.existingProtection = cloned.existingProtection ?? defaultProtection();
    return cloned;
  });
  const [activeTab, setActiveTab] = useState<'farm' | 'resources'>('farm');
  const [errors, setErrors] = useState<string[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [resolvingCoords, setResolvingCoords] = useState(false);
  const [coordNote, setCoordNote] = useState<string | null>(null);
  const [customDistrictMode, setCustomDistrictMode] = useState(false);

  useEffect(() => {
    const cloned: FarmProfile = JSON.parse(JSON.stringify(farmProfile));
    cloned.inventoryMeta = hydrateInventoryMeta(cloned);
    cloned.existingProtection = cloned.existingProtection ?? defaultProtection();
    setDraft(cloned);
  }, [farmProfile]);

  const bighaFactor = draft.bighaAcresConversion ?? 0.625;
  const safetyReservePct = draft.safetyReservePct ?? 15;
  const inventoryMeta = useMemo(
    () => draft.inventoryMeta ?? createEmptyInventoryMeta(),
    [draft.inventoryMeta]
  );
  const protectionMeta = useMemo(
    () => draft.existingProtection ?? defaultProtection(),
    [draft.existingProtection]
  );
  const computedResources = useMemo(
    () => inventoryMetaToFarmResources(inventoryMeta),
    [inventoryMeta]
  );
  const notSureCount = useMemo(
    () => INVENTORY_ROWS.filter((r) => inventoryMeta[r.key].status === 'not_sure').length,
    [inventoryMeta]
  );

  const stateDistricts = useMemo(
    () => STATE_DISTRICT_DIRECTORY[draft.location.state] ?? [],
    [draft.location.state]
  );

  const updateMetaField = (
    key: InventoryNumericKey,
    patch: Partial<FarmResourcesInventoryMeta[InventoryNumericKey]>
  ) => {
    setDraft((prev) => {
      const currentMeta = prev.inventoryMeta ?? createEmptyInventoryMeta();
      const nextField = { ...currentMeta[key], ...patch };
      if (nextField.status !== 'available') {
        nextField.rawValue = null;
        nextField.committedToOtherUse = false;
        nextField.committedQuantity = null;
      }
      const nextMeta: FarmResourcesInventoryMeta = { ...currentMeta, [key]: nextField };
      return {
        ...prev,
        inventoryMeta: nextMeta,
        resources: inventoryMetaToFarmResources(nextMeta),
      };
    });
  };

  const updateShelter = (patch: { shelterType?: ShelterType; shelterCondition?: ShelterCondition }) => {
    setDraft((prev) => {
      const currentMeta = prev.inventoryMeta ?? createEmptyInventoryMeta();
      const nextMeta: FarmResourcesInventoryMeta = { ...currentMeta, ...patch };
      return { ...prev, inventoryMeta: nextMeta };
    });
  };

  const updateProtection = (patch: Partial<ExistingProtectionMeta>) => {
    setDraft((prev) => ({
      ...prev,
      existingProtection: { ...(prev.existingProtection ?? defaultProtection()), ...patch },
    }));
  };

  const handleChangeBighaFactor = (nextFactor: number) => {
    setDraft((prev) => ({
      ...prev,
      bighaAcresConversion: nextFactor,
      crops: prev.crops.map((c) => {
        if ((c.areaUnit ?? 'acre') !== 'bigha') return c;
        const raw = c.areaInputValue ?? c.areaAcres;
        return {
          ...c,
          areaAcres: convertAreaToAcres(raw, 'bigha', nextFactor),
        };
      }),
    }));
  };

  const addOrToggleCropCard = (cropKey: string) => {
    const opt = CROP_OPTIONS.find((o) => o.key === cropKey) ?? CROP_OPTIONS[0];
    const existing = draft.crops.find((c) => c.cropKey === cropKey);
    if (existing && cropKey !== 'other') {
      return;
    }
    const next: CropEntry = {
      id: `crop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      cropKey: opt.key,
      cropLabel: opt.en,
      areaAcres: convertAreaToAcres(1, 'bigha', bighaFactor),
      areaInputValue: 1,
      areaUnit: 'bigha',
      growthStage: opt.key === 'vegetable_nursery' ? 'seedling' : 'flowering',
      irrigationAvailable: 'yes',
      concern: '',
    };
    setDraft((prev) => ({ ...prev, crops: [...prev.crops, next] }));
  };

  const updateCrop = (id: string, patch: Partial<CropEntry>) => {
    setDraft((prev) => ({
      ...prev,
      crops: prev.crops.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const removeCrop = (id: string) => {
    setDraft((prev) => ({ ...prev, crops: prev.crops.filter((c) => c.id !== id) }));
  };

  const addLivestockCard = (animalKey: string) => {
    const opt = LIVESTOCK_OPTIONS.find((o) => o.key === animalKey) ?? LIVESTOCK_OPTIONS[0];
    const existing = draft.livestock.find((l) => l.animalKey === animalKey);
    if (existing && animalKey !== 'other') {
      updateLivestock(existing.id, { count: existing.count + 1 });
      return;
    }
    const defaultAge: LivestockAgeGroup = animalKey === 'calf' ? 'young' : 'adult';
    const defaultSpec: LivestockSpecialCondition =
      animalKey === 'cow' || animalKey === 'buffalo' ? 'lactating' : 'none';
    const next: LivestockEntry = {
      id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      animalKey: opt.key,
      animalLabel: opt.en,
      count: 1,
      ageGroup: defaultAge,
      specialCondition: defaultSpec,
      vulnerability: mapLivestockVulnerability(opt.key, defaultAge, defaultSpec),
    };
    setDraft((prev) => ({ ...prev, livestock: [...prev.livestock, next] }));
  };

  const updateLivestock = (id: string, patch: Partial<LivestockEntry>) => {
    setDraft((prev) => ({
      ...prev,
      livestock: prev.livestock.map((l) => {
        if (l.id !== id) return l;
        const merged = { ...l, ...patch };
        const age = merged.ageGroup ?? (merged.animalKey === 'calf' ? 'young' : 'adult');
        const spec = merged.specialCondition ?? 'none';
        return {
          ...merged,
          ageGroup: age,
          specialCondition: spec,
          vulnerability: mapLivestockVulnerability(merged.animalKey, age, spec),
        };
      }),
    }));
  };

  const removeLivestock = (id: string) => {
    setDraft((prev) => ({ ...prev, livestock: prev.livestock.filter((l) => l.id !== id) }));
  };

  const handleStateChange = (nextState: string) => {
    const list = STATE_DISTRICT_DIRECTORY[nextState] ?? [];
    setCustomDistrictMode(list.length === 0 && Boolean(nextState));
    const first = list[0];
    setDraft((p) => ({
      ...p,
      location: {
        ...p.location,
        state: nextState,
        district: first ? first.name : '',
        lat: first ? first.lat : undefined,
        lon: first ? first.lon : undefined,
        weatherPlaceName: first ? first.name : undefined,
      },
    }));
    if (first) {
      setCoordNote(
        isHi
          ? `${first.hiName} जिला मौसम क्षेत्र चुना गया (${first.lat.toFixed(2)}°N, ${first.lon.toFixed(2)}°E)।`
          : `${first.name} district forecast grid linked (${first.lat.toFixed(2)}°N, ${first.lon.toFixed(2)}°E).`
      );
    } else {
      setCoordNote(null);
    }
  };

  const handleDistrictSelect = (val: string) => {
    if (val === '__custom__') {
      setCustomDistrictMode(true);
      setDraft((p) => ({
        ...p,
        location: { ...p.location, district: '', lat: undefined, lon: undefined },
      }));
      return;
    }
    setCustomDistrictMode(false);
    const match = stateDistricts.find((d) => d.name === val);
    setDraft((p) => ({
      ...p,
      location: {
        ...p.location,
        district: val,
        lat: match?.lat,
        lon: match?.lon,
        weatherPlaceName: match?.name || val,
      },
    }));
    if (match) {
      setCoordNote(
        isHi
          ? `${match.hiName} जिला मौसम क्षेत्र जुड़ा (${match.lat.toFixed(2)}°N, ${match.lon.toFixed(2)}°E)।`
          : `${match.name} district coordinates linked (${match.lat.toFixed(2)}°N, ${match.lon.toFixed(2)}°E).`
      );
    }
  };

  const handleResolveDistrictCoords = async () => {
    const q = draft.location.district.trim() || draft.location.block.trim();
    if (q.length < 2) {
      setCoordNote(
        isHi
          ? 'कृपया पहले जिला या ब्लॉक का नाम चुनें।'
          : 'Select or enter a District or Block name first.'
      );
      return;
    }
    setResolvingCoords(true);
    setCoordNote(null);
    try {
      const results = await searchIndianLocations(q);
      if (results.length > 0) {
        const best = results[0];
        setDraft((prev) => ({
          ...prev,
          location: {
            ...prev.location,
            lat: best.lat,
            lon: best.lon,
            weatherPlaceName: best.name,
          },
        }));
        setCoordNote(
          isHi
            ? `मौसम क्षेत्र जुड़ा: ${best.name} (${best.lat.toFixed(2)}°N, ${best.lon.toFixed(2)}°E)`
            : `Weather coordinates linked: ${best.name} (${best.lat.toFixed(2)}°N, ${best.lon.toFixed(2)}°E)`
        );
      } else {
        setCoordNote(
          isHi
            ? 'इस नाम के निर्देशांक नहीं मिले; आप GPS बटन का उपयोग कर सकते हैं।'
            : 'No exact coordinates matched; you can optionally use Current GPS.'
        );
      }
    } catch {
      setCoordNote(
        isHi ? 'ऑनलाइन स्थान खोज अभी उपलब्ध नहीं है।' : 'Online coordinate lookup unavailable right now.'
      );
    } finally {
      setResolvingCoords(false);
    }
  };

  const handleConsentGeolocation = () => {
    if (!navigator.geolocation) return;
    setCoordNote(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Math.round(pos.coords.latitude * 10000) / 10000;
        const lon = Math.round(pos.coords.longitude * 10000) / 10000;
        setDraft((prev) => ({
          ...prev,
          location: {
            ...prev.location,
            lat,
            lon,
            weatherPlaceName: prev.location.district || 'GPS Farm Location',
          },
        }));
        setCoordNote(
          isHi
            ? `GPS स्थान जोड़ा गया (${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E)`
            : `GPS coordinates attached (${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E)`
        );
      },
      () => {
        setCoordNote(
          isHi
            ? 'स्थान अनुमति नहीं मिली; जिला सूची हमेशा उपलब्ध है।'
            : 'GPS permission declined; district selector remains available.'
        );
      },
      { timeout: 8000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const payload: FarmProfile = {
      ...draft,
      inventoryMeta,
      existingProtection: protectionMeta,
      bighaAcresConversion: bighaFactor,
      safetyReservePct,
      resources: computedResources,
    };
    const check = validateFarmProfileInput(payload, language);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    setErrors([]);
    setSaving(true);
    try {
            const res = await saveFarmProfile(payload);

      if (res.warning) {
        setStatusMsg(`AWS Save Failed: ${res.warning}`);
        return;
      }

      setStatusMsg(
        isHi
          ? 'खेत और संसाधन विवरण सफलतापूर्वक सेव हो गए!'
          : 'Farm details & resources saved to AWS!'
      );

      if (onSavedSuccess) {
        onSavedSuccess();
      }
    } catch (err) {
      setErrors([err instanceof Error ? err.message : 'Unable to save profile.']);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 2-Part Internal Form Tabs */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-[#183D2B]/15 bg-[#FAF7F0] p-1.5 w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('farm')}
          className={`min-h-[44px] px-4 py-2 rounded-lg text-sm sm:text-base font-bold transition-colors ${
            activeTab === 'farm'
              ? 'bg-[#183D2B] text-[#F5F0E6]'
              : 'text-[#183D2B]/80 hover:text-[#183D2B]'
          }`}
        >
          {isHi ? '1. स्थान, फसल व पशुधन' : '1. Location, Crops & Livestock'}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('resources')}
          className={`min-h-[44px] px-4 py-2 rounded-lg text-sm sm:text-base font-bold transition-colors ${
            activeTab === 'resources'
              ? 'bg-[#183D2B] text-[#F5F0E6]'
              : 'text-[#183D2B]/80 hover:text-[#183D2B]'
          }`}
        >
          {isHi ? '2. संसाधन, आश्रय व सेटिंग्स' : '2. Resources, Shelter & Settings'}
        </button>
      </div>

      {errors.length > 0 && (
        <div role="alert" className="rounded-xl border border-[#E8A72E] bg-[#E8A72E]/20 p-4 text-base text-[#183D2B]">
          <p className="font-bold">
            {isHi ? 'सहेजने से पहले कृपया निम्न सुधारें:' : 'Please fix the following before continuing:'}
          </p>
          <ul className="mt-2 list-disc pl-5 space-y-1">
            {errors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {statusMsg && (
        <div
          role="status"
          className="rounded-xl border border-[#183D2B]/20 bg-[#183D2B] p-4 flex items-center gap-3 text-base font-medium text-[#F5F0E6]"
        >
          <CheckCircle2 className="w-5 h-5 text-[#E8A72E] shrink-0" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {activeTab === 'farm' && (
          <div className="space-y-6">
            {/* 1A. FARM LOCATION */}
            <section className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#183D2B]">
                    {isHi ? '1A. गाँव व मौसम स्थान' : '1A. Farm Location'}
                  </h3>
                  <p className="mt-1 text-sm sm:text-base text-[#183D2B]/80">
                    {isHi
                      ? 'अपना राज्य और जिला चुनें। मौसम पूर्वानुमान जिले/ब्लॉक के नजदीकी मौसम ग्रिड पर आधारित होता है।'
                      : 'Choose State and District. Weather forecasts use your nearest district forecast grid.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleResolveDistrictCoords}
                    disabled={resolvingCoords}
                    className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-4 py-2 text-sm font-bold text-[#183D2B] hover:border-[#E8A72E]"
                  >
                    <MapPin className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                    <span>
                      {resolvingCoords
                        ? isHi
                          ? 'खोज जारी...'
                          : 'Finding...'
                        : isHi
                        ? 'जिले से मौसम जोड़ें'
                        : 'Link District Weather'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleConsentGeolocation}
                    className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-4 py-2 text-sm font-bold text-[#183D2B] hover:border-[#E8A72E]"
                  >
                    <Compass className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                    <span>{isHi ? 'वर्तमान GPS जोड़ें' : 'Use GPS Location'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <label htmlFor="ff-farmer-name" className="block text-base font-bold text-[#183D2B]">
                    {isHi ? 'किसान का नाम' : 'Farmer Name'}
                  </label>
                  <input
                    id="ff-farmer-name"
                    type="text"
                    placeholder={isHi ? 'उदा. रामप्रसाद' : 'e.g. Ramprasad'}
                    value={draft.farmerName || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, farmerName: e.target.value }))}
                    className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                  />
                </div>

                <div>
                  <label htmlFor="ff-state" className="block text-base font-bold text-[#183D2B]">
                    {isHi ? 'राज्य *' : 'State *'}
                  </label>
                  <select
                    id="ff-state"
                    value={draft.location.state}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                  >
                    <option value="">{isHi ? 'राज्य चुनें' : 'Select state'}</option>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {translateStateLabel(st, language)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="ff-district" className="block text-base font-bold text-[#183D2B]">
                    {isHi ? 'जिला *' : 'District *'}
                  </label>
                  {stateDistricts.length > 0 && !customDistrictMode ? (
                    <select
                      id="ff-district"
                      value={
                        stateDistricts.some((d) => d.name === draft.location.district)
                          ? draft.location.district
                          : '__custom__'
                      }
                      onChange={(e) => handleDistrictSelect(e.target.value)}
                      className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                    >
                      <option value="">{isHi ? 'जिला चुनें' : 'Select district'}</option>
                      {stateDistricts.map((d) => (
                        <option key={d.name} value={d.name}>
                          {isHi ? d.hiName : d.name}
                        </option>
                      ))}
                      <option value="__custom__">
                        {isHi ? 'अन्य जिला (स्वयं लिखें)' : 'Other district (type manually)'}
                      </option>
                    </select>
                  ) : (
                    <div className="mt-1.5 space-y-1.5">
                      <input
                        id="ff-district"
                        type="text"
                        placeholder={isHi ? 'जिले का नाम लिखें' : 'Enter district name'}
                        value={draft.location.district}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            location: { ...p.location, district: e.target.value },
                          }))
                        }
                        className="w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                      />
                      {stateDistricts.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setCustomDistrictMode(false)}
                          className="text-sm font-bold text-[#183D2B] underline"
                        >
                          {isHi ? '← जिले की सूची से चुनें' : '← Choose from district list'}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="ff-block" className="block text-base font-bold text-[#183D2B]">
                    {isHi ? 'ब्लॉक / तहसील *' : 'Block / Tehsil *'}
                  </label>
                  <input
                    id="ff-block"
                    type="text"
                    placeholder={isHi ? 'उदा. फतेहपुर' : 'e.g. Fatehpur'}
                    value={draft.location.block}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, location: { ...p.location, block: e.target.value } }))
                    }
                    className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                  />
                </div>

                <div>
                  <label htmlFor="ff-village" className="block text-base font-bold text-[#183D2B]">
                    {isHi ? 'गाँव / बस्ती' : 'Village / Locality'}
                  </label>
                  <input
                    id="ff-village"
                    type="text"
                    placeholder={isHi ? 'गाँव का नाम' : 'Village name'}
                    value={draft.location.village || ''}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, location: { ...p.location, village: e.target.value } }))
                    }
                    className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                  />
                </div>
              </div>

              {(coordNote ||
                (typeof draft.location.lat === 'number' && typeof draft.location.lon === 'number')) && (
                <p className="text-sm text-[#183D2B]/85 font-mono bg-[#F5F0E6] rounded-lg px-3.5 py-2 border border-[#183D2B]/12">
                  {coordNote ||
                    `${isHi ? 'मौसम क्षेत्र जुड़ा:' : 'Weather Grid Linked:'} ${draft.location.lat?.toFixed(
                      2
                    )}°N, ${draft.location.lon?.toFixed(2)}°E`}
                </p>
              )}
            </section>

            {/* 1B. CROPS — VISUAL TAP CARDS */}
            <section className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-5 sm:p-6 space-y-5">
              <div>
                <h3 className="font-display text-xl font-bold text-[#183D2B]">
                  {isHi ? '1B. अपनी फसल चुनें (टैप करके जोड़ें)' : '1B. Select Your Crops (Tap to Add)'}
                </h3>
                <p className="mt-1 text-sm sm:text-base text-[#183D2B]/80">
                  {isHi
                    ? `फसल कार्ड पर टैप करें, फिर + / − से क्षेत्रफल (1 बीघा = ${bighaFactor} एकड़) व अवस्था चुनें।`
                    : `Tap a crop card below, then adjust area (1 Bigha = ${bighaFactor} acres) and growth stage.`}
                </p>
              </div>

              {/* Visual Selectable Crop Tap Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                {CROP_OPTIONS.map((opt) => {
                  const activeCount = draft.crops.filter((c) => c.cropKey === opt.key).length;
                  const active = activeCount > 0;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => addOrToggleCropCard(opt.key)}
                      className={`min-h-[54px] flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-base font-bold transition-colors ${
                        active
                          ? 'border-[#183D2B] bg-[#183D2B] text-[#F5F0E6]'
                          : 'border-[#183D2B]/20 bg-[#F5F0E6] text-[#183D2B] hover:border-[#E8A72E]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Sprout
                          className={`w-5 h-5 shrink-0 ${active ? 'text-[#E8A72E]' : 'text-[#183D2B]/70'}`}
                          aria-hidden="true"
                        />
                        <span>{isHi ? opt.hi : opt.en}</span>
                      </span>
                      {active ? (
                        <CheckCircle2 className="w-5 h-5 text-[#E8A72E] shrink-0" aria-hidden="true" />
                      ) : (
                        <Plus className="w-4 h-4 text-[#183D2B]/60 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {draft.crops.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#183D2B]/25 bg-[#F5F0E6] p-6 text-base text-[#183D2B]/80 text-center">
                  {isHi
                    ? 'अभी कोई फसल नहीं चुनी गई है। ऊपर अपनी फसल के बटन पर टैप करें।'
                    : 'No crops selected yet. Tap any crop button above to add it.'}
                </p>
              ) : (
                <div className="space-y-4">
                  {draft.crops.map((crop, index) => {
                    const currentUnit: AreaUnit = crop.areaUnit ?? 'bigha';
                    const displayVal =
                      crop.areaInputValue ??
                      (currentUnit === 'hectare'
                        ? Math.round((crop.areaAcres / 2.47105) * 100) / 100
                        : currentUnit === 'bigha'
                        ? Math.round((crop.areaAcres / bighaFactor) * 100) / 100
                        : crop.areaAcres);

                    const adjustArea = (nextVal: number) => {
                      const clean = Math.max(0.25, Math.round(nextVal * 100) / 100);
                      updateCrop(crop.id, {
                        areaInputValue: clean,
                        areaAcres: convertAreaToAcres(clean, currentUnit, bighaFactor),
                      });
                    };

                    return (
                      <div
                        key={crop.id}
                        className="rounded-xl border border-[#183D2B]/18 bg-[#F5F0E6] p-4 sm:p-5 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#183D2B]/12 pb-3">
                          <span className="inline-flex items-center gap-2 text-lg font-bold text-[#183D2B]">
                            <Sprout className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
                            <span>
                              #{index + 1}{' '}
                              {translateCropName(crop.cropKey, crop.customCropName || crop.cropLabel, language)}
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => removeCrop(crop.id)}
                            aria-label={`Remove crop ${crop.cropLabel}`}
                            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-[#183D2B]/20 bg-[#FAF7F0] px-3.5 py-2 text-sm font-bold text-[#183D2B] hover:border-[#E8A72E]"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                            <span>{isHi ? 'हटाएं' : 'Remove'}</span>
                          </button>
                        </div>

                        {crop.cropKey === 'other' && (
                          <div>
                            <label className="block text-base font-bold text-[#183D2B]">
                              {isHi ? 'अपनी फसल का नाम लिखें' : 'Specify Custom Crop Name'}
                            </label>
                            <input
                              type="text"
                              placeholder={isHi ? 'जैसे: लहसुन, मेथी, पत्तागोभी' : 'e.g. Garlic, Fenugreek'}
                              value={crop.customCropName || ''}
                              onChange={(e) =>
                                updateCrop(crop.id, {
                                  customCropName: e.target.value,
                                  cropLabel: e.target.value || 'Other Crop',
                                })
                              }
                              className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#E8A72E] bg-[#FAF7F0] px-3.5 py-2 text-base text-[#183D2B]"
                            />
                          </div>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                          {/* Area Steppers & Presets */}
                          <div className="lg:col-span-5 space-y-2">
                            <span className="block text-base font-bold text-[#183D2B]">
                              {isHi ? 'खेत का क्षेत्रफल' : 'Area & Unit'}
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                aria-label="Decrease area"
                                onClick={() => adjustArea(displayVal - 0.5)}
                                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#183D2B]/25 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E]"
                              >
                                <Minus className="w-5 h-5" aria-hidden="true" />
                              </button>
                              <input
                                aria-label={isHi ? 'क्षेत्रफल संख्या' : 'Area value'}
                                type="number"
                                min="0.25"
                                step="0.25"
                                value={displayVal}
                                onChange={(e) => adjustArea(Number(e.target.value) || 0.25)}
                                className="w-24 min-h-[44px] text-center rounded-lg border border-[#183D2B]/25 bg-[#FAF7F0] px-2 py-2 text-lg font-mono font-bold tabular-nums text-[#183D2B]"
                              />
                              <button
                                type="button"
                                aria-label="Increase area"
                                onClick={() => adjustArea(displayVal + 0.5)}
                                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#183D2B]/25 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E]"
                              >
                                <Plus className="w-5 h-5" aria-hidden="true" />
                              </button>
                              <select
                                aria-label="Area unit"
                                value={currentUnit}
                                onChange={(e) => {
                                  const nextUnit = e.target.value as AreaUnit;
                                  updateCrop(crop.id, {
                                    areaUnit: nextUnit,
                                    areaInputValue: displayVal,
                                    areaAcres: convertAreaToAcres(displayVal, nextUnit, bighaFactor),
                                  });
                                }}
                                className="min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#FAF7F0] px-3 py-2 text-base font-bold text-[#183D2B]"
                              >
                                <option value="bigha">{isHi ? 'बीघा' : 'Bigha'}</option>
                                <option value="acre">{isHi ? 'एकड़' : 'Acre'}</option>
                                <option value="hectare">{isHi ? 'हेक्टेयर' : 'Hectare'}</option>
                              </select>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              {[0.5, 1, 2, 5].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => adjustArea(preset)}
                                  className="min-h-[44px] px-3 py-1.5 rounded-lg border border-[#183D2B]/20 bg-[#FAF7F0] text-sm font-mono font-bold text-[#183D2B] hover:border-[#E8A72E]"
                                >
                                  {preset}{' '}
                                  {currentUnit === 'bigha'
                                    ? isHi
                                      ? 'बीघा'
                                      : 'Bi'
                                    : currentUnit === 'hectare'
                                    ? isHi
                                      ? 'हे.'
                                      : 'Ha'
                                    : isHi
                                    ? 'एकड़'
                                    : 'Ac'}
                                </button>
                              ))}
                              <span className="text-sm font-mono text-[#183D2B]/75">
                                (= {crop.areaAcres} {isHi ? 'एकड़' : 'acres'})
                              </span>
                            </div>
                          </div>

                          {/* Irrigation + Optional Sowing Date */}
                          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <span className="block text-base font-bold text-[#183D2B]">
                                {isHi ? 'सिंचाई सुविधा उपलब्ध है?' : 'Irrigation Available?'}
                              </span>
                              <div className="mt-1.5 flex flex-wrap gap-2">
                                {(
                                  [
                                    { key: 'yes', hi: 'हाँ', en: 'Yes' },
                                    { key: 'no', hi: 'नहीं', en: 'No' },
                                    { key: 'not_sure', hi: 'निश्चित नहीं', en: 'Not Sure' },
                                  ] as Array<{ key: IrrigationAvailability; hi: string; en: string }>
                                ).map((ir) => {
                                  const active = (crop.irrigationAvailable || 'yes') === ir.key;
                                  return (
                                    <button
                                      key={ir.key}
                                      type="button"
                                      onClick={() => updateCrop(crop.id, { irrigationAvailable: ir.key })}
                                      className={`min-h-[44px] px-3.5 py-2 rounded-lg border text-sm sm:text-base font-bold transition-colors ${
                                        active
                                          ? 'border-[#183D2B] bg-[#183D2B] text-[#F5F0E6]'
                                          : 'border-[#183D2B]/20 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E]'
                                      }`}
                                    >
                                      {isHi ? ir.hi : ir.en}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div>
                              <label
                                htmlFor={`ff-crop-sow-${crop.id}`}
                                className="block text-base font-bold text-[#183D2B]"
                              >
                                {isHi ? 'बुवाई तिथि (वैकल्पिक)' : 'Sowing Date (Optional)'}
                              </label>
                              <input
                                id={`ff-crop-sow-${crop.id}`}
                                type="date"
                                value={crop.sowingDate || ''}
                                onChange={(e) => updateCrop(crop.id, { sowingDate: e.target.value })}
                                className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#FAF7F0] px-3 py-2 text-base text-[#183D2B]"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Growth Stage Tap Cards */}
                        <div className="space-y-2">
                          <span className="block text-base font-bold text-[#183D2B]">
                            {isHi ? 'फसल की वर्तमान अवस्था चुनें' : 'Select Crop Growth Stage'}
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {GROWTH_STAGE_OPTIONS.map((st) => {
                              const active = crop.growthStage === st.key;
                              return (
                                <button
                                  key={st.key}
                                  type="button"
                                  onClick={() =>
                                    updateCrop(crop.id, { growthStage: st.key as CropGrowthStage })
                                  }
                                  className={`min-h-[44px] px-3.5 py-2 rounded-lg border text-sm sm:text-base font-semibold transition-colors ${
                                    active
                                      ? 'border-[#183D2B] bg-[#183D2B] text-[#E8A72E] font-bold'
                                      : 'border-[#183D2B]/20 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E]'
                                  }`}
                                >
                                  {isHi ? st.hi : st.en}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* 1C. LIVESTOCK + POULTRY — VISUAL TAP CARDS & STEPPERS */}
            <section className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-5 sm:p-6 space-y-5">
              <div>
                <h3 className="font-display text-xl font-bold text-[#183D2B]">
                  {isHi ? '1C. पशुधन व मुर्गी पालन (टैप करके चुनें)' : '1C. Livestock & Poultry (Tap to Select)'}
                </h3>
                <p className="mt-1 text-sm sm:text-base text-[#183D2B]/80">
                  {isHi
                    ? 'पशु कार्ड पर टैप करके जोड़ें या गिनती बढ़ाएं। छोटे बछड़े और दुधारू पशुओं को सर्वोच्च सुरक्षा मिलती है।'
                    : 'Tap animal cards to add or increment count. Young calves and dairy livestock receive top winter priority.'}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                {LIVESTOCK_OPTIONS.map((opt) => {
                  const found = draft.livestock.find((l) => l.animalKey === opt.key);
                  const active = Boolean(found);
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => addLivestockCard(opt.key)}
                      className={`min-h-[54px] flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-base font-bold transition-colors ${
                        active
                          ? 'border-[#183D2B] bg-[#183D2B] text-[#F5F0E6]'
                          : 'border-[#183D2B]/20 bg-[#F5F0E6] text-[#183D2B] hover:border-[#E8A72E]'
                      }`}
                    >
                      <span>{isHi ? opt.hi : opt.en}</span>
                      {found ? (
                        <span className="rounded-md bg-[#E8A72E] px-2 py-0.5 text-sm font-mono font-bold text-[#183D2B]">
                          {found.count}
                        </span>
                      ) : (
                        <Plus className="w-4 h-4 text-[#183D2B]/60 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {draft.livestock.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#183D2B]/25 bg-[#F5F0E6] p-6 text-base text-[#183D2B]/80 text-center">
                  {isHi
                    ? 'यदि आपके पास पशु नहीं हैं तो सीधे आगे बढ़ें, या ऊपर पशु कार्ड पर टैप करें।'
                    : 'No livestock selected yet. Continue if crop-only, or tap an animal card above.'}
                </p>
              ) : (
                <div className="space-y-4">
                  {draft.livestock.map((animal, index) => {
                    const ageVal: LivestockAgeGroup =
                      animal.ageGroup ?? (animal.animalKey === 'calf' ? 'young' : 'adult');
                    const condVal: LivestockSpecialCondition = animal.specialCondition ?? 'none';
                    const isPoultry = animal.animalKey === 'poultry';

                    return (
                      <div
                        key={animal.id}
                        className="rounded-xl border border-[#183D2B]/18 bg-[#F5F0E6] p-4 sm:p-5 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#183D2B]/12 pb-3">
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className="text-lg font-bold text-[#183D2B]">
                              #{index + 1}{' '}
                              {translateAnimalName(
                                animal.animalKey,
                                animal.customAnimalName || animal.animalLabel,
                                animal.count,
                                language
                              )}
                            </span>
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                aria-label="Decrease count"
                                onClick={() => {
                                  if (animal.count <= 1) {
                                    removeLivestock(animal.id);
                                  } else {
                                    updateLivestock(animal.id, { count: animal.count - 1 });
                                  }
                                }}
                                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#183D2B]/25 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E]"
                              >
                                <Minus className="w-5 h-5" aria-hidden="true" />
                              </button>
                              <span className="min-w-[44px] text-center font-mono text-xl font-bold text-[#183D2B] tabular-nums">
                                {animal.count}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase count"
                                onClick={() => updateLivestock(animal.id, { count: animal.count + 1 })}
                                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#183D2B]/25 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E]"
                              >
                                <Plus className="w-5 h-5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeLivestock(animal.id)}
                            aria-label={`Remove livestock ${animal.animalLabel}`}
                            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-[#183D2B]/20 bg-[#FAF7F0] px-3.5 py-2 text-sm font-bold text-[#183D2B] hover:border-[#E8A72E]"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                            <span>{isHi ? 'हटाएं' : 'Remove'}</span>
                          </button>
                        </div>

                        {animal.animalKey === 'other' && (
                          <div>
                            <label className="block text-base font-bold text-[#183D2B]">
                              {isHi ? 'पशु का नाम लिखें' : 'Specify Animal'}
                            </label>
                            <input
                              type="text"
                              placeholder={isHi ? 'जैसे: बैल, घोड़ा' : 'e.g. Ox'}
                              value={animal.customAnimalName || ''}
                              onChange={(e) =>
                                updateLivestock(animal.id, {
                                  customAnimalName: e.target.value,
                                  animalLabel: e.target.value || 'Other',
                                })
                              }
                              className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#E8A72E] bg-[#FAF7F0] px-3.5 py-2 text-base"
                            />
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <span className="block text-base font-bold text-[#183D2B]">
                              {isHi ? 'आयु वर्ग' : 'Age Group'}
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {AGE_GROUP_OPTIONS.map((a) => {
                                const active = ageVal === a.key;
                                const label =
                                  isPoultry && a.key === 'young'
                                    ? isHi
                                      ? 'चूज़े'
                                      : 'Young Chicks'
                                    : isHi
                                    ? a.hi
                                    : a.en;
                                return (
                                  <button
                                    key={a.key}
                                    type="button"
                                    onClick={() =>
                                      updateLivestock(animal.id, {
                                        ageGroup: a.key as LivestockAgeGroup,
                                      })
                                    }
                                    className={`min-h-[44px] px-3.5 py-2 rounded-lg border text-sm sm:text-base font-bold transition-colors ${
                                      active
                                        ? 'border-[#183D2B] bg-[#183D2B] text-[#E8A72E]'
                                        : 'border-[#183D2B]/20 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E]'
                                    }`}
                                  >
                                    {label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {!isPoultry && ageVal !== 'young' && (
                            <div className="space-y-2">
                              <span className="block text-base font-bold text-[#183D2B]">
                                {isHi ? 'विशेष स्थिति' : 'Special Condition'}
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {SPECIAL_CONDITION_OPTIONS.map((sc) => {
                                  const active = condVal === sc.key;
                                  return (
                                    <button
                                      key={sc.key}
                                      type="button"
                                      onClick={() =>
                                        updateLivestock(animal.id, {
                                          specialCondition: sc.key as LivestockSpecialCondition,
                                        })
                                      }
                                      className={`min-h-[44px] px-3.5 py-2 rounded-lg border text-sm sm:text-base font-bold transition-colors ${
                                        active
                                          ? 'border-[#183D2B] bg-[#183D2B] text-[#E8A72E]'
                                          : 'border-[#183D2B]/20 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E]'
                                      }`}
                                    >
                                      {isHi ? sc.hi : sc.en}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActiveTab('resources')}
                className="min-h-[48px] inline-flex items-center gap-2 rounded-lg bg-[#183D2B] px-6 py-3 text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C]"
              >
                <span>
                  {isHi ? 'आगे: संसाधन व आश्रय स्थिति' : 'Next: Resources, Shelter & Settings'}
                </span>
                <ArrowRight className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'resources' && (
          <div className="space-y-6">
            {draft.livestock.length > 0 && (
              <section className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-5 sm:p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <Home className="w-6 h-6 text-[#183D2B] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#183D2B]">
                      {isHi ? '2A. पशु आश्रय की स्थिति' : '2A. Animal Shelter & Floor Condition'}
                    </h3>
                    <p className="mt-1 text-sm sm:text-base text-[#183D2B]/80">
                      {isHi
                        ? 'गीला फर्श या खुली हवा होने पर अतिरिक्त सूखा पुआल व पर्दे अपने आप जुड़ जाते हैं।'
                        : 'Damp floors or drafty sides adjust bedding and windbreak needs automatically.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="ff-shelter-type" className="block text-base font-bold text-[#183D2B]">
                      {isHi ? 'आश्रय का प्रकार' : 'Shelter Type'}
                    </label>
                    <select
                      id="ff-shelter-type"
                      value={inventoryMeta.shelterType}
                      onChange={(e) => updateShelter({ shelterType: e.target.value as ShelterType })}
                      className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                    >
                      {SHELTER_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {isHi ? opt.hi : opt.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ff-shelter-cond" className="block text-base font-bold text-[#183D2B]">
                      {isHi ? 'वर्तमान स्थिति' : 'Current Shelter Condition'}
                    </label>
                    <select
                      id="ff-shelter-cond"
                      value={inventoryMeta.shelterCondition}
                      onChange={(e) =>
                        updateShelter({ shelterCondition: e.target.value as ShelterCondition })
                      }
                      className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                    >
                      {SHELTER_CONDITION_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {isHi ? opt.hi : opt.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>
            )}

            {/* Existing Protection */}
            <section className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-6 h-6 text-[#E8A72E] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-xl font-bold text-[#183D2B]">
                    {isHi ? 'मौजूदा सुरक्षा व्यवस्था (वैकल्पिक)' : 'Existing Protection Setup (Optional)'}
                  </h3>
                  <p className="mt-1 text-sm sm:text-base text-[#183D2B]/80">
                    {isHi
                      ? 'जो व्यवस्था पहले से तैयार है उस पर टिक करें।'
                      : 'Check existing protections so recommendations avoid redundant effort.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-base">
                {[
                  {
                    key: 'cropCoverAvailable' as const,
                    detailKey: 'cropCoverDetails' as const,
                    hi: 'फसल/नर्सरी ढकने के लिए बांस फ्रेम या पन्नी लगी है',
                    en: 'Nursery low-tunnel / crop cover already pitched',
                    placeholderHi: 'उदा. आधी क्यारियों पर बांस लगा है',
                    placeholderEn: 'e.g. half beds covered',
                  },
                  {
                    key: 'windProtectionAvailable' as const,
                    detailKey: 'windProtectionDetails' as const,
                    hi: 'मेड़ पर हवा-रोधी बाड़ / टट्टर लगी है',
                    en: 'Field border windbreak barrier present',
                    placeholderHi: 'उदा. उत्तर मेड़ पर सूखे डंठल बाड़',
                    placeholderEn: 'e.g. north border stalk barrier',
                  },
                  {
                    key: 'livestockShelterAvailable' as const,
                    detailKey: 'livestockShelterDetails' as const,
                    hi: 'पशुशाला में हवा रोकने वाला पर्दा तैयार है',
                    en: 'Shed windbreak curtains ready',
                    placeholderHi: 'उदा. जूट के पर्दे सिले हुए हैं',
                    placeholderEn: 'e.g. gunny curtains stitched',
                  },
                  {
                    key: 'drainageAvailable' as const,
                    detailKey: 'drainageDetails' as const,
                    hi: 'खेत व बाड़े की नाली साफ़ और ढलान सही है',
                    en: 'Field & shed floor drainage clear',
                    placeholderHi: 'उदा. नालियाँ साफ़ की जा चुकी हैं',
                    placeholderEn: 'e.g. water drains cleanly',
                  },
                ].map((item) => {
                  const checked = protectionMeta[item.key];
                  return (
                    <div
                      key={item.key}
                      className="rounded-xl border border-[#183D2B]/14 bg-[#F5F0E6] p-4 space-y-2.5"
                    >
                      <label className="flex items-start gap-3 cursor-pointer font-semibold text-[#183D2B]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => updateProtection({ [item.key]: e.target.checked })}
                          className="mt-1 h-5 w-5 accent-[#183D2B] shrink-0"
                        />
                        <span>{isHi ? item.hi : item.en}</span>
                      </label>
                      {checked && (
                        <input
                          type="text"
                          value={protectionMeta[item.detailKey] || ''}
                          onChange={(e) =>
                            updateProtection({ [item.detailKey]: e.target.value })
                          }
                          placeholder={isHi ? item.placeholderHi : item.placeholderEn}
                          className="w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#FAF7F0] px-3.5 py-2 text-base text-[#183D2B]"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 2B. VISUAL RESOURCE AVAILABILITY & STEPPERS */}
            <section className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-5 sm:p-6 space-y-5">
              <div>
                <h3 className="font-display text-xl font-bold text-[#183D2B]">
                  {isHi ? '2B. मेरे पास उपलब्ध सामग्री (उपलब्ध / नहीं / निश्चित नहीं)' : '2B. Available Resources'}
                </h3>
                <p className="mt-1 text-sm sm:text-base text-[#183D2B]/80">
                  {isHi
                    ? 'हर सामग्री की स्थिति चुनें और उपलब्ध होने पर + / − से मात्रा सेट करें।'
                    : 'Choose status for each item and adjust quantities easily with + / − controls.'}
                </p>
              </div>

              <div className="space-y-4">
                {INVENTORY_ROWS.map((row) => {
                  const field = inventoryMeta[row.key];
                  const activeUnit: WeightUnit = field.unit ?? 'kg';
                  const currentNum = field.rawValue ?? 0;

                  return (
                    <div
                      key={row.key}
                      className="rounded-xl border border-[#183D2B]/14 bg-[#F5F0E6] p-4 sm:p-5 space-y-4"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="lg:max-w-md">
                          <p className="text-lg font-bold text-[#183D2B]">
                            {isHi ? row.labelHi : row.labelEn}
                          </p>
                          <p className="mt-0.5 text-sm sm:text-base text-[#183D2B]/80">
                            {isHi ? row.descHi : row.descEn}
                          </p>
                          <p className="mt-1 text-sm text-[#183D2B]/70 inline-flex items-center gap-1.5">
                            <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{isHi ? row.exampleHi : row.exampleEn}</span>
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {(
                            [
                              { key: 'available', en: 'Available', hi: 'उपलब्ध है' },
                              { key: 'not_available', en: 'Not available', hi: 'उपलब्ध नहीं' },
                              { key: 'not_sure', en: 'Not sure', hi: 'निश्चित नहीं' },
                            ] as Array<{ key: ResourceAvailabilityState; en: string; hi: string }>
                          ).map((st) => {
                            const selected = field.status === st.key;
                            return (
                              <button
                                key={st.key}
                                type="button"
                                onClick={() =>
                                  updateMetaField(row.key, {
                                    status: st.key,
                                    rawValue: st.key === 'available' ? field.rawValue ?? 0 : null,
                                  })
                                }
                                className={`min-h-[44px] px-4 py-2 rounded-lg text-sm sm:text-base font-bold border transition-colors ${
                                  selected
                                    ? st.key === 'available'
                                      ? 'bg-[#183D2B] text-[#F5F0E6] border-[#183D2B]'
                                      : st.key === 'not_available'
                                      ? 'bg-[#E8A72E]/40 text-[#183D2B] border-[#183D2B]'
                                      : 'bg-[#183D2B]/18 text-[#183D2B] border-[#183D2B]'
                                    : 'bg-[#FAF7F0] text-[#183D2B]/80 border-[#183D2B]/20 hover:border-[#E8A72E]'
                                }`}
                              >
                                {isHi ? st.hi : st.en}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {field.status === 'available' ? (
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#183D2B]/10">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              aria-label={`Decrease ${row.labelEn}`}
                              onClick={() =>
                                updateMetaField(row.key, {
                                  rawValue: Math.max(0, currentNum - row.step),
                                })
                              }
                              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#183D2B]/25 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E]"
                            >
                              <Minus className="w-5 h-5" aria-hidden="true" />
                            </button>
                            <input
                              aria-label={isHi ? row.labelHi : row.labelEn}
                              type="number"
                              min="0"
                              step={row.step}
                              placeholder="0"
                              value={field.rawValue === null ? '' : field.rawValue}
                              onChange={(e) => {
                                const raw = e.target.value;
                                updateMetaField(row.key, {
                                  rawValue: raw === '' ? null : Math.max(0, Number(raw)),
                                });
                              }}
                              className="w-24 min-h-[44px] text-center rounded-lg border border-[#183D2B]/25 bg-[#FAF7F0] px-2.5 py-2 text-lg font-mono font-bold tabular-nums text-[#183D2B]"
                            />
                            <button
                              type="button"
                              aria-label={`Increase ${row.labelEn}`}
                              onClick={() =>
                                updateMetaField(row.key, {
                                  rawValue: Math.round((currentNum + row.step) * 10) / 10,
                                })
                              }
                              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#183D2B]/25 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E]"
                            >
                              <Plus className="w-5 h-5" aria-hidden="true" />
                            </button>

                            {row.hasWeightSwitch ? (
                              <select
                                aria-label="Weight unit"
                                value={activeUnit}
                                onChange={(e) =>
                                  updateMetaField(row.key, { unit: e.target.value as WeightUnit })
                                }
                                className="min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#FAF7F0] px-3 py-2 text-base font-bold text-[#183D2B]"
                              >
                                <option value="kg">{isHi ? 'किग्रा' : 'kg'}</option>
                                <option value="quintal">{isHi ? 'क्विंटल' : 'quintal'}</option>
                                <option value="bori">{isHi ? 'बोरी (~25kg)' : 'bori (~25kg)'}</option>
                              </select>
                            ) : (
                              <span className="text-base font-semibold text-[#183D2B]/80 whitespace-nowrap px-1">
                                {isHi ? row.unitHi : row.unitEn}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {row.presets.map((pVal) => (
                              <button
                                key={pVal}
                                type="button"
                                onClick={() => updateMetaField(row.key, { rawValue: pVal })}
                                className="min-h-[44px] px-3 py-1.5 rounded-lg border border-[#183D2B]/20 bg-[#FAF7F0] text-sm font-mono font-bold text-[#183D2B] hover:border-[#E8A72E]"
                              >
                                {row.key === 'budget' ? `₹${pVal}` : pVal}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : field.status === 'not_available' ? (
                        <p className="text-sm sm:text-base font-medium text-[#183D2B]/80 pt-1">
                          {isHi ? 'उपलब्ध नहीं — 0 माना जाएगा।' : 'Not available — counted as 0.'}
                        </p>
                      ) : (
                        <p className="text-sm sm:text-base font-medium text-[#183D2B]/80 pt-1">
                          {isHi
                            ? 'निश्चित नहीं — इसे अपने आप 0 नहीं माना जाएगा; योजना में जांच की सलाह दिखेगी।'
                            : 'Not sure — never converted to 0; flagged as unverified in your plan.'}
                        </p>
                      )}

                      {field.status === 'available' && (field.rawValue ?? 0) > 0 && (
                        <div className="pt-2 border-t border-[#183D2B]/10 flex flex-wrap items-center gap-3 text-sm sm:text-base">
                          <label className="min-h-[44px] inline-flex items-center gap-2.5 cursor-pointer text-[#183D2B]/85 font-medium">
                            <input
                              type="checkbox"
                              checked={Boolean(field.committedToOtherUse)}
                              onChange={(e) =>
                                updateMetaField(row.key, {
                                  committedToOtherUse: e.target.checked,
                                  committedQuantity: e.target.checked ? field.committedQuantity ?? 0 : null,
                                })
                              }
                              className="h-5 w-5 accent-[#183D2B]"
                            />
                            <span>
                              {isHi
                                ? 'इसमें से कुछ मात्रा पहले से कहीं और तय है'
                                : 'Portion already committed elsewhere'}
                            </span>
                          </label>
                          {field.committedToOtherUse && (
                            <div className="inline-flex items-center gap-2">
                              <span className="text-[#183D2B]/75">
                                {isHi ? 'घटाएं:' : 'Deduct:'}
                              </span>
                              <input
                                type="number"
                                min="0"
                                max={field.rawValue ?? 0}
                                value={field.committedQuantity ?? 0}
                                onChange={(e) =>
                                  updateMetaField(row.key, {
                                    committedQuantity: Math.max(
                                      0,
                                      Math.min(field.rawValue ?? 0, Number(e.target.value) || 0)
                                    ),
                                  })
                                }
                                className="w-24 min-h-[44px] rounded-md border border-[#183D2B]/25 bg-[#FAF7F0] px-2.5 py-1.5 font-mono tabular-nums text-base"
                              />
                              <span className="text-[#183D2B]/80">
                                {row.hasWeightSwitch ? activeUnit : isHi ? row.unitHi : row.unitEn}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Winter Condition Selection */}
            <section className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-5 sm:p-6 space-y-4">
              <h3 className="font-display text-xl font-bold text-[#183D2B]">
                {isHi ? '2C. आज/आगामी रात का मौसम' : '2C. Expected Winter Weather Condition'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {WINTER_CONDITION_OPTIONS.map((opt) => {
                  const active = draft.winterCondition === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({ ...p, winterCondition: opt.key as WinterCondition }))
                      }
                      className={`min-h-[84px] text-left rounded-xl border p-4 transition-colors ${
                        active
                          ? 'border-[#183D2B] bg-[#183D2B] text-[#F5F0E6]'
                          : 'border-[#183D2B]/20 bg-[#F5F0E6] text-[#183D2B] hover:border-[#E8A72E]'
                      }`}
                    >
                      <div className="font-display text-base font-bold">{isHi ? opt.hi : opt.en}</div>
                      <div className={`mt-1 text-sm ${active ? 'text-[#E8A72E]' : 'text-[#183D2B]/75'}`}>
                        {isHi ? opt.descHi : opt.descEn}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Regional Units & Accessibility Settings */}
            <section className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
                <h3 className="font-display text-xl font-bold text-[#183D2B]">
                  {isHi ? 'सेटिंग्स: बीघा मानक, सुरक्षा रिज़र्व व बड़ा टेक्स्ट' : 'Settings: Bigha Rate, Safety Reserve & Font'}
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-base">
                <div>
                  <label htmlFor="ff-bigha-preset" className="block font-bold text-[#183D2B]">
                    {isHi ? 'क्षेत्रीय बीघा मानक' : 'Regional Bigha Standard'}
                  </label>
                  <select
                    id="ff-bigha-preset"
                    value={bighaFactor}
                    onChange={(e) => handleChangeBighaFactor(Number(e.target.value))}
                    className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-3 py-2 text-base text-[#183D2B]"
                  >
                    {BIGHA_CONVERSION_PRESETS.map((p) => (
                      <option key={p.key} value={p.acresPerBigha}>
                        {isHi ? p.hi : p.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="ff-safety-res" className="block font-bold text-[#183D2B]">
                    {isHi ? 'सुरक्षा रिज़र्व (%)' : 'Safety Reserve %'}
                  </label>
                  <select
                    id="ff-safety-res"
                    value={safetyReservePct}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, safetyReservePct: Number(e.target.value) }))
                    }
                    className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-3 py-2 text-base text-[#183D2B]"
                  >
                    <option value={10}>10% ({isHi ? 'न्यूनतम' : 'Minimum'})</option>
                    <option value={15}>15% ({isHi ? 'मानक अनुशंसित' : 'Recommended'})</option>
                    <option value={20}>20% ({isHi ? 'अतिरिक्त सुरक्षा' : 'Extra buffer'})</option>
                    <option value={25}>25% ({isHi ? 'उच्च रिज़र्व' : 'High reserve'})</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => setLargeText(!largeText)}
                    className={`w-full min-h-[44px] rounded-lg border px-4 py-2 text-base font-bold transition-colors ${
                      largeText
                        ? 'border-[#183D2B] bg-[#183D2B] text-[#E8A72E]'
                        : 'border-[#183D2B]/25 bg-[#F5F0E6] text-[#183D2B]'
                    }`}
                  >
                    {isHi
                      ? largeText
                        ? 'बड़ा टेक्स्ट चालू है (A+)'
                        : 'बड़ा टेक्स्ट चालू करें (A+)'
                      : largeText
                      ? 'Large Text Enabled (A+)'
                      : 'Enable Large Text (A+)'}
                  </button>
                </div>
              </div>
            </section>

            {!compactMode && (
              <section className="rounded-2xl border border-[#183D2B] bg-[#183D2B] text-[#F5F0E6] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F5F0E6]/15 pb-2.5">
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#E8A72E]">
                    {isHi ? 'शुद्ध उपयोग योग्य संसाधन सारांश' : 'Net Usable Inventory Summary'}
                  </h3>
                  {notSureCount > 0 && (
                    <span className="text-sm text-[#F5F0E6]/85">
                      {isHi ? `${notSureCount} अपुष्ट` : `${notSureCount} not sure`}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-sm font-mono tabular-nums">
                  <div className="rounded-lg bg-[#F5F0E6]/10 p-3">
                    <p className="font-sans text-[#F5F0E6]/80">{isHi ? 'पुआल' : 'Straw'}</p>
                    <p className="mt-0.5 text-lg font-bold text-[#E8A72E]">{computedResources.dryStrawKg} kg</p>
                  </div>
                  <div className="rounded-lg bg-[#F5F0E6]/10 p-3">
                    <p className="font-sans text-[#F5F0E6]/80">{isHi ? 'कवर' : 'Covers'}</p>
                    <p className="mt-0.5 text-lg font-bold text-[#E8A72E]">{computedResources.coveringSheets}</p>
                  </div>
                  <div className="rounded-lg bg-[#F5F0E6]/10 p-3">
                    <p className="font-sans text-[#F5F0E6]/80">{isHi ? 'चारा' : 'Fodder'}</p>
                    <p className="mt-0.5 text-lg font-bold text-[#E8A72E]">{computedResources.fodderKg} kg</p>
                  </div>
                  <div className="rounded-lg bg-[#F5F0E6]/10 p-3">
                    <p className="font-sans text-[#F5F0E6]/80">{isHi ? 'मल्च' : 'Mulch'}</p>
                    <p className="mt-0.5 text-lg font-bold text-[#E8A72E]">{computedResources.mulchKg} kg</p>
                  </div>
                  <div className="rounded-lg bg-[#F5F0E6]/10 p-3">
                    <p className="font-sans text-[#F5F0E6]/80">{isHi ? 'श्रम' : 'Labour'}</p>
                    <p className="mt-0.5 text-lg font-bold text-[#E8A72E]">{computedResources.labourUnits} d</p>
                  </div>
                  <div className="rounded-lg bg-[#F5F0E6]/10 p-3">
                    <p className="font-sans text-[#F5F0E6]/80">{isHi ? 'नकद' : 'Cash'}</p>
                    <p className="mt-0.5 text-lg font-bold text-[#E8A72E]">₹{computedResources.budgetInr}</p>
                  </div>
                </div>
              </section>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setActiveTab('farm')}
                className="min-h-[48px] rounded-lg border border-[#183D2B]/25 bg-[#FAF7F0] px-5 py-2.5 text-base font-semibold text-[#183D2B] hover:border-[#E8A72E]"
              >
                {isHi ? '← पिछला: खेत विवरण' : '← Back: Farm Details'}
              </button>

              <button
                type="submit"
                disabled={saving}
                className="min-h-[48px] inline-flex items-center gap-2 rounded-lg bg-[#183D2B] px-6 py-3 text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C] disabled:opacity-60"
              >
                <Save className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
                <span>
                  {saving
                    ? isHi
                      ? 'सहेजा जा रहा है...'
                      : 'Saving...'
                    : isHi
                    ? submitLabelHi || 'विवरण सहेजें व आगे बढ़ें'
                    : submitLabelEn || 'Save Farm Details & Continue'}
                </span>
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
