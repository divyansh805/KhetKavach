import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  ExternalLink,
  Moon,
  RefreshCw,
  Send,
  ShieldAlert,
  Square,
  Volume2,
} from 'lucide-react';
import { useFarmContext } from '../context/FarmContext';
import { t, translateFrostCategory, UI_COPY } from '../i18n/translations';
import { requestPollyVoiceBriefing, sendTelegramBriefing } from '../services/sachetService';

export const TonightsWeatherBriefing: React.FC = () => {
  const {
    language,
    isProfileEmpty,
    isDemoMode,
    farmProfile,
    latestPlan,
    selectedWeatherLocation,
    liveWeather,
    weatherState,
    weatherLoading,
    frostAssessment,
    sachetResponse,
    sachetLoading,
    refreshSachet,
  } = useFarmContext();
  const isHi = language === 'hi';

  const weatherProvenanceLabel =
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

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceModeLabel, setVoiceModeLabel] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [telegramOpen, setTelegramOpen] = useState(false);
  const [telegramChatId, setTelegramChatId] = useState('');
  const [telegramSending, setTelegramSending] = useState(false);
  const [telegramResult, setTelegramResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const shortages = (latestPlan?.resourceGaps || []).filter(
    (g) => g.status === 'Shortage' && g.shortage > 0
  );
  const topActions = (latestPlan?.prioritySequence || []).slice(0, 3);

  const buildBriefingScript = (): string => {
    const locName =
      farmProfile.location.district || selectedWeatherLocation?.name || (isHi ? 'आपका खेत' : 'your farm');
    const minStr = frostAssessment ? `${frostAssessment.expectedMinTempC}°C` : 'low winter';
    const hourStr = frostAssessment ? frostAssessment.coldestHourLabel : 'early morning';
    const riskStr = frostAssessment
      ? translateFrostCategory(frostAssessment.category, language)
      : isHi
      ? 'सामान्य सर्दी'
      : 'Normal Winter';

    const actionLines =
      topActions.length > 0
        ? topActions
            .map((a, idx) => `${idx + 1}. ${t(a.title, language)}: ${t(a.instruction, language)}`)
            .join(' ')
        : isHi
        ? 'कृपया अपनी फसल और पशुधन का विवरण खेत प्रोफ़ाइल में जोड़ें।'
        : 'Add your crops and livestock in Farm Profile for personalized priority steps.';

    if (isHi) {
      return `खेतकवच आज रात की मौसम जानकारी (${locName})। आज रात संभावित न्यूनतम तापमान ${minStr} है, सबसे अधिक ठंड लगभग ${hourStr} बजे रहेगी। शीत स्थिति: ${riskStr}। मुख्य सुरक्षा कदम: ${actionLines}`;
    }
    return `KhetKavach Tonight's Farm Weather Briefing for ${locName}. Expected overnight minimum temperature is ${minStr}, coldest around ${hourStr}. Risk status: ${riskStr}. Priority actions: ${actionLines}`;
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const handlePlayBriefing = async () => {
    if (isSpeaking) {
      stopAudio();
      return;
    }

    const script = buildBriefingScript();
    setIsSpeaking(true);
    setVoiceModeLabel(isHi ? 'ऑडियो तैयार हो रहा है...' : 'Preparing briefing audio...');

    const pollyRes = isDemoMode
      ? { mode: 'browser-fallback' as const }
      : await requestPollyVoiceBriefing({
          text: script,
          language,
        });

    if (pollyRes.mode === 'aws-polly' && pollyRes.audioBase64) {
      try {
        const audio = new Audio(
          `data:${pollyRes.contentType || 'audio/mpeg'};base64,${pollyRes.audioBase64}`
        );
        audioRef.current = audio;
        setVoiceModeLabel('Amazon Polly');
        audio.onended = () => setIsSpeaking(false);
        audio.onerror = () => setIsSpeaking(false);
        await audio.play();
        return;
      } catch {
        // fallback cleanly to browser speech below
      }
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(script);
      utter.lang = isHi ? 'hi-IN' : 'en-IN';
      utter.rate = 0.95;
      const voices = window.speechSynthesis.getVoices();
      const matched =
        voices.find((v) => v.lang.toLowerCase() === utter.lang.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(isHi ? 'hi' : 'en'));
      if (matched) utter.voice = matched;
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => {
        setIsSpeaking(false);
        setVoiceModeLabel(
          isHi
            ? 'इस ब्राउज़र में आवाज़ उपलब्ध नहीं है; सभी कदम नीचे दिए गए हैं।'
            : 'Browser speech unavailable here; all steps remain visible below.'
        );
      };
      setVoiceModeLabel(
        isHi ? 'ब्राउज़र हिन्दी/अंग्रेज़ी आवाज़ (स्थानीय)' : 'Browser Speech Playback (Local)'
      );
      window.speechSynthesis.speak(utter);
    } else {
      setIsSpeaking(false);
      setVoiceModeLabel(
        isHi ? 'ऑडियो उपलब्ध नहीं; पाठ सारांश देखें।' : 'Audio playback unsupported in this browser.'
      );
    }
  };

  const handleSendTelegram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!telegramChatId.trim()) return;
    if (isDemoMode) {
      setTelegramResult({
        ok: false,
        message: isHi
          ? 'डेमो मोड में वास्तविक टेलीग्राम संदेश नहीं भेजा जाता। अपने वास्तविक खेत खाते से भेजें।'
          : 'Demo Mode does not dispatch real Telegram messages. Exit Demo Mode to send alerts.',
      });
      return;
    }
    setTelegramSending(true);
    setTelegramResult(null);
    const res = await sendTelegramBriefing({
      chatId: telegramChatId.trim(),
      messageText: buildBriefingScript(),
    });
    setTelegramResult({ ok: res.delivered, message: res.message });
    setTelegramSending(false);
  };

  return (
    <section
      aria-labelledby="night-briefing-heading"
      className="rounded-2xl border border-[#183D2B]/18 bg-[#183D2B] text-[#F5F0E6] p-5 sm:p-6 space-y-5 shadow-md"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#F5F0E6]/15 pb-4">
        <div>
          <div className="inline-flex items-center gap-2 text-sm font-bold text-[#E8A72E]">
            <Moon className="w-4 h-4" aria-hidden="true" />
            <span>
              {selectedWeatherLocation
                ? `${selectedWeatherLocation.name}, ${selectedWeatherLocation.state}`
                : isHi
                ? 'स्थान चुनें'
                : 'Select a location'}
            </span>
          </div>
          <h3 id="night-briefing-heading" className="mt-1 font-display text-xl sm:text-2xl font-bold">
            {t(UI_COPY.briefing.title, language)}
          </h3>
          <p className="mt-1 text-sm sm:text-base text-[#F5F0E6]/85 max-w-2xl">
            {t(UI_COPY.briefing.subtitle, language)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handlePlayBriefing}
            className={`min-h-[44px] inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm sm:text-base font-bold transition-colors whitespace-nowrap ${
              isSpeaking
                ? 'bg-[#F5F0E6] text-[#183D2B]'
                : 'bg-[#E8A72E] text-[#183D2B] hover:bg-[#E8A72E]/90'
            }`}
          >
            {isSpeaking ? (
              <>
                <Square className="w-4 h-4" aria-hidden="true" />
                <span>{t(UI_COPY.briefing.stopBtn, language)}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-5 h-5" aria-hidden="true" />
                <span>{t(UI_COPY.briefing.listenBtn, language)}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setTelegramOpen((o) => !o)}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#F5F0E6]/30 bg-[#F5F0E6]/10 px-4 py-2 text-sm font-semibold text-[#F5F0E6] hover:border-[#E8A72E] whitespace-nowrap"
          >
            <Send className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
            <span>{t(UI_COPY.briefing.telegramBtn, language)}</span>
          </button>
        </div>
      </div>

      {voiceModeLabel && (
        <div className="rounded-lg border border-[#F5F0E6]/20 bg-[#F5F0E6]/10 px-4 py-2.5 text-sm text-[#E8A72E]">
          {voiceModeLabel}
        </div>
      )}

      {telegramOpen && (
        <form
          onSubmit={handleSendTelegram}
          className="rounded-xl border border-[#E8A72E]/45 bg-[#F5F0E6]/10 p-4 space-y-3"
        >
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={telegramChatId}
              onChange={(e) => setTelegramChatId(e.target.value)}
              placeholder={
                isHi
                  ? 'टेलीग्राम Chat ID दर्ज करें (उदा. 123456789)'
                  : 'Enter Telegram Chat ID (e.g. 123456789)'
              }
              className="flex-1 min-h-[44px] rounded-lg border border-[#F5F0E6]/30 bg-[#183D2B] px-3.5 py-2 text-base text-[#F5F0E6] placeholder:text-[#F5F0E6]/55 focus:border-[#E8A72E] focus:outline-none"
            />
            <button
              type="submit"
              disabled={telegramSending || !telegramChatId.trim()}
              className="min-h-[44px] rounded-lg bg-[#E8A72E] px-5 py-2 text-base font-bold text-[#183D2B] disabled:opacity-50 whitespace-nowrap"
            >
              {telegramSending
                ? isHi
                  ? 'भेजा जा रहा है...'
                  : 'Sending...'
                : isHi
                ? 'अलर्ट भेजें'
                : 'Dispatch Alert'}
            </button>
          </div>
          {telegramResult && (
            <p className="text-sm text-[#F5F0E6]/95 flex items-center gap-2">
              {telegramResult.ok ? (
                <CheckCircle2 className="w-4 h-4 text-[#E8A72E] shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-[#E8A72E] shrink-0" aria-hidden="true" />
              )}
              <span>{telegramResult.message}</span>
            </p>
          )}
        </form>
      )}

      {/* 3-Column Briefing Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 rounded-xl border border-[#F5F0E6]/15 bg-[#F5F0E6]/8 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-[#E8A72E]">
              {isHi ? '1. रात का मौसम पूर्वानुमान' : '1. Open-Meteo Overnight Outlook'}
            </p>
            <span className="rounded bg-[#F5F0E6]/15 px-2 py-0.5 text-xs font-semibold text-[#E8A72E]">
              {weatherProvenanceLabel}
            </span>
          </div>
          {frostAssessment ? (
            <>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono tabular-nums text-3xl font-bold">
                  {frostAssessment.expectedMinTempC}°C
                </span>
                <span className="text-sm font-bold text-[#E8A72E]">
                  {translateFrostCategory(frostAssessment.category, language)}
                </span>
              </div>
              <p className="text-sm text-[#F5F0E6]/85 font-mono tabular-nums">
                {t(UI_COPY.weather.coldestHour, language)}: {frostAssessment.coldestHourLabel}
                {liveWeather?.fetchedAt &&
                  ` · ${new Date(liveWeather.fetchedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`}
              </p>
              <p className="text-sm leading-relaxed text-[#F5F0E6]/90">
                {t(frostAssessment.preNightWindowHint, language)}
              </p>
            </>
          ) : weatherLoading ? (
            <p className="text-sm text-[#F5F0E6]/80">
              {t(UI_COPY.weather.loading, language)}
            </p>
          ) : (
            <p className="text-sm text-[#F5F0E6]/85">
              {!selectedWeatherLocation
                ? isHi
                  ? 'वास्तविक मौसम देखने के लिए पहले जिला या स्थान चुनें।'
                  : 'Select a district or location to load real weather data.'
                : isHi
                ? 'मौसम की जानकारी अभी उपलब्ध नहीं है।'
                : 'Weather information is currently unavailable.'}
            </p>
          )}
        </div>

        <div className="lg:col-span-4 rounded-xl border border-[#F5F0E6]/15 bg-[#F5F0E6]/8 p-4 space-y-2.5">
          <p className="text-sm font-bold text-[#E8A72E]">
            {isHi ? '2. मुख्य कार्य और कमी' : '2. Priority Actions & Shortages'}
          </p>
          {isProfileEmpty || topActions.length === 0 ? (
            <p className="text-sm leading-relaxed text-[#F5F0E6]/85">
              {isHi
                ? 'व्यक्तिगत सुरक्षा क्रम और संसाधन कमी देखने के लिए खेत प्रोफ़ाइल में अपनी फसल और पशुधन जोड़ें।'
                : 'Add crops and livestock in Farm Profile to see prioritized protection steps and shortages.'}
            </p>
          ) : (
            <div className="space-y-2">
              {topActions.map((step) => (
                <div key={step.id} className="text-sm border-b border-[#F5F0E6]/10 pb-2 last:border-none">
                  <p className="font-semibold text-[#F5F0E6]">
                    {step.order}. {t(step.title, language)}
                  </p>
                </div>
              ))}
              <div className="pt-1 text-sm">
                <span className="font-bold text-[#E8A72E]">
                  {isHi ? 'मुख्य कमी:' : 'Active Shortages:'}{' '}
                </span>
                {shortages.length === 0
                  ? isHi
                    ? 'कोई कमी नहीं'
                    : 'None'
                  : shortages
                      .map(
                        (s) =>
                          `${s.shortage} ${t(s.unit, language)} ${t(s.label, language).split(' (')[0]}`
                      )
                      .join(', ')}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 rounded-xl border border-[#F5F0E6]/15 bg-[#F5F0E6]/8 p-4 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-[#E8A72E] inline-flex items-center gap-1.5">
                <BellRing className="w-4 h-4" aria-hidden="true" />
                <span>{t(UI_COPY.briefing.officialAlertTitle, language)}</span>
              </p>
              <button
                type="button"
                onClick={refreshSachet}
                disabled={sachetLoading}
                aria-label="Refresh NDMA Sachet status"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg hover:bg-[#F5F0E6]/10 text-[#F5F0E6]/80"
              >
                <RefreshCw
                  className={`w-4 h-4 ${sachetLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            {sachetResponse?.status === 'verified_alerts' && sachetResponse.alerts.length > 0 ? (
              <ul className="space-y-2 text-sm">
                {sachetResponse.alerts.slice(0, 2).map((al) => (
                  <li key={al.id} className="rounded-lg bg-[#E8A72E] text-[#183D2B] p-3 font-medium">
                    <div className="flex items-center gap-1.5 font-bold">
                      <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{al.title}</span>
                    </div>
                    <p className="mt-1 text-sm opacity-90 line-clamp-2">{al.summary}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm leading-relaxed text-[#F5F0E6]/85">
                {sachetResponse
                  ? t(sachetResponse.note, language)
                  : isHi
                  ? 'आधिकारिक NDMA Sachet स्थिति जांची जा रही है...'
                  : 'Checking official NDMA Sachet feed...'}
              </p>
            )}
          </div>

          <a
            href={sachetResponse?.officialPortalUrl || 'https://sachet.ndma.gov.in/'}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-bold text-[#E8A72E] hover:underline pt-1"
          >
            <span>{t(UI_COPY.briefing.openSachetPortal, language)}</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Transparency Distinction Bar */}
      <p className="text-sm leading-relaxed text-[#F5F0E6]/80 border-t border-[#F5F0E6]/12 pt-3">
        {t(UI_COPY.briefing.distinctionNote, language)}
      </p>
    </section>
  );
};
