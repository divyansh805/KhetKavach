import type {
  FrostRiskAssessment,
  FrostRiskCategory,
  FrostRiskThresholds,
  LiveWeatherReport,
  WinterCondition,
} from '../types/khetkavach';

/**
 * Documented, configurable winter threshold parameters for KhetKavach.
 * Scientific transparency rule: Air-temperature thresholds signal elevated
 * frost/cold likelihood—they do NOT guarantee physical ground frost, which
 * also depends on clear sky radiation, humidity, soil moisture, and wind calm.
 */
export const DEFAULT_FROST_THRESHOLDS: FrostRiskThresholds = {
  severeColdMinTempC: 2.0,
  frostRiskMinTempC: 4.0,
  coldConditionsMinTempC: 8.5,
  suddenDropDeltaC: 4.0,
};

export function evaluateFrostAndColdWaveRisk(
  weather: LiveWeatherReport,
  thresholds: FrostRiskThresholds = DEFAULT_FROST_THRESHOLDS
): FrostRiskAssessment {
  const hourly = weather.hourlyNext24;

  // Identify tonight's overnight points (18:00 through 08:00) or full next-24h fallback
  const overnightPoints = hourly.filter((pt) => {
    const hr = new Date(pt.timeISO).getHours();
    return hr >= 18 || hr <= 8;
  });
  const targetWindow = overnightPoints.length > 0 ? overnightPoints : hourly;

  let coldestPoint = targetWindow[0] ?? {
    timeISO: weather.fetchedAt,
    hourLabel: '05:00',
    temperatureC: weather.todayMinTempC,
    apparentTemperatureC: weather.apparentTempC,
    precipitationMm: 0,
    weatherCode: weather.weatherCode,
    cloudCoverPct: weather.currentCloudCoverPct,
    humidityPct: weather.currentHumidityPct,
    sunshineSeconds: null,
  };

  for (const pt of targetWindow) {
    if (pt.temperatureC < coldestPoint.temperatureC) {
      coldestPoint = pt;
    }
  }

  const maxNext24 = hourly.reduce(
    (max, p) => (p.temperatureC > max ? p.temperatureC : max),
    weather.currentTempC
  );
  const expectedMinTempC = Math.round(coldestPoint.temperatureC * 10) / 10;
  const overnightDropC = Math.round(Math.max(0, maxNext24 - expectedMinTempC) * 10) / 10;

  // Check if forecast minimum drops further tomorrow/day-after
  const day0Min = weather.dailyForecast[0]?.minTempC ?? expectedMinTempC;
  const day1Min = weather.dailyForecast[1]?.minTempC ?? expectedMinTempC;
  const day2Min = weather.dailyForecast[2]?.minTempC ?? day1Min;
  const isFrostRiskIncreasing = day1Min < day0Min - 0.5 || day2Min < day0Min - 1.0;

  const isFoggy = weather.weatherCode === 45 || weather.weatherCode === 48 ||
    targetWindow.some((pt) => pt.weatherCode === 45 || pt.weatherCode === 48);

  let category: FrostRiskCategory = 'Normal';
  let derivedWinterCondition: WinterCondition = 'normal_winter';

  if (
    expectedMinTempC <= thresholds.severeColdMinTempC ||
    (expectedMinTempC <= thresholds.frostRiskMinTempC && weather.windSpeedKmh >= 16)
  ) {
    category = 'Severe Cold Risk';
    derivedWinterCondition = 'cold_wave';
  } else if (expectedMinTempC <= thresholds.frostRiskMinTempC) {
    category = 'Frost Risk';
    derivedWinterCondition = 'frost_risk';
  } else if (
    expectedMinTempC <= thresholds.coldConditionsMinTempC ||
    overnightDropC >= thresholds.suddenDropDeltaC
  ) {
    category = 'Cold Conditions';
    derivedWinterCondition = isFoggy ? 'dense_fog' : 'normal_winter';
  } else if (isFoggy) {
    category = 'Cold Conditions';
    derivedWinterCondition = 'dense_fog';
  }

  const formattedHour = new Date(coldestPoint.timeISO).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const headlineMap: Record<FrostRiskCategory, { en: string; hi: string }> = {
    'Severe Cold Risk': {
      en: `Severe Cold Risk tonight (${expectedMinTempC}°C expected near ${formattedHour})`,
      hi: `आज रात गंभीर शीत जोखिम (${formattedHour} के आसपास ${expectedMinTempC}°C संभावित)`,
    },
    'Frost Risk': {
      en: `Frost Risk window tonight (${expectedMinTempC}°C near ${formattedHour})`,
      hi: `आज रात पाला जोखिम (${formattedHour} के आसपास ${expectedMinTempC}°C संभावित)`,
    },
    'Cold Conditions': {
      en: `Cold Conditions tonight (${expectedMinTempC}°C min · ${overnightDropC}°C drop)`,
      hi: `आज रात ठंड की स्थिति (न्यूनतम ${expectedMinTempC}°C · ${overnightDropC}°C गिरावट)`,
    },
    Normal: {
      en: `Normal Winter night (${expectedMinTempC}°C expected min)`,
      hi: `सामान्य शीतकालीन रात (न्यूनतम ${expectedMinTempC}°C संभावित)`,
    },
  };

  const explanationMap: Record<FrostRiskCategory, { en: string; hi: string }> = {
    'Severe Cold Risk': {
      en: `Forecast drops to ${expectedMinTempC}°C (below the ${thresholds.severeColdMinTempC}°C severe cold threshold). Prepare animal shelter bedding, windbreaks, and nursery covers strictly before sunset.`,
      hi: `पूर्वानुमान ${expectedMinTempC}°C तक जा रहा है (गंभीर शीत मानक ${thresholds.severeColdMinTempC}°C से नीचे)। सूर्यास्त से पहले पशु बिछावन, हवा-रोधी पर्दे और नर्सरी कवर अवश्य लगाएं।`,
    },
    'Frost Risk': {
      en: `Minimum temperature reaches ${expectedMinTempC}°C (at or below ${thresholds.frostRiskMinTempC}°C frost threshold). Tender seedlings, flowering mustard, and young calves face heightened night stress.`,
      hi: `न्यूनतम तापमान ${expectedMinTempC}°C तक गिर रहा है (${thresholds.frostRiskMinTempC}°C पाला मानक के भीतर)। कोमल नर्सरी, फूल वाली सरसों और बछड़ों के लिए रात में अतिरिक्त सुरक्षा जरूरी है।`,
    },
    'Cold Conditions': {
      en: `Night minimum is ${expectedMinTempC}°C with an ${overnightDropC}°C diurnal drop${isFoggy ? ' and fog/mist conditions' : ''}. Keep calf bedding dry and inspect flowering plots early.`,
      hi: `रात का तापमान ${expectedMinTempC}°C और दिन-रात में ${overnightDropC}°C का अंतर है${isFoggy ? ' तथा कोहरे की स्थिति है' : ''}। बछड़ों का बिछावन सूखा रखें और फसलों की निगरानी करें।`,
    },
    Normal: {
      en: `Temperatures remain above ${thresholds.coldConditionsMinTempC}°C overnight (${expectedMinTempC}°C min). Maintain routine winter shelter hygiene and field drainage.`,
      hi: `रात का तापमान ${thresholds.coldConditionsMinTempC}°C से ऊपर (${expectedMinTempC}°C न्यूनतम) रहने की संभावना है। नियमित शीत देखभाल जारी रखें।`,
    },
  };

  const preNightWindowHint = {
    en:
      category === 'Severe Cold Risk' || category === 'Frost Risk'
        ? `Complete dry bedding, shed curtains, and nursery covers before 5:30 PM — temperatures dip fastest toward ${formattedHour}.`
        : `Check shed ventilation and field moisture before dusk; coldest window occurs around ${formattedHour}.`,
    hi:
      category === 'Severe Cold Risk' || category === 'Frost Risk'
        ? `शाम 5:30 बजे से पहले सूखा बिछावन, पशुशाला पर्दे और नर्सरी कवर पूरा करें — ${formattedHour} के आसपास सर्वाधिक ठंड होगी।`
        : `शाम से पहले पशुशाला की हवा निकासी और खेत की नमी जांचें; सबसे ठंडा समय ${formattedHour} के आसपास रहेगा।`,
  };

  const scientificBoundaryNote = {
    en: `Note: Thresholds (≤${thresholds.frostRiskMinTempC}°C frost risk, ≤${thresholds.severeColdMinTempC}°C severe cold) indicate elevated cold hazard from Open-Meteo air temperatures; ground frost is not guaranteed by temperature alone.`,
    hi: `सूचना: ये तापमान मानक (≤${thresholds.frostRiskMinTempC}°C पाला जोखिम, ≤${thresholds.severeColdMinTempC}°C गंभीर शीत) ओपन-मेटियो हवा के तापमान पर आधारित हैं; केवल तापमान से जमीन पर पाले की गारंटी नहीं होती।`,
  };

  return {
    category,
    derivedWinterCondition,
    expectedMinTempC,
    coldestHourISO: coldestPoint.timeISO,
    coldestHourLabel: formattedHour,
    overnightDropC,
    isFrostRiskIncreasing,
    thresholdsUsed: thresholds,
    headline: headlineMap[category],
    explanation: explanationMap[category],
    preNightWindowHint,
    scientificBoundaryNote,
  };
}

export function evaluateFrostRiskOrNull(
  weather: LiveWeatherReport | null | undefined,
  thresholds: FrostRiskThresholds = DEFAULT_FROST_THRESHOLDS
): FrostRiskAssessment | null {
  if (!weather) return null;
  return evaluateFrostAndColdWaveRisk(weather, thresholds);
}
