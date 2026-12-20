import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardEdit,
  CloudSnow,
  Handshake,
  History,
  Package,
  ShieldCheck,
  Sparkles,
  Sprout,
  ThermometerSnowflake,
} from 'lucide-react';
import { RiskLabel, TierLabel } from '../../components/StatusIndicator';
import { TonightsWeatherBriefing } from '../../components/TonightsWeatherBriefing';
import { useFarmContext } from '../../context/FarmContext';
import { translateDistrictLabel } from '../../data/indianDistricts';
import { localizeDemoLabel } from '../../data/villageSupportData';
import { WINTER_CONDITION_OPTIONS } from '../../engine/ruleLibrary';
import { t, translateFrostCategory, UI_COPY } from '../../i18n/translations';

export const OverviewPage: React.FC = () => {
  const {
    farmProfile,
    isProfileEmpty,
    isDemoMode,
    enterDemoMode,
    latestPlan,
    language,
    isLoading,
    villageListings,
    villageMatches,
    transferHistory,
    liveWeather,
    weatherState,
    frostAssessment,
    selectedWeatherLocation,
    actionStatuses,
  } = useFarmContext();
  const isHi = language === 'hi';

  const totalLivestock = farmProfile.livestock.reduce((sum, l) => sum + l.count, 0);
  const totalCropAcres =
    Math.round(farmProfile.crops.reduce((sum, c) => sum + c.areaAcres, 0) * 100) / 100;

  const conditionInfo = WINTER_CONDITION_OPTIONS.find(
    (c) => c.key === farmProfile.winterCondition
  );

  const totalActions = latestPlan?.prioritySequence.length ?? 0;
  const completedActions =
    latestPlan?.prioritySequence.filter(
      (s) => actionStatuses[s.id] === 'completed' || actionStatuses[s.ruleId] === 'completed'
    ).length ?? 0;
  const shortageGaps =
    latestPlan?.resourceGaps.filter((g) => g.status === 'Shortage' && g.shortage > 0) ?? [];

  const nextStepConfig = isProfileEmpty
    ? {
        to: '/app/profile',
        title: isHi ? 'कदम 1: अपना खेत व संसाधन सेटअप करें' : 'Step 1: Set Up Your Farm & Resources',
        desc: isHi
          ? 'अपनी फसलें, पशुधन और उपलब्ध पुआल, तिरपाल व चारा दर्ज करें।'
          : 'Add your crops, livestock, and current supplies to unlock your winter plan.',
        cta: isHi ? 'खेत सेटअप शुरू करें' : 'Start Farm Setup',
      }
    : shortageGaps.length > 0 && completedActions === totalActions && totalActions > 0
    ? {
        to: '/app/village',
        title: isHi ? 'गाँव सहयोग से कमी पूरी करें' : 'Find Nearby Support for Shortages',
        desc: isHi
          ? `आपके खेत में ${shortageGaps.length} संसाधन की कमी है—पास के उपलब्ध संसाधन देखें।`
          : `Your plan shows ${shortageGaps.length} active shortage(s)—browse nearby village surplus.`,
        cta: isHi ? 'गाँव सहयोग खोलें' : 'Find Nearby Support',
      }
    : {
        to: '/app/planner',
        title: isHi
          ? 'अगला कदम: आज के शीत सुरक्षा निर्देश अपनाएं'
          : "Next Action: Follow Today's Visual Protection Plan",
        desc: isHi
          ? `${totalActions} प्राथमिकता चरण तैयार हैं (${completedActions} पूर्ण)। सूर्यास्त से पहले के कदम देखें।`
          : `${totalActions} prioritized steps ready (${completedActions} completed). Check pre-sunset visual guides now.`,
        cta: isHi ? 'शीत तैयारी निर्देश देखें' : 'View Visual Instructions',
      };

  const localizedWeatherPlace = selectedWeatherLocation
    ? translateDistrictLabel(selectedWeatherLocation.name, language)
    : '';

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-72 rounded-lg bg-[#183D2B]/12" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-xl bg-[#183D2B]/10" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#183D2B]/12 pb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#183D2B]">
            {t(UI_COPY.overview.welcome, language)}
          </h2>
          <p className="mt-1.5 text-base text-[#183D2B]/80 max-w-2xl">
            {t(UI_COPY.overview.subtitle, language)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isProfileEmpty && !isDemoMode && (
            <button
              type="button"
              onClick={enterDemoMode}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#183D2B]/25 bg-[#FAF7F0] px-4 py-2 text-sm font-semibold text-[#183D2B] hover:border-[#E8A72E] transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
              <span>{t(UI_COPY.overview.loadSampleCta, language)}</span>
            </button>
          )}
          <Link
            to="/app/profile"
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#183D2B] px-5 py-2 text-sm font-semibold text-[#F5F0E6] hover:bg-[#23543C] transition-colors whitespace-nowrap"
          >
            <ClipboardEdit className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
            <span>
              {isProfileEmpty
                ? t(UI_COPY.overview.buildCta, language)
                : isHi
                ? 'खेत व संसाधन संपादित करें'
                : 'Edit Farm & Inventory'}
            </span>
          </Link>
        </div>
      </div>

      {/* Clear Single Next Recommended Action Banner */}
      <section className="rounded-2xl bg-[#183D2B] text-[#F5F0E6] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-sm font-bold uppercase tracking-wider text-[#E8A72E]">
            {isHi ? 'आपका अगला अनुशंसित कदम' : 'Your Next Recommended Action'}
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-bold">{nextStepConfig.title}</h3>
          <p className="text-base text-[#F5F0E6]/85">{nextStepConfig.desc}</p>
        </div>
        <Link
          to={nextStepConfig.to}
          className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#E8A72E] px-6 py-3 text-base font-bold text-[#183D2B] hover:bg-[#E8A72E]/90 transition-colors whitespace-nowrap shrink-0"
        >
          <span>{nextStepConfig.cta}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </section>

      {/* 5 Summary KPI Cards */}
      <section
        aria-label="Farm overview summary"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
      >
        <div className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-5 hover:border-[#E8A72E] transition-colors">
          <div className="flex items-center justify-between text-sm font-semibold text-[#183D2B]/75">
            <span>{isHi ? 'खेत सारांश' : 'Farm Overview'}</span>
            <Sprout className="w-4 h-4 text-[#183D2B]" aria-hidden="true" />
          </div>
          {isProfileEmpty ? (
            <p className="mt-3 font-display text-lg font-bold text-[#183D2B]/70">
              {isHi ? 'सेटअप बाकी' : 'Not set up'}
            </p>
          ) : (
            <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-[#183D2B]">
              {farmProfile.crops.length} / {totalLivestock}
            </p>
          )}
          <p className="mt-1 text-sm text-[#183D2B]/75 font-mono tabular-nums">
            {isProfileEmpty
              ? isHi
                ? 'खेत विवरण जोड़ें'
                : 'Add crops or animals'
              : `${totalCropAcres} ${isHi ? 'एकड़' : 'ac'} · ${totalLivestock} ${
                  isHi ? 'पशु' : 'animals'
                }`}
          </p>
        </div>

        <div className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-5 hover:border-[#E8A72E] transition-colors">
          <div className="flex items-center justify-between text-sm font-semibold text-[#183D2B]/75">
            <span>{isHi ? 'लाइव व रात न्यूनतम' : 'Live & Night Min'}</span>
            <ThermometerSnowflake className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
          </div>
          {weatherState === 'unavailable' || !liveWeather || !frostAssessment ? (
            <>
              <p className="mt-3 font-display text-lg font-bold text-[#183D2B]">
                {!selectedWeatherLocation
                  ? isHi
                    ? 'स्थान चुनें'
                    : 'No location set'
                  : isHi
                  ? 'लाइव मौसम उपलब्ध नहीं'
                  : 'Unavailable'}
              </p>
              <p className="mt-1 text-sm text-[#183D2B]/75">
                {!selectedWeatherLocation
                  ? isHi
                    ? 'मौसम देखने हेतु जिला चुनें।'
                    : 'Select a district to fetch weather.'
                  : isHi
                  ? 'मौसम की जानकारी अभी उपलब्ध नहीं है।'
                  : 'Weather information is currently unavailable.'}
              </p>
            </>
          ) : (
            <>
              <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-[#183D2B]">
                {liveWeather.currentTempC}°C
              </p>
              <p className="mt-1 text-sm text-[#183D2B]/75 font-mono tabular-nums">
                {isHi ? 'रात:' : 'Night:'} {frostAssessment.expectedMinTempC}°C (
                {localizeDemoLabel(localizedWeatherPlace, language)})
              </p>
            </>
          )}
        </div>

        <div className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-5 hover:border-[#E8A72E] transition-colors">
          <div className="flex items-center justify-between text-sm font-semibold text-[#183D2B]/75">
            <span>{isHi ? 'संवेदनशीलता / पाला जोखिम' : 'Farm / Frost Risk'}</span>
            <CloudSnow className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
          </div>
          <div className="mt-3">
            {latestPlan ? (
              <RiskLabel risk={latestPlan.overallRiskLevel} lang={language} />
            ) : frostAssessment ? (
              <p className="font-display text-base font-bold text-[#183D2B]">
                {translateFrostCategory(frostAssessment.category, language)}
              </p>
            ) : (
              <p className="font-display text-base font-bold text-[#183D2B]/65">
                {isHi ? 'मूल्यांकन शेष' : 'Not Evaluated'}
              </p>
            )}
          </div>
          <p className="mt-1.5 text-sm text-[#183D2B]/75">
            {frostAssessment
              ? `${isHi ? 'पाला:' : 'Frost:'} ${translateFrostCategory(frostAssessment.category, language)}`
              : conditionInfo
              ? isHi
                ? conditionInfo.hi
                : conditionInfo.en
              : '—'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-5 hover:border-[#E8A72E] transition-colors">
          <div className="flex items-center justify-between text-sm font-semibold text-[#183D2B]/75">
            <span>{isHi ? 'सुरक्षा प्रगति' : 'Protection Progress'}</span>
            <CheckCircle2 className="w-4 h-4 text-[#183D2B]" aria-hidden="true" />
          </div>
          {totalActions === 0 ? (
            <p className="mt-3 font-display text-lg font-bold text-[#183D2B]/70">
              {isHi ? 'योजना शेष' : 'Pending plan'}
            </p>
          ) : (
            <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-[#183D2B]">
              {completedActions} / {totalActions}
            </p>
          )}
          <p className="mt-1 text-sm text-[#183D2B]/75">
            {shortageGaps.length > 0
              ? isHi
                ? `${shortageGaps.length} संसाधन कमी`
                : `${shortageGaps.length} shortage(s)`
              : totalActions === 0
              ? isHi
                ? 'योजना बनाने पर सक्रिय होगा'
                : 'Activates with plan'
              : isHi
              ? 'संसाधन पर्याप्त'
              : 'Actions tracked'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-5 hover:border-[#E8A72E] transition-colors">
          <div className="flex items-center justify-between text-sm font-semibold text-[#183D2B]/75">
            <span>{isHi ? 'गाँव संसाधन पूल' : 'Village Pool'}</span>
            <Handshake className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
          </div>
          {villageListings.length === 0 && villageMatches.length === 0 ? (
            <>
              <p className="mt-3 font-display text-lg font-bold text-[#183D2B]/75">
                {isHi ? 'अभी कोई रिकॉर्ड नहीं' : 'No records yet'}
              </p>
              <Link
                to="/app/village"
                className="mt-1 inline-flex items-center text-sm font-semibold text-[#183D2B] underline"
              >
                {isHi ? 'गाँव सहयोग खोलें →' : 'Open Village Pool →'}
              </Link>
            </>
          ) : (
            <>
              <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-[#183D2B]">
                {villageListings.length}
              </p>
              <p className="mt-1 text-sm text-[#183D2B]/75">
                {villageMatches.length} {isHi ? 'मिलान उपलब्ध' : 'cluster matches'}
              </p>
            </>
          )}
        </div>
      </section>

      {/* Tonight's Farm Weather Briefing */}
      <TonightsWeatherBriefing />

      {/* Main Content Split */}
      {isProfileEmpty ? (
        <section className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-8 sm:p-10 text-center">
          <div className="mx-auto max-w-xl">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#183D2B] text-[#E8A72E]">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display text-2xl font-bold text-[#183D2B]">
              {isHi
                ? 'अभी खेत की जानकारी नहीं जोड़ी गई है।'
                : 'No farm details have been added yet.'}
            </h3>
            <p className="mt-2.5 text-base text-[#183D2B]/80">
              {isHi
                ? 'अपनी जानकारी जोड़कर व्यक्तिगत योजना बनाएं।'
                : 'Add your farm crops and livestock to create a personalized protection plan.'}
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/app/profile"
                className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#183D2B] px-6 py-3 text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C]"
              >
                <span>{t(UI_COPY.overview.buildCta, language)}</span>
                <ArrowRight className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
              </Link>
              {!isDemoMode && (
                <button
                  type="button"
                  onClick={enterDemoMode}
                  className="min-h-[48px] inline-flex items-center gap-2 rounded-xl border-2 border-[#E8A72E] bg-[#F5F0E6] px-5 py-3 text-base font-bold text-[#183D2B] hover:bg-[#E8A72E]/20"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>{t(UI_COPY.overview.loadSampleCta, language)}</span>
                </button>
              )}
            </div>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#183D2B]/10 pb-4">
              <h3 className="font-display text-xl font-bold text-[#183D2B]">
                {isHi ? 'वर्तमान सुरक्षा प्राथमिकताएं' : 'Current Protection Priorities'}
              </h3>
              <Link
                to="/app/planner"
                className="min-h-[44px] text-sm font-bold text-[#183D2B] hover:underline inline-flex items-center gap-1.5"
              >
                <span>{t(UI_COPY.overview.openTaiyariCta, language)}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {latestPlan ? (
              <div className="space-y-3">
                {latestPlan.prioritySequence.slice(0, 4).map((step) => {
                  const done =
                    actionStatuses[step.id] === 'completed' ||
                    actionStatuses[step.ruleId] === 'completed';
                  return (
                    <div
                      key={step.id}
                      className="rounded-xl border border-[#183D2B]/10 bg-[#F5F0E6] p-4 hover:border-[#E8A72E] transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <TierLabel tier={step.tier} lang={language} />
                        <span className="font-mono text-sm text-[#183D2B]/75">
                          {done ? (isHi ? 'पूर्ण ✓' : 'Done ✓') : `#${step.order}`}
                        </span>
                      </div>
                      <h4 className="mt-2 font-display text-base font-bold text-[#183D2B]">
                        {t(step.title, language)}
                      </h4>
                      <p className="mt-1 text-base leading-relaxed text-[#183D2B]/80">
                        {t(step.instruction, language)}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-base text-[#183D2B]/75">
                {isHi
                  ? 'योजना बनाने के लिए आज की शीत तैयारी खोलें।'
                  : "Open Today's Winter Prep to generate priorities."}
              </p>
            )}
          </section>

          <div className="lg:col-span-5 space-y-6">
            <section className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#183D2B]/10 pb-3">
                <h3 className="font-display text-lg font-bold text-[#183D2B] inline-flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
                  <span>{isHi ? 'संसाधन कमी सारांश' : 'Resource Shortage Summary'}</span>
                </h3>
                <Link
                  to="/app/village"
                  className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[#183D2B] underline"
                >
                  {isHi ? 'गाँव सहयोग' : 'Village Support'}
                </Link>
              </div>
              {shortageGaps.length === 0 ? (
                <p className="text-base text-[#183D2B]/80">
                  {isHi
                    ? 'आपका वर्तमान स्टॉक मुख्य कार्यों के लिए पर्याप्त दिखता है।'
                    : 'Current inventory covers prioritized requirements.'}
                </p>
              ) : (
                <ul className="space-y-2.5 text-base">
                  {shortageGaps.map((gap) => (
                    <li
                      key={gap.resourceKey}
                      className="flex items-center justify-between rounded-xl bg-[#F5F0E6] border border-[#183D2B]/10 p-3.5"
                    >
                      <span className="font-semibold text-[#183D2B]">{t(gap.label, language)}</span>
                      <span className="font-mono font-bold text-[#183D2B] bg-[#E8A72E]/30 px-2.5 py-1 rounded">
                        -{gap.shortage} {t(gap.unit, language)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#183D2B]/10 pb-3">
                <h3 className="font-display text-lg font-bold text-[#183D2B] inline-flex items-center gap-2">
                  <History className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
                  <span>{isHi ? 'हाल की गतिविधि' : 'Recent Activity'}</span>
                </h3>
                <Link
                  to="/app/history"
                  className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[#183D2B] underline"
                >
                  {isHi ? 'इतिहास' : 'History'}
                </Link>
              </div>
              {transferHistory.length === 0 ? (
                <p className="text-sm text-[#183D2B]/75">
                  {isHi
                    ? 'अभी कोई वास्तविक संसाधन अनुरोध उपलब्ध नहीं है।'
                    : 'No real village resource requests or activity yet.'}
                </p>
              ) : (
                <ul className="space-y-3 text-sm">
                  {transferHistory.slice(0, 3).map((tr) => (
                    <li key={tr.id} className="border-b border-[#183D2B]/10 pb-2.5 last:border-none last:pb-0">
                      <p className="text-base font-semibold text-[#183D2B]">
                        {localizeDemoLabel(tr.donorName, language)} →{' '}
                        {localizeDemoLabel(tr.recipientName, language)}
                      </p>
                      <p className="text-[#183D2B]/80 mt-0.5">
                        {tr.quantity} {t(tr.unit, language)} {t(tr.resourceLabel, language)} ·{' '}
                        {t(tr.note, language)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
