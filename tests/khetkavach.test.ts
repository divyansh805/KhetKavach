import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createVillageRepository } from '../server/villageRepository';
import { EMPTY_FARM_PROFILE, ILLUSTRATIVE_DEMO_FARM } from '../src/data/demoFarmProfile';
import { SYNTHETIC_DEMO_WEATHER, localizeDemoLabel } from '../src/data/villageSupportData';
import { evaluateFrostAndColdWaveRisk, evaluateFrostRiskOrNull } from '../src/engine/winterRiskEngine';
import { generateDeterministicWinterPlan } from '../src/engine/winterRulesEngine';
import { getSavedWeatherLocation } from '../src/services/weatherService';
import type { FarmProfile, LiveWeatherReport } from '../src/types/khetkavach';

const tempDirsToClean: string[] = [];

after(async () => {
  for (const dir of tempDirsToClean) {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

async function createTempRepo() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'khetkavach-test-'));
  tempDirsToClean.push(dir);
  const storePath = path.join(dir, 'village-store.json');
  return createVillageRepository(storePath);
}

test('Village repository initializes empty with zero seeded data, serializes concurrent claims, enforces 409, replays idempotency keys, and rolls back on decline', async () => {
  const repo = await createTempRepo();
  const initialSnapshot = await repo.getState();
  assert.deepEqual(initialSnapshot.listings, []);
  assert.deepEqual(initialSnapshot.shortages, []);
  assert.deepEqual(initialSnapshot.matches, []);
  assert.deepEqual(initialSnapshot.transfers, []);

  // Publish a real offer with 5 covering sheets
  const offerResult = await repo.publishOffer({
    donorName: 'Ramdayal',
    village: 'Fatehpur',
    resourceKey: 'coveringSheets',
    resourceLabel: { en: 'Tarpaulin / Jute Sheets', hi: 'तिरपाल / जूट की चादरें' },
    quantity: 5,
    unit: { en: 'sheets', hi: 'चादरें' },
    sharingTerms: { en: 'Return after frost spell', hi: 'पाला खत्म होने पर वापसी' },
    idempotencyKey: 'seed-offer-test-1',
  });
  assert.equal(offerResult.ok, true);
  assert.equal(offerResult.statusCode, 201);
  const createdListing = offerResult.data?.listing;
  assert.ok(createdListing);
  assert.equal(createdListing.quantityAvailable, 5);

  // Fire 5 concurrent requests each claiming 3 sheets out of 5 available
  const results = await Promise.all(
    [1, 2, 3, 4, 5].map((idx) =>
      repo.claimListingAtomic({
        listingId: createdListing.id,
        quantity: 3,
        recipientName: `Farmer ${idx}`,
        recipientVillage: 'Fatehpur',
        idempotencyKey: `concurrent-claim-${idx}`,
      })
    )
  );

  const successes = results.filter((r) => r.ok && r.statusCode === 201);
  const conflicts = results.filter((r) => !r.ok && r.statusCode === 409 && r.code === 'INSUFFICIENT_STOCK');
  assert.equal(successes.length, 1, 'Exactly one 3-unit claim must succeed out of 5 units');
  assert.equal(conflicts.length, 4, 'Remaining four concurrent claims must reject with 409 INSUFFICIENT_STOCK');

  const afterClaimsSnapshot = await repo.getState();
  const updatedListing = afterClaimsSnapshot.listings.find((l) => l.id === createdListing.id);
  assert.ok(updatedListing);
  assert.equal(updatedListing.quantityAvailable, 2, 'Stock must decrement to 2 and never go negative');

  // Idempotency retry on the winning request key must replay without double-decrementing stock
  const winningMatchId = successes[0].data?.match.id;
  assert.ok(winningMatchId);
  const winningKeyIndex = results.findIndex((r) => r.ok) + 1;
  const replay = await repo.claimListingAtomic({
    listingId: createdListing.id,
    quantity: 3,
    recipientName: `Farmer ${winningKeyIndex}`,
    recipientVillage: 'Fatehpur',
    idempotencyKey: `concurrent-claim-${winningKeyIndex}`,
  });

  assert.equal(replay.ok, true);
  assert.equal(replay.replayed, true, 'Duplicate idempotency key must be marked replayed');
  const afterReplayListing = replay.data?.snapshot.listings.find((l) => l.id === createdListing.id);
  assert.equal(afterReplayListing?.quantityAvailable, 2, 'Stock must not decrement again on idempotent replay');

  // Declining the match must atomically roll back the reserved 3 units
  const rollbackResult = await repo.updateMatchStatusAtomic({
    matchId: winningMatchId,
    nextStatus: 'declined',
    idempotencyKey: 'rollback-test-1',
  });
  assert.equal(rollbackResult.ok, true);
  const restoredListing = rollbackResult.data?.snapshot.listings.find((l) => l.id === createdListing.id);
  assert.equal(restoredListing?.quantityAvailable, 5, 'Declining match must restore stock back to 5');
});

