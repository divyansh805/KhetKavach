import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Cloud,
  CloudSnow,
  Compass,
  Droplets,
  MapPin,
  Moon,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  ThermometerSnowflake,
  Wind,
} from 'lucide-react';
import { useFarmContext } from '../context/FarmContext';
import { t, translateFrostCategory, UI_COPY } from '../i18n/translations';
import {
  describeWeatherCode,
  INDIAN_WINTER_PRESETS,
  searchIndianLocations,
} from '../services/weatherService';
import type { WeatherLocationChoice } from '../types/khetkavach';

interface WeatherIntelligencePanelProps {
  compact?: boolean;
}

function formatIsoClock(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export const WeatherIntelligencePanel: React.FC<WeatherIntelligencePanelProps> = ({
  compact = false,
}) => {
  const {
    language,
    isProfileEmpty,
    isDemoMode,
    selectedWeatherLocation,
    liveWeather,
    weatherState,
    weatherLoading,
    weatherError,
    frostAssessment,
    setWeatherLocation,
    refreshWeather,
    syncConditionFromWeather,
  } = useFarmContext();
  const isHi = language === 'hi';

  const weatherBadgeLabel =
    weatherState === 'demo'
      ? isHi
        ? 'उदाहरण डेटा'
        : 'DEMO DATA'
      : weatherState === 'cached'
      ? isHi
        ? 'पुराना मौसम डेटा'
        : 'Cached weather data'
      : weatherState === 'unavailable'
      ? isHi
        ? 'लाइव मौसम उपलब्ध नहीं'
        : 'Live weather unavailable'
      : isHi
      ? 'पूर्वानुमान आधारित अनुमान'
      : 'Forecast-based estimate';

  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<WeatherLocationChoice[]>([]);
  const [searching, setSearching] = useState(false);
  const [locNotice, setLocNotice] = useState<string | null>(null);
  const [syncedMessage, setSyncedMessage] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length < 2) return;
    setSearching(true);
    setLocNotice(null);
    try {
      const results = await searchIndianLocations(query);
      setSearchResults(results);
      if (results.length === 0) {
        setLocNotice(
          isHi
            ? 'कोई भारतीय स्थान नहीं मिला। कृपया नज़दीकी जिला चुनें।'
            : 'No matching Indian town/district found. Try a nearby district name.'
        );
      }
    } catch {
      setLocNotice(
        isHi
          ? 'स्थान खोज अभी उपलब्ध नहीं है। नीचे दिए गए जिलों में से चुनें।'
          : 'Location search unavailable right now. Pick a district preset below.'
      );
    } finally {
      setSearching(false);
    }
  };

  const handleUseBrowserLocation = () => {
    if (!navigator.geolocation) {
      setLocNotice(
        isHi ? 'इस ब्राउज़र में लोकेशन समर्थित नहीं है।' : 'Geolocation is not supported in this browser.'
      );
      return;
    }
    setLocNotice(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const nextLoc: WeatherLocationChoice = {
          name: isHi ? 'वर्तमान GPS स्थान' : 'Current GPS Location',
          state: 'India',
          district: `${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`,
          lat: Math.round(pos.coords.latitude * 10000) / 10000,
          lon: Math.round(pos.coords.longitude * 10000) / 10000,
          source: 'browser_consent',
        };
        await setWeatherLocation(nextLoc);
      },
      () => {
        setLocNotice(
          isHi
            ? 'स्थान अनुमति अस्वीकृत हुई। आप ऊपर से जिला खोज या चुन सकते हैं।'
            : 'Location permission declined. You can search or choose any district above.'
        );
      },
      { timeout: 8000 }
    );
  };

  const handleApplyToPlanner = async () => {
    await syncConditionFromWeather();
    setSyncedMessage(
      isHi
        ? 'लाइव मौसम के अनुसार शीत स्थिति योजना में लागू हो गई।'
        : 'Derived winter risk condition applied to your Farm Planner.'
    );
    window.setTimeout(() => setSyncedMessage(null), 4000);
  };

  const weatherConditionText = liveWeather ? describeWeatherCode(liveWeather.weatherCode) : null;
  const unavailableText = isHi ? 'डेटा उपलब्ध नहीं' : 'Unavailable';

  // Daytime hours (06:00 to 18:00) for Hourly Sunlight Timeline
  const daytimeSunshineSlots = useMemo(() => {
    if (!liveWeather) return [];
    const daytime = liveWeather.hourlyNext24.filter((pt) => {
      const h = new Date(pt.timeISO).getHours();
      return h >= 6 && h <= 18;
    });
    return (daytime.length > 0 ? daytime : liveWeather.hourlyNext24.slice(0, 12)).slice(0, 13);
  }, [liveWeather]);

  const sunriseStr = formatIsoClock(liveWeather?.todaySunriseISO);
  const sunsetStr = formatIsoClock(liveWeather?.todaySunsetISO);

  return (
    <section
      aria-labelledby="weather-intel-heading"
      className="rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-5 sm:p-6 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#183D2B]/12 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#183D2B]/75">
            <span className="inline-flex items-center gap-1.5">
              <ThermometerSnowflake className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
              <span>{t(UI_COPY.weather.sourceNote, language)}</span>
            </span>
            <span
              className={`rounded-md px-2.5 py-0.5 text-sm font-bold ${
                weatherState === 'demo'
                  ? 'bg-[#183D2B] text-[#E8A72E]'
                  : weatherState === 'cached' || weatherState === 'unavailable'
                  ? 'bg-[#E8A72E]/35 text-[#183D2B]'
                  : 'bg-[#183D2B]/10 text-[#183D2B]'
              }`}
            >
              {weatherBadgeLabel}
            </span>
          </div>
          <h3 id="weather-intel-heading" className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#183D2B]">
            {t(UI_COPY.weather.title, language)}
          </h3>
          <p className="mt-1 text-sm text-[#183D2B]/80 flex flex-wrap items-center gap-2">
            {liveWeather?.location || selectedWeatherLocation ? (
              <>
                <span className="inline-flex items-center gap-1 font-semibold text-[#183D2B]">
                  <MapPin className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                  {(liveWeather?.location.name || selectedWeatherLocation?.name)},{' '}
                  {(liveWeather?.location.state || selectedWeatherLocation?.state)}
                </span>
                <span className="font-mono tabular-nums text-[#183D2B]/65">
                  ({(liveWeather?.location.lat ?? selectedWeatherLocation!.lat).toFixed(2)}°N,{' '}
                  {(liveWeather?.location.lon ?? selectedWeatherLocation!.lon).toFixed(2)}°E)
                </span>
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-medium text-[#183D2B]/80">
                <MapPin className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                {isHi
                  ? 'अभी कोई स्थान नहीं चुना गया — नीचे जिला चुनें, खोजें या GPS का उपयोग करें।'
                  : 'No location selected yet — search a town, pick a district, or use GPS below.'}
              </span>
            )}
            {liveWeather && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {isHi ? 'अपडेट:' : 'Updated:'}{' '}
                  {new Date(liveWeather.fetchedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!isProfileEmpty && frostAssessment && (
            <button
              type="button"
              onClick={handleApplyToPlanner}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#E8A72E] px-4 py-2 text-sm font-bold text-[#183D2B] hover:bg-[#E8A72E]/90 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>{t(UI_COPY.weather.applyConditionBtn, language)}</span>
            </button>
          )}
          {!isDemoMode && selectedWeatherLocation && (
            <button
              type="button"
              onClick={() => refreshWeather(true)}
              disabled={weatherLoading}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-4 py-2 text-sm font-semibold text-[#183D2B] hover:border-[#E8A72E] disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw
                className={`w-4 h-4 ${weatherLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{t(UI_COPY.weather.refreshBtn, language)}</span>
            </button>
          )}
        </div>
      </div>

      {/* Location Selector + Presets + Explicit Consent GPS */}
      <div className="space-y-3">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search
              className="w-5 h-5 text-[#183D2B]/55 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(UI_COPY.weather.locationPlaceholder, language)}
              aria-label={t(UI_COPY.weather.locationPlaceholder, language)}
              className="w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] pl-10 pr-3 py-2 text-base text-[#183D2B] placeholder:text-[#183D2B]/50 focus:border-[#E8A72E] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="min-h-[44px] rounded-lg bg-[#183D2B] px-5 py-2 text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C] disabled:opacity-60 whitespace-nowrap"
          >
            {searching ? (isHi ? 'खोज जारी...' : 'Searching...') : t(UI_COPY.weather.searchBtn, language)}
          </button>
          <button
            type="button"
            onClick={handleUseBrowserLocation}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-4 py-2 text-sm font-semibold text-[#183D2B] hover:border-[#E8A72E] whitespace-nowrap"
          >
            <Compass className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
            <span>{t(UI_COPY.weather.useLocationBtn, language)}</span>
          </button>
        </form>

        {/* Quick Preset Chips */}
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-bold text-[#183D2B]/75 mr-1">
            {isHi ? 'प्रमुख शीत क्षेत्र:' : 'Districts:'}
          </span>
          {INDIAN_WINTER_PRESETS.map((preset) => {
            const active = selectedWeatherLocation
              ? Math.abs(preset.lat - selectedWeatherLocation.lat) < 0.02 &&
                Math.abs(preset.lon - selectedWeatherLocation.lon) < 0.02
              : false;
            return (
              <button
                key={preset.name}
                type="button"
                onClick={() => {
                  setSearchResults([]);
                  setWeatherLocation(preset);
                }}
                className={`min-h-[44px] px-3.5 py-2 rounded-lg border text-sm transition-colors ${
                  active
                    ? 'border-[#183D2B] bg-[#183D2B] text-[#F5F0E6] font-bold'
                    : 'border-[#183D2B]/20 bg-[#F5F0E6] text-[#183D2B] hover:border-[#E8A72E] font-medium'
                }`}
              >
                {preset.name}
              </button>
            );
          })}
        </div>

        {/* Search Results Dropdown */}
        {searchResults.length > 0 && (
          <div className="rounded-xl border border-[#E8A72E]/50 bg-[#F5F0E6] p-4 space-y-2">
            <p className="text-sm font-bold text-[#183D2B]">
              {isHi ? 'खोज परिणाम चुनें:' : 'Select matched location:'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {searchResults.map((res) => (
                <button
                  key={`${res.name}-${res.lat}`}
                  type="button"
                  onClick={() => {
                    setWeatherLocation(res);
                    setSearchResults([]);
                    setQuery('');
                  }}
                  className="min-h-[44px] text-left rounded-lg border border-[#183D2B]/15 bg-[#FAF7F0] px-4 py-2.5 text-base hover:border-[#E8A72E] transition-colors"
                >
                  <span className="font-bold text-[#183D2B]">{res.name}</span>
                  <span className="text-[#183D2B]/75"> · {res.state}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {locNotice && (
          <p className="text-sm text-[#183D2B] bg-[#E8A72E]/18 border border-[#E8A72E]/45 rounded-lg px-4 py-2.5">
            {locNotice}
          </p>
        )}

        {syncedMessage && (
          <p role="status" className="text-sm font-semibold text-[#183D2B] bg-[#E8A72E]/25 rounded-lg px-4 py-2.5">
            {syncedMessage}
          </p>
        )}
      </div>

      {/* Loading Skeleton / Error / Live Weather */}
      {weatherLoading && !liveWeather ? (
        <div className="space-y-4 animate-pulse" aria-busy="true">
          <div className="rounded-xl border border-[#183D2B]/12 bg-[#F5F0E6] p-6 space-y-3">
            <div className="h-5 w-48 rounded bg-[#183D2B]/15" />
            <div className="h-8 w-32 rounded bg-[#183D2B]/10" />
            <p className="text-base text-[#183D2B]/75">{t(UI_COPY.weather.loading, language)}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="h-28 rounded-xl border border-[#183D2B]/12 bg-[#F5F0E6]" />
            ))}
          </div>
        </div>
      ) : !selectedWeatherLocation && !isDemoMode ? (
        <div className="rounded-xl border border-[#183D2B]/18 bg-[#F5F0E6] p-6 sm:p-8 text-center space-y-2.5">
          <MapPin className="w-8 h-8 text-[#E8A72E] mx-auto" aria-hidden="true" />
          <p className="font-display text-lg sm:text-xl font-bold text-[#183D2B]">
            {isHi
              ? 'अपने क्षेत्र का वास्तविक मौसम देखने के लिए स्थान चुनें'
              : 'Select your location to fetch real weather data'}
          </p>
          <p className="text-sm sm:text-base text-[#183D2B]/80 max-w-xl mx-auto">
            {isHi
              ? 'हम बिना आपकी अनुमति के कोई नकली या डिफ़ॉल्ट मौसम डेटा नहीं दिखाते। ऊपर अपना शहर/गाँव खोजें, जिला चुनें या GPS बटन दबाएं।'
              : 'No default or synthetic weather data is loaded automatically. Search your village/town, choose a district chip, or use GPS above.'}
          </p>
        </div>
      ) : weatherState === 'unavailable' || !liveWeather || !frostAssessment ? (
        <div className="rounded-xl border border-[#E8A72E] bg-[#E8A72E]/20 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 text-base text-[#183D2B]">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-1" aria-hidden="true" />
            <div>
              <p className="font-bold">
                {isHi ? 'मौसम की जानकारी अभी उपलब्ध नहीं है।' : 'Weather information is currently unavailable.'}
              </p>
              <p className="mt-1 text-sm text-[#183D2B]/85">
                {isHi
                  ? 'बिना लाइव डेटा के हम कोई अनुमानित तापमान या पाला स्तर नहीं दिखाते। आप अपनी समस्या चुनकर सुरक्षा योजना बना सकते हैं।'
                  : 'We never fabricate fallback temperatures or frost scores when offline. You can still build your plan using observed farm conditions.'}
                {weatherError ? ` (${weatherError})` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => refreshWeather(true)}
            className="min-h-[44px] rounded-lg bg-[#183D2B] px-5 py-2 text-base font-semibold text-[#F5F0E6] shrink-0"
          >
            {isHi ? 'पुनः प्रयास' : 'Retry'}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {liveWeather.isStale && (
            <div className="rounded-lg border border-[#E8A72E]/60 bg-[#E8A72E]/20 px-4 py-3 text-sm font-medium text-[#183D2B] flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t(UI_COPY.weather.staleWarning, language)}</span>
            </div>
          )}

          {/* PROMINENT DEDICATED SUNSHINE CARD ("आज कितने घंटे धूप रहेगी?") */}
          <div className="rounded-2xl border-2 border-[#E8A72E]/70 bg-[#F5F0E6] p-5 sm:p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#183D2B]/12 pb-4">
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E8A72E]/30 text-[#183D2B]">
                  <Sun className="w-7 h-7 text-[#183D2B]" aria-hidden="true" />
                </span>
                <div>
                  <h4 className="font-display text-lg sm:text-xl font-bold text-[#183D2B]">
                    {isHi ? 'आज कितने घंटे धूप रहेगी?' : 'How Many Hours of Sunshine Today?'}
                  </h4>
                  <p className="text-sm text-[#183D2B]/80 mt-0.5">
                    {liveWeather.todaySunshineHours !== null
                      ? liveWeather.todaySunshineHours < 3
                        ? isHi
                          ? 'कम धूप रहने वाली है — पशुओं का गीला बिछावन और नर्सरी की नमी सुखाने में अधिक समय लगेगा।'
                          : 'Limited direct sunshine expected — bedding and nursery beds will dry slowly today.'
                        : liveWeather.todaySunshineHours < 6
                        ? isHi
                          ? 'मध्यम धूप — दोपहर 10:30 से 3:00 बजे के बीच नर्सरी खोलें व पुआल सुखाएं।'
                          : 'Moderate sun window — air nursery tunnels and dry straw between 10:30 AM and 3:00 PM.'
                        : isHi
                        ? 'अच्छी धूप मिलेगी — दिन में पशुशाला के पर्दे खोलकर फर्श सुखाने के लिए उत्तम समय।'
                        : 'Good sunshine expected — ideal daytime window to ventilate sheds and dry bedding.'
                      : isHi
                      ? 'मौसम प्रदाता से आज की धूप अवधि का डेटा उपलब्ध नहीं है।'
                      : 'Sunshine duration data is unavailable from the weather feed.'}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-left md:text-right">
                <p className="font-mono tabular-nums text-3xl sm:text-4xl font-extrabold text-[#183D2B]">
                  {liveWeather.todaySunshineHours !== null
                    ? `${liveWeather.todaySunshineHours} ${isHi ? 'घंटे' : 'hrs'}`
                    : unavailableText}
                </p>
                {liveWeather.todayDaylightHours !== null && (
                  <p className="text-sm font-medium text-[#183D2B]/75 font-mono tabular-nums mt-0.5">
                    {isHi ? 'कुल दिन का उजाला:' : 'Total Daylight:'} {liveWeather.todayDaylightHours}{' '}
                    {isHi ? 'घंटे' : 'hrs'}
                  </p>
                )}
              </div>
            </div>

            {/* Sunrise, Sunset & Explicit Daylight vs Sunshine Explanation */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
              <div className="rounded-xl bg-[#FAF7F0] border border-[#183D2B]/12 px-4 py-3 flex items-center gap-3">
                <Sunrise className="w-5 h-5 text-[#E8A72E] shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm text-[#183D2B]/70">{isHi ? 'सूर्योदय' : 'Sunrise'}</p>
                  <p className="font-mono tabular-nums text-base font-bold text-[#183D2B]">
                    {sunriseStr ?? unavailableText}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#FAF7F0] border border-[#183D2B]/12 px-4 py-3 flex items-center gap-3">
                <Sunset className="w-5 h-5 text-[#E8A72E] shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm text-[#183D2B]/70">{isHi ? 'सूर्यास्त' : 'Sunset'}</p>
                  <p className="font-mono tabular-nums text-base font-bold text-[#183D2B]">
                    {sunsetStr ?? unavailableText}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#FAF7F0] border border-[#183D2B]/12 px-4 py-3">
                <p className="text-sm font-bold text-[#183D2B]">
                  {isHi ? 'धूप व उजाले में अंतर' : 'Sunshine vs Daylight'}
                </p>
                <p className="text-sm text-[#183D2B]/80 mt-0.5 leading-snug">
                  {isHi
                    ? 'उजाला सूर्योदय से सूर्यास्त तक का पूरा समय है; धूप केवल बिना कोहरे व बादल की सीधी किरणें हैं।'
                    : 'Daylight is sunrise-to-sunset; sunshine counts only clear direct sun without thick fog or clouds.'}
                </p>
              </div>
            </div>

            {/* Hourly Sunlight Window Timeline */}
            {daytimeSunshineSlots.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-sm font-bold text-[#183D2B]">
                  {isHi ? 'घंटे के अनुसार धूप की संभावना (सुबह 6 – शाम 6)' : 'Hourly Sunlight Timeline (6 AM – 6 PM)'}
                </p>
                <div className="grid grid-cols-6 sm:grid-cols-13 gap-1.5">
                  {daytimeSunshineSlots.map((slot) => {
                    const mins = slot.sunshineSeconds !== null ? Math.round(slot.sunshineSeconds / 60) : null;
                    const pct = mins !== null ? Math.min(100, Math.round((mins / 60) * 100)) : 0;
                    const hr = new Date(slot.timeISO).getHours();
                    return (
                      <div
                        key={slot.timeISO}
                        className="rounded-lg bg-[#FAF7F0] border border-[#183D2B]/10 p-1.5 text-center flex flex-col items-center justify-between gap-1"
                        title={
                          mins !== null
                            ? `${slot.hourLabel}: ${mins} min`
                            : `${slot.hourLabel}: ${unavailableText}`
                        }
                      >
                        <div className="h-10 w-full flex items-end justify-center bg-[#183D2B]/8 rounded overflow-hidden">
                          <div
                            className={`w-full transition-all ${
                              pct >= 65
                                ? 'bg-[#E8A72E]'
                                : pct >= 25
                                ? 'bg-[#E8A72E]/65'
                                : 'bg-[#183D2B]/25'
                            }`}
                            style={{ height: `${Math.max(8, pct)}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs font-bold text-[#183D2B] tabular-nums">
                          {hr}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* SECTION 1: Daytime Current Conditions */}
          <div className="space-y-3">
            <h4 className="font-display text-lg font-bold text-[#183D2B]">
              {isHi ? 'दिन और वर्तमान मौसम स्थिति' : 'Daytime & Current Weather'}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="rounded-xl border border-[#183D2B]/12 bg-[#F5F0E6] p-4">
                <p className="text-sm font-bold text-[#183D2B]/75">
                  {t(UI_COPY.weather.currentTemp, language)}
                </p>
                <div className="mt-1.5 flex items-baseline gap-2.5">
                  <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#183D2B]">
                    {liveWeather.currentTempC}°C
                  </p>
                  <span className="text-sm font-mono tabular-nums text-[#183D2B]/75">
                    ({liveWeather.todayMinTempC}° / {liveWeather.todayMaxTempC}°C)
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#183D2B]/85 font-medium">
                  {weatherConditionText ? t(weatherConditionText, language) : ''}
                </p>
              </div>

              <div className="rounded-xl border border-[#183D2B]/12 bg-[#F5F0E6] p-4">
                <p className="text-sm font-bold text-[#183D2B]/75 inline-flex items-center gap-1.5">
                  <Cloud className="w-4 h-4 text-[#183D2B]/75" aria-hidden="true" />
                  <span>{isHi ? 'बादल व नमी (अभी)' : 'Clouds & Humidity'}</span>
                </p>
                <div className="mt-1.5 flex items-baseline gap-3 font-mono tabular-nums">
                  <span className="text-2xl font-bold text-[#183D2B]">
                    {liveWeather.currentCloudCoverPct !== null
                      ? `${liveWeather.currentCloudCoverPct}%`
                      : '—'}
                  </span>
                  <span className="text-sm text-[#183D2B]/75">
                    {isHi ? 'बादल' : 'clouds'}
                  </span>
                  <span className="text-[#183D2B]/30">|</span>
                  <span className="text-xl font-bold text-[#183D2B] inline-flex items-center gap-1">
                    <Droplets className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                    {liveWeather.currentHumidityPct !== null
                      ? `${liveWeather.currentHumidityPct}%`
                      : unavailableText}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#183D2B]/80">
                  {liveWeather.currentCloudCoverPct !== null && liveWeather.currentCloudCoverPct < 25
                    ? isHi
                      ? 'साफ़ आसमान = रात में तेज़ पाला पड़ने का खतरा'
                      : 'Clear sky increases overnight frost risk'
                    : isHi
                    ? 'वर्तमान बादल व नमी स्तर'
                    : 'Current cloud cover & humidity'}
                </p>
              </div>

              <div className="rounded-xl border border-[#183D2B]/12 bg-[#F5F0E6] p-4">
                <p className="text-sm font-bold text-[#183D2B]/75 inline-flex items-center gap-1.5">
                  <Wind className="w-4 h-4 text-[#183D2B]/75" aria-hidden="true" />
                  <span>{isHi ? 'हवा व वर्षा' : 'Wind & Rain'}</span>
                </p>
                <p className="mt-1.5 font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#183D2B]">
                  {liveWeather.windSpeedKmh} <span className="text-base font-semibold">km/h</span>
                </p>
                <p className="mt-1 text-sm text-[#183D2B]/80 font-mono tabular-nums">
                  {isHi ? 'वर्षा:' : 'Precip:'} {liveWeather.currentPrecipitationMm} mm
                </p>
              </div>
            </div>
          </div>

          {/* SECTION 2: Night & Early-Morning Forecast */}
          <div className="rounded-xl border border-[#183D2B]/18 bg-[#F5F0E6] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-base sm:text-lg font-bold text-[#183D2B] inline-flex items-center gap-2">
                <Moon className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
                <span>
                  {isHi
                    ? 'आज रात व तड़के सुबह (रात 8 से सुबह 7 बजे)'
                    : 'Tonight & Early Morning Forecast (8 PM – 7 AM)'}
                </span>
              </h4>
              {liveWeather.nightEarlyMorning.fogLikely && (
                <span className="rounded-md bg-[#E8A72E]/35 px-3 py-1 text-sm font-bold text-[#183D2B]">
                  {isHi ? 'सुबह कोहरे की संभावना' : 'Morning Fog Likely'}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div className="rounded-xl border border-[#E8A72E]/60 bg-[#183D2B] text-[#F5F0E6] p-4">
                <p className="text-sm font-bold text-[#E8A72E]">
                  {t(UI_COPY.weather.tonightMin, language)}
                </p>
                <p className="mt-1 font-mono tabular-nums text-2xl sm:text-3xl font-bold">
                  {frostAssessment.expectedMinTempC}°C
                </p>
                <p className="mt-1 text-sm text-[#F5F0E6]/85 font-mono tabular-nums">
                  {t(UI_COPY.weather.coldestHour, language)}: {frostAssessment.coldestHourLabel}
                </p>
              </div>

              <div className="rounded-xl border border-[#183D2B]/12 bg-[#FAF7F0] p-4">
                <p className="text-sm font-bold text-[#183D2B]/75">
                  {t(UI_COPY.weather.frostStatus, language)}
                </p>
                <p className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#183D2B]">
                  {translateFrostCategory(frostAssessment.category, language)}
                </p>
                <p className="mt-1 text-sm text-[#183D2B]/80 font-mono tabular-nums">
                  {isHi ? 'तापमान गिरावट:' : 'Overnight Drop:'} -{frostAssessment.overnightDropC}°C
                </p>
              </div>

              <div className="rounded-xl border border-[#183D2B]/12 bg-[#FAF7F0] p-4 grid grid-cols-2 gap-2 text-sm font-mono tabular-nums">
                <div>
                  <p className="font-sans text-sm text-[#183D2B]/70">{isHi ? 'नमी' : 'Humidity'}</p>
                  <p className="font-bold text-base text-[#183D2B]">
                    {liveWeather.nightEarlyMorning.avgHumidityPct !== null
                      ? `${liveWeather.nightEarlyMorning.avgHumidityPct}%`
                      : unavailableText}
                  </p>
                </div>
                <div>
                  <p className="font-sans text-sm text-[#183D2B]/70">{isHi ? 'हवा गति' : 'Wind'}</p>
                  <p className="font-bold text-base text-[#183D2B]">
                    {liveWeather.nightEarlyMorning.maxWindKmh} km/h
                  </p>
                </div>
                <div>
                  <p className="font-sans text-sm text-[#183D2B]/70">{isHi ? 'बादल' : 'Clouds'}</p>
                  <p className="font-bold text-base text-[#183D2B]">
                    {liveWeather.nightEarlyMorning.avgCloudCoverPct !== null
                      ? `${liveWeather.nightEarlyMorning.avgCloudCoverPct}%`
                      : unavailableText}
                  </p>
                </div>
                <div>
                  <p className="font-sans text-sm text-[#183D2B]/70">{isHi ? 'वर्षा' : 'Rain'}</p>
                  <p className="font-bold text-base text-[#183D2B]">
                    {liveWeather.nightEarlyMorning.totalPrecipMm} mm
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Frost & Cold-Wave Assessment Box */}
          <div className="rounded-xl border border-[#E8A72E]/50 bg-[#E8A72E]/16 p-4 sm:p-5 space-y-2">
            <div className="flex items-center gap-2 text-base font-bold text-[#183D2B]">
              <CloudSnow className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t(frostAssessment.headline, language)}</span>
            </div>
            <p className="text-base text-[#183D2B]/90 leading-relaxed">
              {t(frostAssessment.explanation, language)}
            </p>
            <p className="text-sm text-[#183D2B]/80">
              {t(frostAssessment.scientificBoundaryNote, language)}
            </p>
          </div>

          {/* Hourly Chart & Multi-Day Strip */}
          {!compact && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8 rounded-xl border border-[#183D2B]/12 bg-[#F5F0E6] p-4 sm:p-5">
                <p className="text-base font-bold text-[#183D2B] mb-3">
                  {t(UI_COPY.weather.hourlyTitle, language)}
                </p>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={liveWeather.hourlyNext24}
                      margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="kkTempFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#183D2B" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#183D2B" stopOpacity={0.03} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(24,61,43,0.1)" />
                      <XAxis
                        dataKey="hourLabel"
                        tick={{ fill: '#183D2B', fontSize: 12 }}
                        interval={3}
                      />
                      <YAxis
                        tick={{ fill: '#183D2B', fontSize: 12 }}
                        unit="°"
                        domain={['auto', 'auto']}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FAF7F0',
                          borderColor: 'rgba(24,61,43,0.2)',
                          borderRadius: '8px',
                          fontSize: '14px',
                          color: '#183D2B',
                        }}
                      />
                      <ReferenceLine
                        y={frostAssessment.thresholdsUsed.frostRiskMinTempC}
                        stroke="#E8A72E"
                        strokeDasharray="4 4"
                        label={{
                          value: `${frostAssessment.thresholdsUsed.frostRiskMinTempC}°C ${
                            isHi ? 'पाला सीमा' : 'Frost Risk'
                          }`,
                          fill: '#183D2B',
                          fontSize: 12,
                          position: 'insideTopRight',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="temperatureC"
                        name={isHi ? 'तापमान (°C)' : 'Temp (°C)'}
                        stroke="#183D2B"
                        strokeWidth={2}
                        fill="url(#kkTempFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-4 rounded-xl border border-[#183D2B]/12 bg-[#F5F0E6] p-4 sm:p-5 space-y-3">
                <p className="text-base font-bold text-[#183D2B]">
                  {t(UI_COPY.weather.multiDayTitle, language)}
                </p>
                <div className="space-y-2.5">
                  {liveWeather.dailyForecast.map((day) => {
                    const isRisk = day.minTempC <= frostAssessment.thresholdsUsed.frostRiskMinTempC;
                    return (
                      <div
                        key={day.dateISO}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#183D2B]/10 bg-[#FAF7F0] px-3.5 py-2.5 text-sm"
                      >
                        <div>
                          <span className="font-semibold text-[#183D2B]">{day.dayLabel}</span>
                          {day.sunshineHours !== null && (
                            <p className="text-sm text-[#183D2B]/75 font-mono">
                              ☀ {day.sunshineHours} {isHi ? 'घं' : 'h'}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 font-mono tabular-nums">
                          <span
                            className={`px-2 py-0.5 rounded font-bold ${
                              isRisk
                                ? 'bg-[#E8A72E]/35 text-[#183D2B]'
                                : 'bg-[#183D2B]/10 text-[#183D2B]'
                            }`}
                          >
                            {day.minTempC}°C
                          </span>
                          <span className="text-[#183D2B]/70">/ {day.maxTempC}°C</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
