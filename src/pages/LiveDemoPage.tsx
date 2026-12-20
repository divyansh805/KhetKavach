import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Handshake, Info, MapPin, RotateCcw, ShieldCheck, ThermometerSnowflake } from 'lucide-react';
import { PublicNavbar } from '../components/PublicNavbar';
import { ScarcitySliderPanel } from '../components/ScarcitySliderPanel';
import { WinterPlanView } from '../components/WinterPlanView';
import { useFarmContext } from '../context/FarmContext';
import { ILLUSTRATIVE_DEMO_FARM } from '../data/demoFarmProfile';
import { translateDistrictLabel, translateStateLabel } from '../data/indianDistricts';
import {
  localizeDemoLabel,
  SYNTHETIC_DEMO_WEATHER,
  SYNTHETIC_NEARBY_SHORTAGES,
  SYNTHETIC_VILLAGE_LISTINGS,
} from '../data/villageSupportData';
import { WINTER_CONDITION_OPTIONS } from '../engine/ruleLibrary';
import { evaluateFrostAndColdWaveRisk } from '../engine/winterRiskEngine';
import { generateDeterministicWinterPlan } from '../engine/winterRulesEngine';
import { t, translateFrostCategory, translateMatchStatus, translateRiskLabel } from '../i18n/translations';
import type { FarmResources, WinterCondition } from '../types/khetkavach';