test('Deterministic winter rules engine outputs pure Hindi pluralization without Hinglish leakage', () => {
  const plan = generateDeterministicWinterPlan({
    ...ILLUSTRATIVE_DEMO_FARM,
    winterCondition: 'frost_risk',
  });
  const allHiTitles = plan.prioritySequence.map((step) => step.title.hi).join(' | ');
  const allHiLabels = plan.prioritySequence.map((step) => step.targetLabel?.hi ?? '').join(' | ');

  assert.ok(allHiTitles.includes('2 भैंसों की सुरक्षा करें'), `Expected "2 भैंसों की सुरक्षा करें" in: ${allHiTitles}`);
  assert.ok(allHiTitles.includes('1 बछड़े की सुरक्षा करें'), `Expected "1 बछड़े की सुरक्षा करें" in: ${allHiTitles}`);
  assert.ok(allHiTitles.includes('सरसों'), `Expected "सरसों" in: ${allHiTitles}`);
  assert.ok(allHiTitles.includes('सब्ज़ी की नर्सरी'), `Expected "सब्ज़ी की नर्सरी" in: ${allHiTitles}`);

  const combinedHi = `${allHiTitles} ${allHiLabels}`;
  assert.equal(/Bhains|Bachhda|Sarson|Gobhi|Gahun/i.test(combinedHi), false, 'Hindi output must not contain transliterated Hinglish terms');
});

test('Inventory not_sure state is preserved honestly without coercion to zero, and safe surplus never goes negative', () => {
  const clonedFarm: FarmProfile = JSON.parse(JSON.stringify(ILLUSTRATIVE_DEMO_FARM)) as FarmProfile;
  assert.ok(clonedFarm.inventoryMeta);
  clonedFarm.inventoryMeta.dryStraw = { status: 'not_sure', rawValue: null, unit: 'kg' };
  clonedFarm.resources.dryStrawKg = 0;
  clonedFarm.winterCondition = 'frost_risk';

  const plan = generateDeterministicWinterPlan(clonedFarm);
  const strawGap = plan.resourceGaps.find((g) => g.resourceKey === 'dryStrawKg');
  assert.ok(strawGap);
  assert.equal(strawGap.availabilityState, 'not_sure');
  assert.equal(strawGap.rawAvailable, null, 'not_sure must keep rawAvailable as null');
  assert.equal(strawGap.status, 'Not Sure');

  for (const gap of plan.resourceGaps) {
    assert.ok(gap.safeSurplus >= 0, `Safe surplus must never be negative for ${gap.resourceKey}`);
    if (gap.required !== null && gap.usableQuantity !== null && gap.availabilityState !== 'not_sure') {
      const expectedSafeSurplus = Math.max(0, Math.round((gap.usableQuantity - gap.required) * 10) / 10);
      assert.equal(gap.safeSurplus, expectedSafeSurplus);
    }
  }
});

test('Frost risk evaluator classifies cold thresholds accurately and preserves null sunshine/sunrise/sunset honestly', () => {
  const sampleWeather: LiveWeatherReport = {
    location: {
      name: 'Barabanki',
      state: 'Uttar Pradesh',
      district: 'Barabanki',
      lat: 26.92,
      lon: 81.19,
      source: 'preset',
    },
    currentTempC: 11.5,
    apparentTempC: 10.2,
    currentPrecipitationMm: 0,
    windSpeedKmh: 5.5,
    weatherCode: 0,
    currentCloudCoverPct: 5,
    currentHumidityPct: 72,
    todayMinTempC: 3.1,
    todayMaxTempC: 18.4,
    todaySunshineHours: null,
    todayDaylightHours: null,
    todaySunriseISO: null,
    todaySunsetISO: null,
    nightEarlyMorning: {
      minTempC: 3.1,
      avgHumidityPct: 80,
      avgCloudCoverPct: 8,
      maxWindKmh: 6.2,
      totalPrecipMm: 0,
      fogLikely: false,
    },
    hourlyNext24: [
      {
        timeISO: '2026-12-18T14:00:00',
        hourLabel: '14:00',
        temperatureC: 18.2,
        apparentTemperatureC: 17.5,
        precipitationMm: 0,
        weatherCode: 0,
        cloudCoverPct: 5,
        humidityPct: 45,
        sunshineSeconds: null,
      },
      {
        timeISO: '2026-12-19T05:00:00',
        hourLabel: '05:00',
        temperatureC: 3.1,
        apparentTemperatureC: 2.2,
        precipitationMm: 0,
        weatherCode: 0,
        cloudCoverPct: 8,
        humidityPct: 82,
        sunshineSeconds: 0,
      },
    ],
    dailyForecast: [
      {
        dateISO: '2026-12-18',
        dayLabel: 'Fri',
        minTempC: 3.1,
        maxTempC: 18.4,
        precipitationMm: 0,
        maxWindKmh: 9,
        sunriseISO: null,
        sunsetISO: null,
        daylightHours: null,
        sunshineHours: null,
      },
    ],
    fetchedAt: '2026-12-18T10:00:00.000Z',
    expiresAt: '2026-12-18T10:30:00.000Z',
    fromCache: false,
    isStale: false,
  };

  assert.equal(sampleWeather.todaySunshineHours, null, 'Null sunshine must remain null without fabrication');
  assert.equal(sampleWeather.todaySunriseISO, null);
  assert.equal(sampleWeather.todaySunsetISO, null);

  const frostResult = evaluateFrostAndColdWaveRisk(sampleWeather);
  assert.equal(frostResult.category, 'Frost Risk');
  assert.equal(frostResult.derivedWinterCondition, 'frost_risk');
  assert.equal(frostResult.expectedMinTempC, 3.1);

  const severeWeather: LiveWeatherReport = {
    ...sampleWeather,
    hourlyNext24: [
      ...sampleWeather.hourlyNext24.slice(0, 1),
      { ...sampleWeather.hourlyNext24[1], temperatureC: 1.6 },
    ],
  };
  const severeResult = evaluateFrostAndColdWaveRisk(severeWeather);
  assert.equal(severeResult.category, 'Severe Cold Risk');
  assert.equal(severeResult.derivedWinterCondition, 'cold_wave');
});

