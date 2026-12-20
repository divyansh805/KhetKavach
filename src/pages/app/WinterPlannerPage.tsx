import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkPlus,
  Camera,
  CheckCircle2,
  ClipboardEdit,
  CloudSnow,
  Handshake,
  Info,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  Sun,
  ThermometerSnowflake,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FarmSetupForm } from '../../components/FarmSetupForm';
import { MorningAfterCheck } from '../../components/MorningAfterCheck';
import { ScarcitySliderPanel } from '../../components/ScarcitySliderPanel';
import { TonightsWeatherBriefing } from '../../components/TonightsWeatherBriefing';
import { WeatherIntelligencePanel } from '../../components/WeatherIntelligencePanel';
import { WinterPlanView } from '../../components/WinterPlanView';
import { useFarmContext } from '../../context/FarmContext';
import { translateDistrictLabel, translateStateLabel } from '../../data/indianDistricts';
import { localizeDemoLabel } from '../../data/villageSupportData';
import { FARMER_PROBLEM_OPTIONS, WINTER_CONDITION_OPTIONS } from '../../engine/ruleLibrary';
import { generateDeterministicWinterPlan } from '../../engine/winterRulesEngine';
import { t, translateFrostCategory, translateRiskLabel, UI_COPY } from '../../i18n/translations';
import type {
  ActionCompletionStatus,
  FarmerProblemKey,
  FarmerProblemReport,
  FarmResources,
  WinterCondition,
} from '../../types/khetkavach';

type PlannerStage = 'farm' | 'weather' | 'problem' | 'plan';

