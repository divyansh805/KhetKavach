import { createEmptyInventoryMeta, inventoryMetaToFarmResources } from '../engine/ruleLibrary';
import type { FarmProfile, FarmResourcesInventoryMeta, LanguageRegistryItem } from '../types/khetkavach';

const DEMO_INVENTORY_META: FarmResourcesInventoryMeta = {
  dryStraw: { status: 'available', rawValue: 160, unit: 'kg' },
  tarpaulinSheets: { status: 'available', rawValue: 3 },
  gunnyBags: { status: 'available', rawValue: 4 },
  dryFodder: { status: 'available', rawValue: 320, unit: 'kg' },
  greenFodder: { status: 'available', rawValue: 90, unit: 'kg' },
  cropCoverMaterial: { status: 'not_available', rawValue: 0 },
  mulch: { status: 'available', rawValue: 60, unit: 'kg' },
  labour: { status: 'available', rawValue: 2 },
  budget: { status: 'available', rawValue: 800 },
  shelterType: 'semi_covered',
  shelterCondition: 'drafty',
};

/**
 * Clearly labelled illustrative farm profile for the Live Demo ONLY.
 * Never pre-populates the user's actual Open Platform workspace.
 */
export const ILLUSTRATIVE_DEMO_FARM: FarmProfile = {
  id: 'illustrative-demo-farm',
  farmerName: 'Illustrative Smallholder Demo Farm',
  location: {
    state: 'Uttar Pradesh',
    district: 'Barabanki',
    block: 'Fatehpur',
    village: 'Illustrative Demo Village',
  },
  crops: [
    {
      id: 'demo-crop-mustard',
      cropKey: 'mustard',
      cropLabel: 'Mustard',
      areaAcres: 2,
      areaInputValue: 2,
      areaUnit: 'acre',
      growthStage: 'flowering',
      irrigationAvailable: 'yes',
    },
    {
      id: 'demo-crop-nursery',
      cropKey: 'vegetable_nursery',
      cropLabel: 'Vegetable Nursery',
      areaAcres: 0.25,
      areaInputValue: 0.25,
      areaUnit: 'acre',
      growthStage: 'early_growth',
      irrigationAvailable: 'yes',
      concern: 'Exposed north-west bed corner',
    },
  ],
  livestock: [
    {
      id: 'demo-live-buffalo',
      animalKey: 'buffalo',
      animalLabel: 'Buffalo',
      count: 2,
      ageGroup: 'adult',
      specialCondition: 'lactating',
      vulnerability: 'lactating',
    },
    {
      id: 'demo-live-calf',
      animalKey: 'calf',
      animalLabel: 'Calf',
      count: 1,
      ageGroup: 'young',
      specialCondition: 'none',
      vulnerability: 'young_calf',
    },
  ],
  resources: inventoryMetaToFarmResources(DEMO_INVENTORY_META),
  inventoryMeta: DEMO_INVENTORY_META,
  existingProtection: {
    cropCoverAvailable: true,
    cropCoverDetails: 'Bamboo arches for nursery low-tunnel',
    livestockShelterAvailable: true,
    livestockShelterDetails: 'Semi-covered shed with jute curtains on north side',
    windProtectionAvailable: false,
    drainageAvailable: true,
  },
  problemReport: {
    problems: ['frost_risk'],
    notes: 'Clear calm evenings turning chilly near midnight.',
  },
  bighaAcresConversion: 0.625,
  safetyReservePct: 15,
  winterCondition: 'frost_risk',
  updatedAt: '2026-12-15T06:30:00.000Z',
};

export const EMPTY_FARM_PROFILE: FarmProfile = {
  id: 'farmer-profile-local',
  farmerName: '',
  location: {
    state: '',
    district: '',
    block: '',
    village: '',
  },
  crops: [],
  livestock: [],
  resources: {
    dryStrawKg: 0,
    mulchKg: 0,
    coveringSheets: 0,
    fodderKg: 0,
    labourUnits: 0,
    budgetInr: 0,
  },
  inventoryMeta: createEmptyInventoryMeta(),
  existingProtection: {
    cropCoverAvailable: false,
    livestockShelterAvailable: false,
    windProtectionAvailable: false,
    drainageAvailable: false,
  },
  problemReport: {
    problems: [],
  },
  bighaAcresConversion: 0.625,
  safetyReservePct: 15,
  winterCondition: 'normal_winter',
  updatedAt: '',
};

/**
 * Modular language registry for Bhasha Action Guide.
 */
export const LANGUAGE_REGISTRY: LanguageRegistryItem[] = [
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    speechLang: 'en-IN',
    status: 'active',
  },
  {
    code: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    speechLang: 'hi-IN',
    status: 'active',
  },
  {
    code: 'pa',
    nativeName: 'ਪੰਜਾਬੀ',
    englishName: 'Punjabi (Planned)',
    speechLang: 'pa-IN',
    status: 'planned',
  },
  {
    code: 'mr',
    nativeName: 'मराठी',
    englishName: 'Marathi (Planned)',
    speechLang: 'mr-IN',
    status: 'planned',
  },
  {
    code: 'bn',
    nativeName: 'বাংলা',
    englishName: 'Bengali (Planned)',
    speechLang: 'bn-IN',
    status: 'planned',
  },
];