test('Empty farm profile contains zero synthetic crops, livestock, or location', () => {
  assert.equal(EMPTY_FARM_PROFILE.farmerName, '');
  assert.equal(EMPTY_FARM_PROFILE.location.state, '');
  assert.equal(EMPTY_FARM_PROFILE.location.district, '');
  assert.equal(EMPTY_FARM_PROFILE.location.village, '');
  assert.equal(EMPTY_FARM_PROFILE.crops.length, 0);
  assert.equal(EMPTY_FARM_PROFILE.livestock.length, 0);
  assert.equal(EMPTY_FARM_PROFILE.resources.dryStrawKg, 0);
  assert.equal(EMPTY_FARM_PROFILE.resources.coveringSheets, 0);
});

test('evaluateFrostRiskOrNull returns null when weather is unavailable and SYNTHETIC_DEMO_WEATHER is strictly marked isDemo', () => {
  assert.equal(evaluateFrostRiskOrNull(null), null);
  assert.equal(evaluateFrostRiskOrNull(undefined), null);
  assert.equal(SYNTHETIC_DEMO_WEATHER.isDemo, true);

  const demoRisk = evaluateFrostRiskOrNull(SYNTHETIC_DEMO_WEATHER);
  assert.ok(demoRisk !== null);
  assert.equal(demoRisk.expectedMinTempC, 2.8);
});

test('localizeDemoLabel maps demo farmer and village labels cleanly to Hindi', () => {
  assert.equal(localizeDemoLabel('Ramdayal Verma (Demo)', 'hi'), 'रामदयाल वर्मा (उदाहरण)');
  assert.equal(localizeDemoLabel('Illustrative Demo Village', 'hi'), 'उदाहरण गाँव');
  assert.equal(localizeDemoLabel('Ramdayal Verma (Demo)', 'en'), 'Ramdayal Verma (Demo)');
});

test('ILLUSTRATIVE_DEMO_FARM generates both safe surplus and active shortages for live demo workflows', () => {
  const plan = generateDeterministicWinterPlan({
    ...ILLUSTRATIVE_DEMO_FARM,
    winterCondition: 'frost_risk',
  });
  const surplusItems = plan.resourceGaps.filter((g) => g.safeSurplus > 0);
  const shortageItems = plan.resourceGaps.filter((g) => g.shortage > 0);
  assert.ok(surplusItems.length > 0, 'Demo farm must have at least one resource with safeSurplus > 0');
  assert.ok(shortageItems.length > 0, 'Demo farm must have at least one resource with shortage > 0');
});

test('getSavedWeatherLocation returns null when storage is empty', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;
  const originalLocalStorage = (globalThis as { localStorage?: unknown }).localStorage;
  try {
    const emptyStorage = {
      getItem: () => null,
      setItem: () => undefined,
      removeItem: () => undefined,
    };
    Object.defineProperty(globalThis, 'window', { value: { localStorage: emptyStorage }, configurable: true });
    Object.defineProperty(globalThis, 'localStorage', { value: emptyStorage, configurable: true });
    assert.equal(getSavedWeatherLocation(), null);
  } finally {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      Object.defineProperty(globalThis, 'window', { value: originalWindow, configurable: true });
    }
    if (originalLocalStorage === undefined) {
      delete (globalThis as { localStorage?: unknown }).localStorage;
    } else {
      Object.defineProperty(globalThis, 'localStorage', { value: originalLocalStorage, configurable: true });
    }
  }
});