export const WinterPlannerPage: React.FC = () => {
  const {
    farmProfile,
    isProfileEmpty,
    isDemoMode,
    enterDemoMode,
    latestPlan,
    language,
    setLanguage,
    saveFarmProfile,
    saveCurrentPlan,
    actionStatuses,
    setActionStatus,
    morningObservations,
    liveWeather,
    weatherState,
    frostAssessment,
    selectedWeatherLocation,
  } = useFarmContext();
  const isHi = language === 'hi';

  const [stage, setStage] = useState<PlannerStage>(() => (isProfileEmpty ? 'farm' : 'plan'));
  const [simResources, setSimResources] = useState<FarmResources>(farmProfile.resources);
  const [showSimulator, setShowSimulator] = useState(false);
  const [planTitle, setPlanTitle] = useState('');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState(false);

  // Stage 3: Farmer Problem Reporting state
  const [selectedProblems, setSelectedProblems] = useState<FarmerProblemKey[]>(
    () => farmProfile.problemReport?.problems ?? []
  );
  const [otherProblemText, setOtherProblemText] = useState(
    () => farmProfile.problemReport?.otherProblemText ?? ''
  );
  const [problemNotes, setProblemNotes] = useState(
    () => farmProfile.problemReport?.notes ?? ''
  );
  const [photoName, setPhotoName] = useState<string | undefined>(
    () => farmProfile.problemReport?.photoName
  );
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(
    () => farmProfile.problemReport?.photoDataUrl
  );
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [ttsSupported, setTtsSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  useEffect(() => {
    setSimResources(farmProfile.resources);
    if (farmProfile.problemReport) {
      setSelectedProblems(farmProfile.problemReport.problems);
      setOtherProblemText(farmProfile.problemReport.otherProblemText ?? '');
      setProblemNotes(farmProfile.problemReport.notes ?? '');
      setPhotoName(farmProfile.problemReport.photoName);
      setPhotoDataUrl(farmProfile.problemReport.photoDataUrl);
    }
  }, [farmProfile]);

  useEffect(() => {
    if (!isProfileEmpty && stage === 'farm' && latestPlan && !planTitle) {
      // keep user choice if they clicked Edit Farm
    }
  }, [isProfileEmpty, latestPlan, stage, planTitle]);

  useEffect(() => {
    setTtsSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const weatherContextObj = useMemo(() => {
    if (!liveWeather || !frostAssessment) return undefined;
    return {
      placeName: selectedWeatherLocation?.name || liveWeather.location.name,
      expectedMinTempC: frostAssessment.expectedMinTempC,
      coldestHourLabel: frostAssessment.coldestHourLabel,
      windSpeedKmh: liveWeather.windSpeedKmh,
      humidityPct: liveWeather.currentHumidityPct,
      cloudCoverPct: liveWeather.currentCloudCoverPct,
      sunshineHours: liveWeather.todaySunshineHours,
    };
  }, [liveWeather, frostAssessment, selectedWeatherLocation?.name]);

  const activeBaselinePlan = useMemo(() => {
    if (isProfileEmpty) return null;
    if (latestPlan && latestPlan.winterCondition === farmProfile.winterCondition) {
      return latestPlan;
    }
    return generateDeterministicWinterPlan(farmProfile, {
      engineMode: 'local',
      isDemo: isDemoMode,
      weatherContext: weatherContextObj,
      latestObservation: morningObservations[0] ?? null,
    });
  }, [farmProfile, isProfileEmpty, isDemoMode, latestPlan, weatherContextObj, morningObservations]);

  const isSimulatedDiff = useMemo(() => {
    return (Object.keys(farmProfile.resources) as Array<keyof FarmResources>).some(
      (k) => farmProfile.resources[k] !== simResources[k]
    );
  }, [farmProfile.resources, simResources]);

  const simulatedPlan = useMemo(() => {
    if (isProfileEmpty) return null;
    if (!isSimulatedDiff && activeBaselinePlan) return activeBaselinePlan;
    return generateDeterministicWinterPlan(farmProfile, {
      engineMode: activeBaselinePlan?.engineMode ?? 'local',
      isDemo: isDemoMode || isSimulatedDiff,
      resourceOverride: simResources,
      weatherContext: weatherContextObj,
      latestObservation: morningObservations[0] ?? null,
    });
  }, [
    farmProfile,
    isProfileEmpty,
    isDemoMode,
    isSimulatedDiff,
    simResources,
    activeBaselinePlan,
    weatherContextObj,
    morningObservations,
  ]);

  const handleToggleProblem = (key: FarmerProblemKey) => {
    setSelectedProblems((prev) => {
      if (key === 'none_currently') {
        return prev.includes('none_currently') ? [] : ['none_currently'];
      }
      const withoutNone = prev.filter((p) => p !== 'none_currently');
      return withoutNone.includes(key)
        ? withoutNone.filter((p) => p !== key)
        : [...withoutNone, key];
    });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      setPhotoError(
        isHi
          ? 'कृपया 2.5 MB से छोटी फोटो चुनें।'
          : 'Please choose an image smaller than 2.5 MB.'
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoName(file.name);
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProblemsAndGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProfileEmpty) {
      setStage('farm');
      return;
    }
    setRegenerating(true);
    try {
      const report: FarmerProblemReport = {
        problems: selectedProblems,
        otherProblemText: selectedProblems.includes('other') ? otherProblemText.trim() : undefined,
        notes: problemNotes.trim() || undefined,
        photoName,
        photoDataUrl,
        reportedAt: new Date().toISOString(),
      };
      await saveFarmProfile({ ...farmProfile, problemReport: report });
      setStage('plan');
    } finally {
      setRegenerating(false);
    }
  };

  const handleToggleVoiceAlert = () => {
    if (!simulatedPlan) return;
    if (!ttsSupported) {
      setVoiceNotice(
        isHi
          ? 'इस ब्राउज़र में आवाज सुविधा उपलब्ध नहीं है। सभी निर्देश नीचे पाठ में उपलब्ध हैं।'
          : 'Browser speech synthesis is unavailable here. All verified steps remain visible below.'
      );
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const spokenText = simulatedPlan.prioritySequence
      .map(
        (step) =>
          `${isHi ? `कदम ${step.order}` : `Step ${step.order}`}: ${t(step.title, language)}. ${t(
            step.instruction,
            language
          )}`
      )
      .join(' ');

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = isHi ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const matchVoice =
      voices.find((v) => v.lang.toLowerCase() === utterance.lang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(isHi ? 'hi' : 'en'));
    if (matchVoice) utterance.voice = matchVoice;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => {
      setIsSpeaking(false);
      setVoiceNotice(
        isHi
          ? 'आवाज चलाने में समस्या आई। कृपया नीचे दिए गए निर्देश पढ़ें।'
          : 'Audio playback unavailable on this browser; text instructions remain ready below.'
      );
    };
    setVoiceNotice(null);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleConditionSwitch = async (nextCond: WinterCondition) => {
    setRegenerating(true);
    try {
      await saveFarmProfile({ ...farmProfile, winterCondition: nextCond });
      setSaveMessage(null);
    } finally {
      setRegenerating(false);
    }
  };

  const handleApplySimulated = async (nextRes: FarmResources) => {
    setRegenerating(true);
    try {
      await saveFarmProfile({ ...farmProfile, resources: nextRes, inventoryMeta: undefined });
      setSaveMessage(
        isHi
          ? 'संसाधन प्रोफ़ाइल में सहेजे गए और योजना अपडेट हुई।'
          : 'Simulated inventory saved to Farm Profile and plan updated.'
      );
    } finally {
      setRegenerating(false);
    }
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simulatedPlan) return;
    const defaultTitle = `${
      farmProfile.location.district
        ? translateDistrictLabel(farmProfile.location.district, language)
        : isHi
        ? 'मेरा खेत'
        : 'My Farm'
    } — ${new Date().toLocaleDateString()}`;
    await saveCurrentPlan(planTitle.trim() || defaultTitle, simulatedPlan);
    setPlanTitle('');
    setSaveMessage(
      isHi
        ? 'योजना कार्य इतिहास में सहेजी गई।'
        : 'Protection plan saved to Activity History.'
    );
  };

  const stageItems: Array<{ id: PlannerStage; num: string; hi: string; en: string }> = [
    { id: 'farm', num: '1', hi: 'खेत व संसाधन', en: 'Farm & Resources' },
    { id: 'weather', num: '2', hi: 'स्थानीय मौसम', en: 'Local Weather' },
    { id: 'problem', num: '3', hi: 'समस्या बताएं', en: 'Report Problem' },
    { id: 'plan', num: '4', hi: 'शीत सुरक्षा योजना', en: 'Winter Plan' },
  ];

  const hasShortage = simulatedPlan
    ? simulatedPlan.resourceGaps.some((g) => g.status === 'Shortage')
    : false;

  const topImmediateAction = simulatedPlan?.prioritySequence[0] ?? null;
  const topActionStatus: ActionCompletionStatus = topImmediateAction
    ? actionStatuses[topImmediateAction.id] ?? 'not_started'
    : 'not_started';

  const localizedDistrict = farmProfile.location.district
    ? translateDistrictLabel(farmProfile.location.district, language)
    : '';
  const localizedState = farmProfile.location.state
    ? translateStateLabel(farmProfile.location.state, language)
    : '';

  return (
    <div className="space-y-6">
      {/* Compact Horizontal 4-Stage Planner Navigation Bar */}
      <nav
        aria-label={isHi ? 'शीत तैयारी चरण' : 'Winter Planner Stages'}
        className="flex items-center gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-4 sm:overflow-visible"
      >
        {stageItems.map((item) => {
          const active = stage === item.id;
          const isPlanLocked = item.id === 'plan' && isProfileEmpty;
          return (
            <button
              key={item.id}
              type="button"
              disabled={isPlanLocked}
              aria-current={active ? 'step' : undefined}
              onClick={() => setStage(item.id)}
              className={`min-h-[44px] shrink-0 sm:shrink rounded-xl border px-3 py-2 text-left flex items-center gap-2 transition-colors whitespace-nowrap ${
                active
                  ? 'border-[#183D2B] bg-[#183D2B] text-[#F5F0E6] shadow-xs'
                  : isPlanLocked
                  ? 'border-[#183D2B]/12 bg-[#FAF7F0]/60 text-[#183D2B]/45 cursor-not-allowed'
                  : 'border-[#183D2B]/20 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E]'
              }`}
            >
              <span
                className={`h-6 w-6 rounded-full inline-flex items-center justify-center text-xs font-mono font-bold shrink-0 ${
                  active ? 'bg-[#E8A72E] text-[#183D2B]' : 'bg-[#183D2B]/12 text-[#183D2B]'
                }`}
              >
                {item.num}
              </span>
              <span className="text-sm font-bold leading-snug">{isHi ? item.hi : item.en}</span>
            </button>
          );
        })}
      </nav>

      {/* ==================== STAGE 1: FARM & RESOURCES SETUP ==================== */}
      {stage === 'farm' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#183D2B]">
                {isHi
                  ? 'चरण 1: खेत, फसलें और संसाधन विवरण'
                  : 'Step 1: Farm Crops, Livestock & Resources'}
              </h2>
              <p className="mt-1 text-base text-[#183D2B]/80">
                {isHi
                  ? 'सही सामग्री मात्रा और फसल अवस्था चुनने से आज रात की सटीक सुरक्षा योजना बनती है।'
                  : 'Enter real quantities and growth stages so KhetKavach calculates accurate stock gaps.'}
              </p>
            </div>
            {!isDemoMode && (
              <button
                type="button"
                onClick={() => {
                  enterDemoMode();
                  setStage('weather');
                }}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#E8A72E] bg-[#F5F0E6] px-4 py-2.5 text-sm font-bold text-[#183D2B] hover:bg-[#E8A72E]/20 shrink-0"
              >
                <Sparkles className="w-4 h-4 text-[#183D2B]" aria-hidden="true" />
                <span>{t(UI_COPY.overview.loadSampleCta, language)}</span>
              </button>
            )}
          </div>

          <FarmSetupForm
            compactMode
            onSavedSuccess={() => setStage('weather')}
            submitLabelHi="सहेजें व मौसम देखें →"
            submitLabelEn="Save & Check Local Weather →"
          />
        </div>
      )}

      {/* ==================== STAGE 2: LOCAL WEATHER & SUNSHINE ==================== */}
      {stage === 'weather' && (
        <div className="space-y-6">
          <WeatherIntelligencePanel />
          <TonightsWeatherBriefing />

          <div className="rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-xl font-bold text-[#183D2B]">
                {isHi
                  ? 'अगला कदम: खेत की समस्या बताएं या सीधे योजना देखें'
                  : 'Next Step: Report Any Farm Issue or Open Plan'}
              </h3>
              <p className="mt-1 text-base text-[#183D2B]/80">
                {isHi
                  ? 'मौसम और धूप देखने के बाद खेत की वर्तमान समस्या चुनें या सीधे सुरक्षा योजना खोलें।'
                  : 'After checking weather and sunlight, report any observed issues or jump straight to your plan.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setStage('farm')}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#183D2B]/25 bg-[#F5F0E6] px-4 py-2.5 text-base font-semibold text-[#183D2B]"
              >
                {isHi ? '← खेत बदलें' : '← Edit Farm'}
              </button>
              <button
                type="button"
                onClick={() => setStage('problem')}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#183D2B] px-5 py-2.5 text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C]"
              >
                <span>{isHi ? 'आगे बढ़ें: समस्या बताएं' : 'Continue: Report Problem'}</span>
                <ArrowRight className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STAGE 3: PROBLEM REPORTING ==================== */}
      {stage === 'problem' && (
        <form onSubmit={handleSaveProblemsAndGenerate} className="space-y-6">
          <div className="rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-6 space-y-5">
            <div className="border-b border-[#183D2B]/12 pb-4">
              <h2 className="font-display text-2xl font-bold text-[#183D2B]">
                {isHi
                  ? 'चरण 3: वर्तमान शीत समस्या बताएं (वैकल्पिक)'
                  : 'Step 3: Report Current Winter Problems (Optional)'}
              </h2>
              <p className="mt-1 text-base text-[#183D2B]/80">
                {isHi
                  ? 'जो समस्याएं अभी दिख रही हैं उन्हें चुनें ताकि आपकी योजना में उन्हें सबसे ऊपर प्राथमिकता दी जा सके।'
                  : 'Select any cold, frost, fodder, or shelter concerns you currently observe so tonight’s plan prioritizes them.'}
              </p>
            </div>

            {isProfileEmpty && (
              <div className="rounded-xl border border-[#E8A72E] bg-[#E8A72E]/18 p-4 flex flex-wrap items-center justify-between gap-3 text-base text-[#183D2B]">
                <span>
                  {isHi
                    ? 'पहले चरण 1 में कम से कम 1 फसल या पशुधन जोड़ें ताकि योजना बन सके।'
                    : 'Please add at least one crop or livestock group in Step 1 before generating a plan.'}
                </span>
                <button
                  type="button"
                  onClick={() => setStage('farm')}
                  className="min-h-[44px] rounded-lg bg-[#183D2B] px-4 py-2 text-base font-semibold text-[#F5F0E6]"
                >
                  {isHi ? 'चरण 1 खोलें' : 'Go to Step 1'}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {FARMER_PROBLEM_OPTIONS.map((opt) => {
                const checked = selectedProblems.includes(opt.key);
                return (
                  <label
                    key={opt.key}
                    className={`min-h-[52px] rounded-xl border p-4 flex items-center gap-3 cursor-pointer text-base font-semibold transition-colors ${
                      checked
                        ? 'border-[#183D2B] bg-[#183D2B] text-[#F5F0E6]'
                        : 'border-[#183D2B]/20 bg-[#F5F0E6] text-[#183D2B] hover:border-[#E8A72E]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleProblem(opt.key)}
                      className="h-5 w-5 accent-[#E8A72E] shrink-0"
                    />
                    <span>{isHi ? opt.hi : opt.en}</span>
                  </label>
                );
              })}
            </div>

            {selectedProblems.includes('other') && (
              <div>
                <label htmlFor="other-problem-input" className="block text-base font-bold text-[#183D2B]">
                  {isHi ? 'अन्य समस्या का विवरण लिखें' : 'Describe your other issue'}
                </label>
                <input
                  id="other-problem-input"
                  type="text"
                  value={otherProblemText}
                  onChange={(e) => setOtherProblemText(e.target.value)}
                  placeholder={
                    isHi ? 'उदा. पाला व तेज हवा से नर्सरी का ढांचा हिल रहा है' : 'e.g. cold draft lifting nursery sheet'
                  }
                  className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-4 py-2.5 text-base text-[#183D2B]"
                />
              </div>
            )}

            <div>
              <label htmlFor="problem-notes" className="block text-base font-bold text-[#183D2B]">
                {isHi ? 'अतिरिक्त विवरण / अवलोकन (वैकल्पिक)' : 'Additional Observations (Optional)'}
              </label>
              <textarea
                id="problem-notes"
                rows={2}
                value={problemNotes}
                onChange={(e) => setProblemNotes(e.target.value)}
                placeholder={
                  isHi
                    ? 'उदा. उत्तरी मेड़ पर अधिक ओस दिख रही है या बछड़े का बिछावन गीला हो गया है'
                    : 'e.g. Heavy dew along north border or calf corner floor feels damp'
                }
                className="mt-1.5 w-full rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-4 py-3 text-base text-[#183D2B]"
              />
            </div>

            {/* Optional Local Photo Upload with Explicit Non-Diagnosis Boundary */}
            <div className="rounded-xl border border-[#183D2B]/15 bg-[#F5F0E6] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Camera className="w-5 h-5 text-[#E8A72E] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-base font-bold text-[#183D2B]">
                      {isHi
                        ? 'फोटो जोड़ें — केवल आपके रिकॉर्ड हेतु (वैकल्पिक)'
                        : 'Attach Local Photo — Personal Record Only (Optional)'}
                    </p>
                    <p className="mt-1 text-sm text-[#183D2B]/80">
                      {isHi
                        ? 'स्पष्ट सूचना: यह फोटो केवल आपके व्यक्तिगत रिकॉर्ड या स्थानीय कृषि विज्ञान केंद्र विशेषज्ञ को दिखाने हेतु है — खेतकवच द्वारा फोटो से कोई स्वचालित रोग परीक्षण नहीं किया जाता।'
                        : 'Important boundary: attached photos stay locally as visual notes for you or a KVK advisor. KhetKavach does NOT perform AI or scientific disease diagnosis from images.'}
                    </p>
                  </div>
                </div>
                <label className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#183D2B]/25 bg-[#FAF7F0] px-4 py-2 text-sm font-semibold text-[#183D2B] hover:border-[#E8A72E] cursor-pointer">
                  <span>{photoDataUrl ? (isHi ? 'फोटो बदलें' : 'Change Photo') : isHi ? 'फोटो चुनें' : 'Attach Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              {photoError && <p className="text-sm text-[#183D2B] font-semibold">{photoError}</p>}

              {photoDataUrl && (
                <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#183D2B]/10">
                  <img
                    src={photoDataUrl}
                    alt={photoName || 'Farmer winter observation photo'}
                    className="h-24 w-32 object-cover rounded-lg border border-[#183D2B]/20"
                  />
                  <div className="space-y-1.5 text-sm">
                    <p className="font-semibold text-[#183D2B]">{photoName || 'Observation photo'}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoDataUrl(undefined);
                        setPhotoName(undefined);
                      }}
                      className="min-h-[44px] inline-flex items-center gap-1.5 text-[#183D2B]/85 hover:text-[#183D2B] underline"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>{isHi ? 'फोटो हटाएं' : 'Remove photo'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStage('weather')}
                className="min-h-[48px] rounded-xl border border-[#183D2B]/25 bg-[#F5F0E6] px-5 py-2.5 text-base font-semibold text-[#183D2B]"
              >
                {isHi ? '← पिछला: स्थानीय मौसम' : '← Back: Local Weather'}
              </button>

              <button
                type="submit"
                disabled={regenerating || isProfileEmpty}
                className="min-h-[50px] inline-flex items-center gap-2 rounded-xl bg-[#183D2B] px-6 py-3 text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C] disabled:opacity-50"
              >
                <ShieldCheck className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
                <span>
                  {regenerating
                    ? isHi
                      ? 'योजना बन रही है...'
                      : 'Building Plan...'
                    : isHi
                    ? 'मेरी शीत सुरक्षा योजना बनाएं →'
                    : 'Generate My Winter Protection Plan →'}
                </span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* ==================== STAGE 4: COMPLETE INTEGRATED PLAN (WINTER PLAN FIRST) ==================== */}
      {stage === 'plan' && !isProfileEmpty && activeBaselinePlan && simulatedPlan && (
        <div className="space-y-8">
          {/* 1. CONCISE HEADER BAR WITH LOCATION, RISK/TEMP/SUNSHINE CHIPS & QUICK ACTIONS */}
          <div className="rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-5 sm:p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-2">
                <p className="text-sm font-bold text-[#183D2B]/75">
                  {farmProfile.location.village
                    ? `${localizeDemoLabel(farmProfile.location.village, language)}, `
                    : ''}
                  {localizedDistrict}
                  {localizedState ? `, ${localizedState}` : ''}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#183D2B] leading-tight">
                  {t(UI_COPY.features.f1.title, language)}
                </h2>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#183D2B] px-3 py-1.5 text-sm font-bold text-[#F5F0E6]">
                    <ShieldCheck className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                    <span>
                      {isHi ? 'संवेदनशीलता जोखिम:' : 'Vulnerability Risk:'}{' '}
                      {translateRiskLabel(simulatedPlan.overallRiskLevel, language)}
                    </span>
                  </span>

                  {weatherState !== 'unavailable' && frostAssessment && liveWeather ? (
                    <>
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5F0E6] border border-[#183D2B]/20 px-3 py-1.5 text-sm font-bold text-[#183D2B] font-mono tabular-nums">
                        <ThermometerSnowflake className="w-4 h-4 text-[#183D2B]" aria-hidden="true" />
                        <span>
                          {isHi ? 'पाला पूर्वानुमान जोखिम:' : 'Frost Risk:'}{' '}
                          {translateFrostCategory(frostAssessment.category, language)} (
                          {frostAssessment.expectedMinTempC}°C)
                        </span>
                      </span>
                      {liveWeather.todaySunshineHours !== null && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8A72E]/25 border border-[#E8A72E]/60 px-3 py-1.5 text-sm font-bold text-[#183D2B] font-mono tabular-nums">
                          <Sun className="w-4 h-4 text-[#183D2B]" aria-hidden="true" />
                          <span>
                            {isHi ? 'आज धूप:' : 'Sun Today:'} {liveWeather.todaySunshineHours}{' '}
                            {isHi ? 'घंटे' : 'hrs'}
                          </span>
                        </span>
                      )}
                      <span className="inline-flex items-center rounded-lg bg-[#183D2B]/10 px-2.5 py-1.5 text-xs font-bold text-[#183D2B]">
                        {weatherState === 'demo'
                          ? isHi
                            ? 'उदाहरण डेटा'
                            : 'DEMO DATA'
                          : weatherState === 'cached'
                          ? isHi
                            ? 'पुराना मौसम डेटा'
                            : 'Cached weather data'
                          : isHi
                          ? 'पूर्वानुमान आधारित अनुमान'
                          : 'Forecast-based estimate'}
                      </span>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8A72E]/25 border border-[#E8A72E]/60 px-3 py-1.5 text-sm font-bold text-[#183D2B]">
                      <ThermometerSnowflake className="w-4 h-4 text-[#183D2B]" aria-hidden="true" />
                      <span>
                        {isHi
                          ? 'लाइव मौसम उपलब्ध नहीं · मौसम की जानकारी अभी उपलब्ध नहीं है।'
                          : 'Live weather unavailable'}
                      </span>
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setStage('farm')}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-4 py-2 text-sm font-semibold text-[#183D2B] hover:border-[#E8A72E]"
                >
                  <ClipboardEdit className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                  <span>{isHi ? 'खेत बदलें' : 'Edit Farm'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStage('problem')}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-4 py-2 text-sm font-semibold text-[#183D2B] hover:border-[#E8A72E]"
                >
                  <CloudSnow className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                  <span>{isHi ? 'समस्या बताएं' : 'Report Problem'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleVoiceAlert}
                  className={`min-h-[44px] inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                    isSpeaking
                      ? 'bg-[#E8A72E] text-[#183D2B]'
                      : 'bg-[#183D2B] text-[#F5F0E6] hover:bg-[#23543C]'
                  }`}
                >
                  {isSpeaking ? (
                    <>
                      <Square className="w-4 h-4" aria-hidden="true" />
                      <span>{isHi ? 'आवाज रोकें' : 'Stop Voice'}</span>
                    </>
                  ) : (
                    <>
                      {ttsSupported ? (
                        <Volume2 className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                      ) : (
                        <VolumeX className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                      )}
                      <span>{isHi ? 'योजना सुनें' : 'Play Plan'}</span>
                    </>
                  )}
                </button>

                <div className="inline-flex rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] p-1">
                  <button
                    type="button"
                    onClick={() => setLanguage('hi')}
                    className={`min-h-[40px] px-3 py-1.5 text-sm font-bold rounded-lg ${
                      language === 'hi' ? 'bg-[#183D2B] text-[#F5F0E6]' : 'text-[#183D2B]/80'
                    }`}
                  >
                    हिन्दी
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`min-h-[40px] px-3 py-1.5 text-sm font-bold rounded-lg ${
                      language === 'en' ? 'bg-[#183D2B] text-[#F5F0E6]' : 'text-[#183D2B]/80'
                    }`}
                  >
                    EN
                  </button>
                </div>
              </div>
            </div>

            {voiceNotice && (
              <div className="rounded-xl border border-[#E8A72E]/50 bg-[#E8A72E]/15 p-3.5 flex items-center gap-2.5 text-sm text-[#183D2B]">
                <Info className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{voiceNotice}</span>
              </div>
            )}
          </div>

          {/* 2. "आज रात क्या करना है?" — #1 IMMEDIATE PRIORITY CALLOUT AT THE VERY TOP */}
          {topImmediateAction && (
            <section
              aria-labelledby="tonight-top-priority-heading"
              className="rounded-2xl border-2 border-[#183D2B] bg-[#183D2B] text-[#F5F0E6] p-5 sm:p-6 space-y-4 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F5F0E6]/15 pb-3">
                <div>
                  <p className="text-sm font-bold text-[#E8A72E]">
                    {isHi ? 'आज रात क्या करना है? — सबसे पहली प्राथमिकता' : 'What To Do Tonight? — #1 Immediate Priority'}
                  </p>
                  <h3
                    id="tonight-top-priority-heading"
                    className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#F5F0E6]"
                  >
                    {t(topImmediateAction.title, language)}
                  </h3>
                </div>
                <span className="inline-flex items-center rounded-lg bg-[#E8A72E] px-3.5 py-2 text-sm font-bold text-[#183D2B] self-start sm:self-center shrink-0">
                  {t(topImmediateAction.timingLabel, language)}
                </span>
              </div>

              <p className="text-base leading-relaxed text-[#F5F0E6]/95">
                {t(topImmediateAction.whyThisPriority, language)}
              </p>

              <ul className="space-y-2 text-base text-[#F5F0E6]/95">
                {topImmediateAction.actionBullets.slice(0, 3).map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-2 w-2 rounded-full bg-[#E8A72E] shrink-0" />
                    <span>{t(bullet, language)}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-[#F5F0E6]/15 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setActionStatus(
                        topImmediateAction.id,
                        topActionStatus === 'completed' ? 'not_started' : 'completed'
                      )
                    }
                    className={`min-h-[44px] inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                      topActionStatus === 'completed'
                        ? 'bg-[#E8A72E] text-[#183D2B]'
                        : 'bg-[#F5F0E6] text-[#183D2B] hover:bg-[#E8A72E]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {topActionStatus === 'completed'
                        ? isHi
                          ? 'पूरा हो गया ✓'
                          : 'Completed ✓'
                        : isHi
                        ? 'पूरा चिह्नित करें'
                        : 'Mark Done'}
                    </span>
                  </button>

                  {hasShortage && (
                    <Link
                      to="/app/village"
                      className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#E8A72E] bg-[#23543C] px-4 py-2 text-sm font-bold text-[#F5F0E6] hover:bg-[#E8A72E] hover:text-[#183D2B]"
                    >
                      <Handshake className="w-4 h-4" aria-hidden="true" />
                      <span>{isHi ? 'गाँव सहयोग से कमी पूरी करें' : 'Fill Shortages in Village'}</span>
                    </Link>
                  )}
                </div>

                <span className="text-sm text-[#F5F0E6]/85">
                  {topImmediateAction.feasibility === 'Ready'
                    ? isHi
                      ? 'उपलब्ध स्टॉक से पूरा हो सकता है'
                      : 'Covered by current stock'
                    : isHi
                    ? 'कमी की भरपाई हेतु नीचे संसाधन विवरण देखें'
                    : 'See resource breakdown below for stock gap'}
                </span>
              </div>
            </section>
          )}

          {/* 3. COMPLETE WINTER PLAN VIEW (ACTIONS, SHORTAGES & VISUAL GUIDES) */}
          <WinterPlanView
            plan={{ ...simulatedPlan, isDemo: isDemoMode || isSimulatedDiff }}
            language={language}
            onPlayVoiceSummary={handleToggleVoiceAlert}
            isSpeaking={isSpeaking}
            actionStatuses={actionStatuses}
            onChangeActionStatus={setActionStatus}
          />

          {/* 4. ATTACHED FARMER PROBLEM PHOTO NOTE (IF PROVIDED) */}
          {farmProfile.problemReport?.photoDataUrl && (
            <div className="rounded-xl border border-[#183D2B]/15 bg-[#FAF7F0] p-4 flex flex-wrap items-center gap-4">
              <img
                src={farmProfile.problemReport.photoDataUrl}
                alt={farmProfile.problemReport.photoName || 'Farmer observation'}
                className="h-24 w-28 object-cover rounded-lg border border-[#183D2B]/20"
              />
              <div className="space-y-1 text-sm">
                <p className="text-base font-bold text-[#183D2B]">
                  {isHi ? 'दर्ज खेत समस्या फोटो (व्यक्तिगत रिकॉर्ड)' : 'Attached Observation Photo (Personal Record)'}
                </p>
                <p className="text-[#183D2B]/80">
                  {isHi
                    ? 'यह फोटो स्वचालित रूप से जांची नहीं गई है — केवल आपके और स्थानीय कृषि सलाहकार संदर्भ के लिए सहेजी गई है।'
                    : 'Not analyzed by AI — stored locally for your personal or KVK advisor reference.'}
                </p>
              </div>
            </div>
          )}

          {/* 5. LOCAL WEATHER INTELLIGENCE & SUNSHINE CARD + TONIGHT BRIEFING (BELOW WINTER PLAN) */}
          <div className="space-y-6">
            <WeatherIntelligencePanel compact />
            <TonightsWeatherBriefing />
          </div>

          {/* 6. WINTER CONDITION OVERRIDE, SAVE PLAN & WHAT-IF SIMULATOR */}
          <section className="rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-5 sm:p-6 space-y-5">
            <div>
              <h3 className="font-display text-xl font-bold text-[#183D2B]">
                {isHi ? 'मौसम स्थिति बदलें, सहेजें या संसाधन जांचें' : 'Adjust Condition, Save Plan, or Simulate Stock'}
              </h3>
              <p className="mt-1 text-sm text-[#183D2B]/80">
                {isHi
                  ? 'अचानक ठंड बढ़ने पर मौसम स्तर बदलकर योजना अपडेट करें या इतिहास में सहेजें।'
                  : 'Switch cold severity level if local field conditions change, or save a snapshot to history.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {WINTER_CONDITION_OPTIONS.map((opt) => {
                const active = farmProfile.winterCondition === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    disabled={regenerating}
                    onClick={() => handleConditionSwitch(opt.key)}
                    className={`min-h-[54px] text-left rounded-xl border px-4 py-3 transition-colors ${
                      active
                        ? 'border-[#183D2B] bg-[#183D2B] text-[#F5F0E6]'
                        : 'border-[#183D2B]/20 bg-[#F5F0E6] text-[#183D2B] hover:border-[#E8A72E]'
                    }`}
                  >
                    <div className="text-base font-bold">{isHi ? opt.hi : opt.en}</div>
                    <div className={`text-sm ${active ? 'text-[#E8A72E]' : 'text-[#183D2B]/75'}`}>
                      {isHi ? opt.descHi : opt.descEn}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-[#183D2B]/12 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <form
                onSubmit={handleSavePlan}
                className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-3"
              >
                <input
                  type="text"
                  value={planTitle}
                  onChange={(e) => setPlanTitle(e.target.value)}
                  placeholder={
                    isHi
                      ? 'योजना का नाम लिखें (वैकल्पिक, उदा. दिसंबर पाला तैयारी)'
                      : 'Optional plan title (e.g. December Frost Prep)'
                  }
                  className="flex-1 min-h-[48px] rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-4 py-2.5 text-base text-[#183D2B] focus:border-[#E8A72E] focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#183D2B] px-5 py-2.5 text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C] whitespace-nowrap"
                >
                  <BookmarkPlus className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                  <span>{isHi ? 'योजना इतिहास में सहेजें' : 'Save Plan Snapshot'}</span>
                </button>
              </form>

              <button
                type="button"
                onClick={() => setShowSimulator((s) => !s)}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#183D2B]/25 bg-[#F5F0E6] px-4 py-2.5 text-sm font-bold text-[#183D2B] hover:border-[#E8A72E] whitespace-nowrap"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                <span>
                  {showSimulator
                    ? isHi
                      ? 'क्या-होगा-यदि सिम्युलेटर छुपाएं'
                      : 'Hide What-If Simulator'
                    : isHi
                    ? 'क्या-होगा-यदि सिम्युलेटर (केवल पूर्वावलोकन)'
                    : 'What-If Simulator (Preview Only)'}
                </span>
              </button>
            </div>

            {saveMessage && (
              <div role="status" className="flex items-center gap-2 text-base font-semibold text-[#183D2B]">
                <CheckCircle2 className="w-5 h-5 text-[#E8A72E] shrink-0" aria-hidden="true" />
                <span>{saveMessage}</span>
              </div>
            )}
          </section>

          {(showSimulator || isSimulatedDiff) && (
            <ScarcitySliderPanel
              baselineResources={farmProfile.resources}
              simulatedResources={simResources}
              baselinePlan={activeBaselinePlan}
              simulatedPlan={simulatedPlan}
              onChangeResources={setSimResources}
              onReset={() => setSimResources(farmProfile.resources)}
              onApplyToProfile={handleApplySimulated}
              language={language}
              isSampleMode={isSimulatedDiff}
            />
          )}

          {/* 7. MORNING-AFTER INSPECTION TRACKER */}
          <MorningAfterCheck />
        </div>
      )}

      {/* Safety Catch if user switched to stage 4 while empty */}
      {stage === 'plan' && isProfileEmpty && (
        <div className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-8 text-center space-y-4">
          <AlertTriangle className="mx-auto w-10 h-10 text-[#E8A72E]" aria-hidden="true" />
          <p className="text-base font-bold text-[#183D2B]">
            {isHi ? 'अभी खेत की जानकारी नहीं जोड़ी गई है।' : 'No farm details have been added yet.'}
          </p>
          <p className="text-sm text-[#183D2B]/80">
            {isHi
              ? 'अपनी जानकारी जोड़कर व्यक्तिगत योजना बनाएं।'
              : 'Add your farm crops and livestock to create a personalized protection plan.'}
          </p>
          <button
            type="button"
            onClick={() => setStage('farm')}
            className="min-h-[48px] rounded-xl bg-[#183D2B] px-6 py-2.5 text-base font-bold text-[#F5F0E6]"
          >
            {isHi ? 'खेत विवरण जोड़ें' : 'Add Farm Details'}
          </button>
        </div>
      )}
    </div>
  );
};
