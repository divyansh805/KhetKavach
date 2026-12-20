import type {
  DailyWeatherSummary,
  HourlyWeatherPoint,
  LiveWeatherReport,
  NightEarlyMorningSummary,
  WeatherLocationChoice,
} from '../types/khetkavach';

const WEATHER_CACHE_PREFIX = 'khetkavach_weather_cache_v2_';
const SELECTED_LOC_KEY = 'khetkavach_weather_location_v1';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes fresh cache
const STALE_AFTER_MS = 45 * 60 * 1000; // 45 minutes stale indicator

/**
 * Curated North & Central Indian winter agricultural belt presets
 * so farmers can select a nearby district immediately without GPS permission.
 */
export const INDIAN_WINTER_PRESETS: WeatherLocationChoice[] = [
  { name: 'Barabanki', state: 'Uttar Pradesh', district: 'Barabanki', lat: 26.9238, lon: 81.1924, source: 'preset' },
  { name: 'Lucknow', state: 'Uttar Pradesh', district: 'Lucknow', lat: 26.8467, lon: 80.9462, source: 'preset' },
  { name: 'Karnal', state: 'Haryana', district: 'Karnal', lat: 29.6857, lon: 76.9905, source: 'preset' },
  { name: 'Ludhiana', state: 'Punjab', district: 'Ludhiana', lat: 30.901, lon: 75.8573, source: 'preset' },
  { name: 'Jaipur', state: 'Rajasthan', district: 'Jaipur', lat: 26.9124, lon: 75.7873, source: 'preset' },
  { name: 'Patna', state: 'Bihar', district: 'Patna', lat: 25.5941, lon: 85.1376, source: 'preset' },
  { name: 'Varanasi', state: 'Uttar Pradesh', district: 'Varanasi', lat: 25.3176, lon: 82.9739, source: 'preset' },
  { name: 'Bhopal', state: 'Madhya Pradesh', district: 'Bhopal', lat: 23.2599, lon: 77.4126, source: 'preset' },
];

export const DEFAULT_WEATHER_LOCATION: WeatherLocationChoice = INDIAN_WINTER_PRESETS[0];

export function getSavedWeatherLocation(): WeatherLocationChoice | null {
  try {
    const raw = localStorage.getItem(SELECTED_LOC_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WeatherLocationChoice;
      if (typeof parsed.lat === 'number' && typeof parsed.lon === 'number') {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function saveWeatherLocation(loc: WeatherLocationChoice): void {
  try {
    localStorage.setItem(SELECTED_LOC_KEY, JSON.stringify(loc));
  } catch {
    // ignore
  }
}

export function clearSavedWeatherLocation(): void {
  try {
    localStorage.removeItem(SELECTED_LOC_KEY);
  } catch {
    // ignore
  }
}

export async function searchIndianLocations(query: string): Promise<WeatherLocationChoice[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    q
  )}&count=8&language=en&format=json`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Location lookup failed (${response.status})`);
  }

  const data = (await response.json()) as {
    results?: Array<{
      name: string;
      admin1?: string;
      admin2?: string;
      country_code?: string;
      latitude: number;
      longitude: number;
    }>;
  };

  const results = (data.results || [])
    .filter((r) => !r.country_code || r.country_code === 'IN')
    .slice(0, 6);

  return results.map((r) => ({
    name: r.name,
    state: r.admin1 || 'India',
    district: r.admin2 || r.name,
    lat: Math.round(r.latitude * 10000) / 10000,
    lon: Math.round(r.longitude * 10000) / 10000,
    source: 'geocoder',
  }));
}

function getCacheKey(lat: number, lon: number): string {
  return `${WEATHER_CACHE_PREFIX}${lat.toFixed(2)}_${lon.toFixed(2)}`;
}

function readCachedReport(lat: number, lon: number): LiveWeatherReport | null {
  try {
    const raw = localStorage.getItem(getCacheKey(lat, lon));
    if (!raw) return null;
    const report = JSON.parse(raw) as LiveWeatherReport;
    const age = Date.now() - new Date(report.fetchedAt).getTime();
    return {
      ...report,
      fromCache: true,
      isStale: age > STALE_AFTER_MS,
    };
  } catch {
    return null;
  }
}

function safeNumOrNull(val: unknown): number | null {
  return typeof val === 'number' && !Number.isNaN(val) ? val : null;
}