export const LiveDemoPage: React.FC = () => {
  const navigate = useNavigate();
  const { language, setLanguage, enterDemoMode, exitDemoMode } = useFarmContext();
  const [activeDemoTab, setActiveDemoTab] = useState<'planner' | 'village'>('planner');
  const [condition, setCondition] = useState<WinterCondition>(
    ILLUSTRATIVE_DEMO_FARM.winterCondition
  );
  const [resources, setResources] = useState<FarmResources>({
    ...ILLUSTRATIVE_DEMO_FARM.resources,
  });

  const baselineProfile = useMemo(
    () => ({
      ...ILLUSTRATIVE_DEMO_FARM,
      winterCondition: condition,
    }),
    [condition]
  );

  const baselinePlan = useMemo(
    () =>
      generateDeterministicWinterPlan(baselineProfile, {
        engineMode: 'local',
        isDemo: true,
      }),
    [baselineProfile]
  );

  const simulatedPlan = useMemo(
    () =>
      generateDeterministicWinterPlan(baselineProfile, {
        engineMode: 'local',
        isDemo: true,
        resourceOverride: resources,
      }),
    [baselineProfile, resources]
  );

  const isHi = language === 'hi';

  const demoFrost = useMemo(() => evaluateFrostAndColdWaveRisk(SYNTHETIC_DEMO_WEATHER), []);

  const handleResetDemo = () => {
    setCondition(ILLUSTRATIVE_DEMO_FARM.winterCondition);
    setResources({ ...ILLUSTRATIVE_DEMO_FARM.resources });
  };

  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#183D2B]">
      <PublicNavbar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <div className="rounded-2xl border border-[#E8A72E]/60 bg-[#FAF7F0] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Info className="w-6 h-6 text-[#183D2B] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="inline-block mb-1.5 text-sm font-mono font-bold uppercase tracking-wider bg-[#E8A72E]/30 text-[#183D2B] px-2.5 py-0.5 rounded">
                {isHi ? 'उदाहरण डेटा' : 'DEMO DATA'}
              </span>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#183D2B]">
                {isHi
                  ? 'लाइव डेमो — उदाहरण खेत व गाँव सहयोग'
                  : 'Interactive Live Demo — Sample Farm & Village Pool'}
              </h1>
              <p className="mt-1 text-base text-[#183D2B]/85">
                {isHi
                  ? 'नीचे दिखाए गए सभी खेत, पशुधन और गाँव संसाधन केवल उदाहरण डेटा हैं। आपका वास्तविक कार्यक्षेत्र खाली व निजी रहता है।'
                  : 'All crops, livestock, and village pool listings here are DEMO DATA—your real platform workspace starts clean.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] p-1">
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                className={`min-h-[44px] px-3.5 py-1.5 text-sm font-bold rounded-lg transition-colors ${
                  language === 'hi'
                    ? 'bg-[#183D2B] text-[#F5F0E6]'
                    : 'text-[#183D2B]/80 hover:text-[#183D2B]'
                }`}
              >
                हिन्दी
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`min-h-[44px] px-3.5 py-1.5 text-sm font-bold rounded-lg transition-colors ${
                  language === 'en'
                    ? 'bg-[#183D2B] text-[#F5F0E6]'
                    : 'text-[#183D2B]/80 hover:text-[#183D2B]'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetDemo}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-4 py-2 text-sm font-semibold text-[#183D2B] hover:border-[#E8A72E]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{isHi ? 'डेमो रीसेट' : 'Reset Demo'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                enterDemoMode();
                navigate('/app');
              }}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#183D2B] px-4 py-2 text-sm font-bold text-[#F5F0E6] hover:bg-[#23543C]"
            >
              <span>{isHi ? 'पूरा डेमो डैशबोर्ड खोलें' : 'Open Full Demo Workspace'}</span>
              <ArrowRight className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Demo Mode Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
          <button
            type="button"
            onClick={() => setActiveDemoTab('planner')}
            className={`min-h-[60px] flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
              activeDemoTab === 'planner'
                ? 'border-[#183D2B] bg-[#183D2B] text-[#F5F0E6]'
                : 'border-[#183D2B]/15 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E]'
            }`}
          >
            <ShieldCheck
              className={`w-5 h-5 shrink-0 ${activeDemoTab === 'planner' ? 'text-[#E8A72E]' : 'text-[#183D2B]'}`}
              aria-hidden="true"
            />
            <div>
              <p className="text-base font-bold">{isHi ? '1. आज की शीत तैयारी डेमो' : '1. Winter Planner Demo'}</p>
              <p className={`text-sm ${activeDemoTab === 'planner' ? 'text-[#F5F0E6]/80' : 'text-[#183D2B]/75'}`}>
                {isHi ? 'फसल/पशु प्राथमिकता व सिम्युलेटर' : 'Priorities & What-If resource simulator'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveDemoTab('village')}
            className={`min-h-[60px] flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
              activeDemoTab === 'village'
                ? 'border-[#183D2B] bg-[#183D2B] text-[#F5F0E6]'
                : 'border-[#183D2B]/15 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E]'
            }`}
          >
            <Handshake
              className={`w-5 h-5 shrink-0 ${activeDemoTab === 'village' ? 'text-[#E8A72E]' : 'text-[#183D2B]'}`}
              aria-hidden="true"
            />
            <div>
              <p className="text-base font-bold">{isHi ? '2. गाँव सहयोग डेमो' : '2. Village Cooperation Demo'}</p>
              <p className={`text-sm ${activeDemoTab === 'village' ? 'text-[#F5F0E6]/80' : 'text-[#183D2B]/75'}`}>
                {isHi ? 'उदाहरण संसाधन प्रस्ताव व अनुरोध' : 'Sample community offers & shortages'}
              </p>
            </div>
          </button>
        </div>

        {activeDemoTab === 'planner' ? (
          <>
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-6">
                <h2 className="font-display text-xl font-bold text-[#183D2B]">
                  {isHi ? '1. उदाहरण खेत विवरण (उदाहरण डेटा)' : '1. Example Farm Profile (DEMO DATA)'}
                </h2>
                <p className="mt-1 text-sm text-[#183D2B]/75">
                  {translateDistrictLabel(ILLUSTRATIVE_DEMO_FARM.location.district, language)},{' '}
                  {translateStateLabel(ILLUSTRATIVE_DEMO_FARM.location.state, language)} ·{' '}
                  {isHi ? 'उदाहरण डेटा' : 'Demo sample inputs'}
                </p>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[#F5F0E6] border border-[#183D2B]/10 p-4">
                    <p className="text-sm font-bold text-[#183D2B]/75">
                      {isHi ? 'फसलें' : 'Sample Crops'}
                    </p>
                    <ul className="mt-2.5 space-y-2 text-base">
                      <li className="flex justify-between gap-2">
                        <span className="font-semibold">
                          {isHi ? 'सरसों (फूल अवस्था)' : 'Mustard (Flowering)'}
                        </span>
                        <span className="font-mono tabular-nums">
                          {isHi ? '2 एकड़' : '2 acres'}
                        </span>
                      </li>
                      <li className="flex justify-between gap-2">
                        <span className="font-semibold">
                          {isHi ? 'सब्जी नर्सरी (शुरुआती)' : 'Vegetable Nursery (Early)'}
                        </span>
                        <span className="font-mono tabular-nums">
                          {isHi ? '0.25 एकड़' : '0.25 acres'}
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-xl bg-[#F5F0E6] border border-[#183D2B]/10 p-4">
                    <p className="text-sm font-bold text-[#183D2B]/75">
                      {isHi ? 'पशुधन' : 'Sample Livestock'}
                    </p>
                    <ul className="mt-2.5 space-y-2 text-base">
                      <li className="flex justify-between gap-2">
                        <span className="font-semibold">{isHi ? 'भैंस (दुधारू)' : 'Buffaloes (Dairy)'}</span>
                        <span className="font-mono tabular-nums">2</span>
                      </li>
                      <li className="flex justify-between gap-2">
                        <span className="font-semibold">{isHi ? 'बछड़ा (संवेदनशील)' : 'Calf (Young)'}</span>
                        <span className="font-mono tabular-nums">1</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-6">
                <h2 className="font-display text-xl font-bold text-[#183D2B]">
                  {isHi ? '2. शीतकालीन मौसम चुनें' : '2. Select Winter Condition'}
                </h2>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {WINTER_CONDITION_OPTIONS.map((opt) => {
                    const active = condition === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setCondition(opt.key)}
                        className={`min-h-[54px] text-left rounded-xl border px-3.5 py-2.5 transition-colors ${
                          active
                            ? 'border-[#183D2B] bg-[#183D2B] text-[#F5F0E6]'
                            : 'border-[#183D2B]/15 bg-[#F5F0E6] text-[#183D2B] hover:border-[#E8A72E]'
                        }`}
                      >
                        <div className="text-base font-bold">{isHi ? opt.hi : opt.en}</div>
                        <div
                          className={`text-sm mt-0.5 ${
                            active ? 'text-[#E8A72E]' : 'text-[#183D2B]/75'
                          }`}
                        >
                          {isHi ? opt.descHi : opt.descEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            <div className="rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ThermometerSnowflake className="w-6 h-6 text-[#E8A72E] shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-[#183D2B]">
                    {isHi ? 'उदाहरण मौसम स्थिति' : 'Demo Weather Outlook'} ·{' '}
                    <span className="rounded bg-[#E8A72E]/30 px-2 py-0.5 text-xs font-bold">
                      {isHi ? 'उदाहरण डेटा' : 'DEMO DATA'}
                    </span>
                  </p>
                  <p className="text-sm text-[#183D2B]/80 font-mono tabular-nums mt-0.5">
                    {isHi ? 'रात न्यूनतम:' : 'Night Min:'} {demoFrost.expectedMinTempC}°C ·{' '}
                    {translateFrostCategory(demoFrost.category, language)} ·{' '}
                    {isHi ? 'धूप:' : 'Sun:'} {SYNTHETIC_DEMO_WEATHER.todaySunshineHours}{' '}
                    {isHi ? 'घंटे' : 'hrs'}
                  </p>
                </div>
              </div>
              <p className="text-sm text-[#183D2B]/75">
                {isHi
                  ? 'यह मौसम केवल डेमो उदाहरण के लिए है; वास्तविक खेत योजना में लाइव Open-Meteo डेटा उपयोग होता है।'
                  : 'Fixture weather for demo only; real workspaces fetch live Open-Meteo forecasts.'}
              </p>
            </div>

            <ScarcitySliderPanel
              baselineResources={ILLUSTRATIVE_DEMO_FARM.resources}
              simulatedResources={resources}
              baselinePlan={baselinePlan}
              simulatedPlan={simulatedPlan}
              onChangeResources={setResources}
              onReset={handleResetDemo}
              language={language}
              isSampleMode
            />

            <WinterPlanView plan={simulatedPlan} language={language} />
          </>
        ) : (
          <section className="space-y-4">
            <div className="rounded-2xl border border-[#E8A72E]/60 bg-[#FAF7F0] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-base text-[#183D2B]/90">
                {isHi
                  ? 'डेमो मोड में "मुझे सामान चाहिए", "मेरे पास अतिरिक्त सामान है", दावा करने और मिलान स्थिति बदलने का पूरा इंटरैक्टिव अनुभव आज़माएं।'
                  : 'Try interactive requesting, safe-surplus offering, claiming, and match status transitions inside the isolated demo workspace.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  enterDemoMode();
                  navigate('/app/village');
                }}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#E8A72E] px-5 py-2.5 text-sm font-bold text-[#183D2B] hover:bg-[#E8A72E]/90 shrink-0 whitespace-nowrap"
              >
                <span>{isHi ? 'इंटरैक्टिव गाँव सहयोग डेमो खोलें' : 'Open Interactive Village Demo'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#183D2B]/10 pb-3">
                  <h2 className="font-display text-xl font-bold text-[#183D2B]">
                    {isHi ? 'उदाहरण अतिरिक्त संसाधन' : 'Sample Surplus Offers (DEMO DATA)'}
                  </h2>
                  <span className="text-sm font-mono font-bold bg-[#E8A72E]/30 px-2.5 py-0.5 rounded">
                    {isHi ? 'उदाहरण डेटा' : 'DEMO DATA'}
                  </span>
                </div>
                <div className="space-y-3">
                  {SYNTHETIC_VILLAGE_LISTINGS.map((item) => (
                    <div key={item.id} className="rounded-xl bg-[#F5F0E6] border border-[#183D2B]/12 p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#183D2B] inline-flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                          {localizeDemoLabel(item.donorName, language)} ·{' '}
                          {localizeDemoLabel(item.village, language)}
                        </span>
                        <span className="text-sm font-mono font-bold bg-[#183D2B] text-[#F5F0E6] px-2.5 py-0.5 rounded">
                          {translateMatchStatus(item.status ?? 'available', language)}
                        </span>
                      </div>
                      <p className="text-base font-bold text-[#183D2B]">
                        {t(item.resourceLabel, language)} — {item.quantityAvailable} {t(item.unit, language)}
                      </p>
                      <p className="text-sm text-[#183D2B]/80">{t(item.sharingTerms, language)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#183D2B]/10 pb-3">
                  <h2 className="font-display text-xl font-bold text-[#183D2B]">
                    {isHi ? 'उदाहरण संसाधन जरूरतें' : 'Sample Farm Requests (DEMO DATA)'}
                  </h2>
                  <span className="text-sm font-mono font-bold bg-[#E8A72E]/30 px-2.5 py-0.5 rounded">
                    {isHi ? 'उदाहरण डेटा' : 'DEMO DATA'}
                  </span>
                </div>
                <div className="space-y-3">
                  {SYNTHETIC_NEARBY_SHORTAGES.map((need) => (
                    <div key={need.id} className="rounded-xl bg-[#F5F0E6] border border-[#183D2B]/12 p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#183D2B]">
                          {localizeDemoLabel(need.farmerName, language)} ·{' '}
                          {localizeDemoLabel(need.village, language)}
                        </span>
                        <span className="text-sm font-mono font-bold bg-[#E8A72E]/35 px-2.5 py-0.5 rounded">
                          {translateRiskLabel(need.urgency, language)}
                        </span>
                      </div>
                      <p className="text-base font-bold text-[#183D2B]">
                        {isHi ? 'आवश्यक:' : 'Needed:'} {need.quantityNeeded} {t(need.unit, language)}{' '}
                        {t(need.resourceLabel, language)}
                      </p>
                      <p className="text-sm text-[#183D2B]/80">{t(need.atRiskAsset, language)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        <div className="rounded-2xl bg-[#183D2B] p-6 sm:p-8 text-[#F5F0E6] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-bold">
              {isHi
                ? 'अब अपने वास्तविक खेत के लिए प्लेटफॉर्म खोलें'
                : 'Open the Full KhetKavach Platform'}
            </h3>
            <p className="mt-1 text-base text-[#F5F0E6]/85">
              {isHi
                ? 'आज की शीत तैयारी या गाँव सहयोग से शुरुआत करें।'
                : 'Choose between Today’s Winter Prep or Village Cooperation inside the platform.'}
            </p>
          </div>
          <Link
            to="/app"
            onClick={() => exitDemoMode()}
            className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#E8A72E] px-6 py-3 text-base font-bold text-[#183D2B] hover:bg-[#E8A72E]/90 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{isHi ? 'प्लेटफ़ॉर्म खोलें' : 'Open Platform'}</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </main>
    </div>
  );
};