export async function fetchOpenMeteoForecast(
  location: WeatherLocationChoice,
  options?: { forceRefresh?: boolean }
): Promise<LiveWeatherReport> {
  const cached = readCachedReport(location.lat, location.lon);
  if (cached && !options?.forceRefresh) {
    const isFresh = Date.now() < new Date(cached.expiresAt).getTime();
    if (isFresh) {
      return { ...cached, location };
    }
  }

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,cloud_cover,precipitation,weather_code,wind_speed_10m` +
    `&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,cloud_cover,sunshine_duration,precipitation,weather_code,wind_speed_10m` +
    `&daily=temperature_2m_min,temperature_2m_max,sunrise,sunset,daylight_duration,sunshine_duration,precipitation_sum,wind_speed_10m_max&timezone=auto&forecast_days=5`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Open-Meteo returned HTTP ${response.status}`);
    }

    const json = (await response.json()) as {
      current?: {
        temperature_2m: number;
        apparent_temperature: number;
        relative_humidity_2m?: number;
        cloud_cover?: number;
        precipitation: number;
        weather_code: number;
        wind_speed_10m: number;
      };
      hourly?: {
        time: string[];
        temperature_2m: number[];
        apparent_temperature: number[];
        relative_humidity_2m?: number[];
        cloud_cover?: number[];
        sunshine_duration?: number[];
        precipitation: number[];
        weather_code: number[];
        wind_speed_10m?: number[];
      };
      daily?: {
        time: string[];
        temperature_2m_min: number[];
        temperature_2m_max: number[];
        sunrise?: string[];
        sunset?: string[];
        daylight_duration?: number[];
        sunshine_duration?: number[];
        precipitation_sum?: number[];
        wind_speed_10m_max?: number[];
      };
    };

    if (!json.current || !json.hourly || !json.daily) {
      throw new Error('Incomplete forecast payload returned from Open-Meteo.');
    }

    const nowMs = Date.now();
    const hourlyTimes = json.hourly.time;
    let startIdx = hourlyTimes.findIndex((tISO) => new Date(tISO).getTime() >= nowMs - 3600_000);
    if (startIdx < 0) startIdx = 0;

    const hourlyNext24: HourlyWeatherPoint[] = hourlyTimes
      .slice(startIdx, startIdx + 24)
      .map((timeISO, idx) => {
        const i = startIdx + idx;
        const d = new Date(timeISO);
        const hourLabel = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
        const rawCloud = safeNumOrNull(json.hourly!.cloud_cover?.[i]);
        const rawHum = safeNumOrNull(json.hourly!.relative_humidity_2m?.[i]);
        const rawSun = safeNumOrNull(json.hourly!.sunshine_duration?.[i]);

        return {
          timeISO,
          hourLabel,
          temperatureC: Math.round(json.hourly!.temperature_2m[i] * 10) / 10,
          apparentTemperatureC: Math.round(json.hourly!.apparent_temperature[i] * 10) / 10,
          precipitationMm: Math.round(json.hourly!.precipitation[i] * 10) / 10,
          weatherCode: json.hourly!.weather_code[i],
          cloudCoverPct: rawCloud !== null ? Math.round(rawCloud) : null,
          humidityPct: rawHum !== null ? Math.round(rawHum) : null,
          sunshineSeconds: rawSun !== null ? Math.round(rawSun) : null,
        };
      });

    const dailyForecast: DailyWeatherSummary[] = json.daily.time.map((dateISO, i) => {
      const d = new Date(`${dateISO}T00:00:00`);
      const dayLabel = d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
      const rawSunSec = safeNumOrNull(json.daily!.sunshine_duration?.[i]);
      const rawDaylightSec = safeNumOrNull(json.daily!.daylight_duration?.[i]);
      const rawSunrise = typeof json.daily!.sunrise?.[i] === 'string' ? json.daily!.sunrise[i] : null;
      const rawSunset = typeof json.daily!.sunset?.[i] === 'string' ? json.daily!.sunset[i] : null;
      const rawPrecip = safeNumOrNull(json.daily!.precipitation_sum?.[i]);
      const rawWind = safeNumOrNull(json.daily!.wind_speed_10m_max?.[i]);

      return {
        dateISO,
        dayLabel,
        minTempC: Math.round(json.daily!.temperature_2m_min[i] * 10) / 10,
        maxTempC: Math.round(json.daily!.temperature_2m_max[i] * 10) / 10,
        sunshineHours: rawSunSec !== null ? Math.round((rawSunSec / 3600) * 10) / 10 : null,
        daylightHours: rawDaylightSec !== null ? Math.round((rawDaylightSec / 3600) * 10) / 10 : null,
        sunriseISO: rawSunrise,
        sunsetISO: rawSunset,
        precipitationMm: rawPrecip !== null ? Math.round(rawPrecip * 10) / 10 : null,
        maxWindKmh: rawWind !== null ? Math.round(rawWind * 10) / 10 : null,
      };
    });

    // Night & Early Morning summary (20:00 -> 07:00)
    const nightHours = hourlyNext24.filter((pt) => {
      const h = new Date(pt.timeISO).getHours();
      return h >= 20 || h <= 7;
    });
    const nightWindow = nightHours.length > 0 ? nightHours : hourlyNext24;

    const nightMinTemp = nightWindow.reduce(
      (min, pt) => (pt.temperatureC < min ? pt.temperatureC : min),
      nightWindow[0]?.temperatureC ?? json.current.temperature_2m
    );
    const humVals = nightWindow.map((p) => p.humidityPct).filter((v): v is number => v !== null);
    const cloudVals = nightWindow.map((p) => p.cloudCoverPct).filter((v): v is number => v !== null);
    const nightWindSlice = hourlyTimes
      .slice(startIdx, startIdx + 24)
      .map((_, idx) => json.hourly!.wind_speed_10m?.[startIdx + idx])
      .filter((w): w is number => typeof w === 'number');

    const nightEarlyMorning: NightEarlyMorningSummary = {
      minTempC: Math.round(nightMinTemp * 10) / 10,
      avgHumidityPct:
        humVals.length > 0 ? Math.round(humVals.reduce((a, b) => a + b, 0) / humVals.length) : null,
      avgCloudCoverPct:
        cloudVals.length > 0 ? Math.round(cloudVals.reduce((a, b) => a + b, 0) / cloudVals.length) : null,
      maxWindKmh:
        nightWindSlice.length > 0
          ? Math.round(Math.max(...nightWindSlice) * 10) / 10
          : Math.round(json.current.wind_speed_10m * 10) / 10,
      totalPrecipMm:
        Math.round(nightWindow.reduce((sum, pt) => sum + pt.precipitationMm, 0) * 10) / 10,
      fogLikely:
        json.current.weather_code === 45 ||
        json.current.weather_code === 48 ||
        nightWindow.some((pt) => pt.weatherCode === 45 || pt.weatherCode === 48),
    };

    const currentCloud = safeNumOrNull(json.current.cloud_cover);
    const currentHum = safeNumOrNull(json.current.relative_humidity_2m);

    const fetchedAt = new Date().toISOString();
    const expiresAt = new Date(Date.now() + CACHE_TTL_MS).toISOString();

    const report: LiveWeatherReport = {
      location,
      currentTempC: Math.round(json.current.temperature_2m * 10) / 10,
      apparentTempC: Math.round(json.current.apparent_temperature * 10) / 10,
      currentPrecipitationMm: Math.round(json.current.precipitation * 10) / 10,
      windSpeedKmh: Math.round(json.current.wind_speed_10m * 10) / 10,
      weatherCode: json.current.weather_code,
      currentCloudCoverPct: currentCloud !== null ? Math.round(currentCloud) : null,
      currentHumidityPct: currentHum !== null ? Math.round(currentHum) : null,
      todayMinTempC: dailyForecast[0]?.minTempC ?? Math.round(json.current.temperature_2m * 10) / 10,
      todayMaxTempC: dailyForecast[0]?.maxTempC ?? Math.round(json.current.temperature_2m * 10) / 10,
      todaySunshineHours: dailyForecast[0]?.sunshineHours ?? null,
      todayDaylightHours: dailyForecast[0]?.daylightHours ?? null,
      todaySunriseISO: dailyForecast[0]?.sunriseISO ?? null,
      todaySunsetISO: dailyForecast[0]?.sunsetISO ?? null,
      nightEarlyMorning,
      hourlyNext24,
      dailyForecast,
      fetchedAt,
      expiresAt,
      fromCache: false,
      isStale: false,
    };

    try {
      localStorage.setItem(getCacheKey(location.lat, location.lon), JSON.stringify(report));
    } catch {
      // ignore storage quota
    }

    return report;
  } catch (err) {
    if (cached) {
      return { ...cached, location, fromCache: true, isStale: true };
    }
    throw err instanceof Error ? err : new Error('Unable to fetch Open-Meteo weather.');
  }
}

export function describeWeatherCode(code: number): { en: string; hi: string } {
  if (code === 0) return { en: 'Clear Sky', hi: 'साफ आसमान' };
  if (code === 1 || code === 2) return { en: 'Partly Cloudy', hi: 'हल्के बादल' };
  if (code === 3) return { en: 'Overcast', hi: 'घने बादल' };
  if (code === 45 || code === 48) return { en: 'Dense Fog / Rime Fog', hi: 'घना कोहरा / धुंध' };
  if (code >= 51 && code <= 67) return { en: 'Light Rain / Drizzle', hi: 'हल्की बारिश / बूंदाबांदी' };
  if (code >= 71 && code <= 77) return { en: 'Freezing / Snow Conditions', hi: 'अत्यधिक ठंड / पाला' };
  if (code >= 80 && code <= 99) return { en: 'Showers / Wind Gusts', hi: 'बौछार व तेज हवा' };
  return { en: 'Cool Winter Conditions', hi: 'शीतकालीन मौसम' };
}
