import React from 'react';
import { ArrowDownRight, ArrowUpRight, Minus, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import { t } from '../i18n/translations';
import type { FarmResources, LanguageCode, WinterPlan } from '../types/khetkavach';

interface ScarcitySliderPanelProps {
  baselineResources: FarmResources;
  simulatedResources: FarmResources;
  baselinePlan: WinterPlan;
  simulatedPlan: WinterPlan;
  onChangeResources: (next: FarmResources) => void;
  onReset: () => void;
  onGeneratePlan?: () => void;
  onApplyToProfile?: (next: FarmResources) => void;
  language: LanguageCode;
  isSampleMode?: boolean;
}

interface SliderConfig {
  key: keyof FarmResources;
  labelEn: string;
  labelHi: string;
  unitEn: string;
  unitHi: string;
  min: number;
  max: number;
  step: number;
}

export const ScarcitySliderPanel: React.FC<ScarcitySliderPanelProps> = ({
  baselineResources,
  simulatedResources,
  baselinePlan,
  simulatedPlan,
  onChangeResources,
  onReset,
  onGeneratePlan,
  onApplyToProfile,
  language,
  isSampleMode = false,
}) => {
  const isHi = language === 'hi';

  const maxOf = (baseVal: number, floorMax: number) =>
    Math.max(floorMax, Math.ceil(baseVal * 2));

  const sliders: SliderConfig[] = [
    {
      key: 'dryStrawKg',
      labelEn: 'Straw / Parali (kg)',
      labelHi: 'पुआल / पराली (किग्रा)',
      unitEn: 'kg',
      unitHi: 'किग्रा',
      min: 0,
      max: maxOf(baselineResources.dryStrawKg, 300),
      step: 10,
    },
    {
      key: 'coveringSheets',
      labelEn: 'Tarpaulin Sheets',
      labelHi: 'तिरपाल / ढकने की चादरें',
      unitEn: 'sheets',
      unitHi: 'चादरें',
      min: 0,
      max: maxOf(baselineResources.coveringSheets, 15),
      step: 1,
    },
    {
      key: 'fodderKg',
      labelEn: 'Fodder Availability (kg)',
      labelHi: 'चारा उपलब्धता (किग्रा)',
      unitEn: 'kg',
      unitHi: 'किग्रा',
      min: 0,
      max: maxOf(baselineResources.fodderKg, 600),
      step: 15,
    },
    {
      key: 'labourUnits',
      labelEn: 'Available Labour (days)',
      labelHi: 'उपलब्ध श्रम (व्यक्ति-दिवस)',
      unitEn: 'days',
      unitHi: 'दिन',
      min: 0,
      max: maxOf(baselineResources.labourUnits, 10),
      step: 0.5,
    },
    {
      key: 'mulchKg',
      labelEn: 'Organic Mulch (kg)',
      labelHi: 'जैविक मल्च (किग्रा)',
      unitEn: 'kg',
      unitHi: 'किग्रा',
      min: 0,
      max: maxOf(baselineResources.mulchKg, 400),
      step: 10,
    },
    {
      key: 'budgetInr',
      labelEn: 'Available Cash (₹)',
      labelHi: 'उपलब्ध नकद (₹)',
      unitEn: '₹',
      unitHi: '₹',
      min: 0,
      max: maxOf(baselineResources.budgetInr, 5000),
      step: 100,
    },
  ];

  const isModified = (Object.keys(baselineResources) as Array<keyof FarmResources>).some(
    (k) => baselineResources[k] !== simulatedResources[k]
  );

  const comparisons = baselinePlan.resourceGaps
    .filter((g) => g.required !== null && g.required > 0)
    .map((baseGap) => {
      const simGap = simulatedPlan.resourceGaps.find((s) => s.resourceKey === baseGap.resourceKey);
      const simShortage = simGap?.shortage ?? baseGap.shortage;
      const delta = Math.round((simShortage - baseGap.shortage) * 10) / 10;
      return {
        key: baseGap.resourceKey,
        label: t(baseGap.label, language),
        unit: t(baseGap.unit, language),
        required: baseGap.required ?? 0,
        beforeAvail: baseGap.available,
        afterAvail: simGap?.available ?? baseGap.available,
        beforeShortage: baseGap.shortage,
        afterShortage: simShortage,
        delta,
      };
    });

  const baseReadyCount = baselinePlan.prioritySequence.filter((s) => s.feasibility === 'Ready').length;
  const simReadyCount = simulatedPlan.prioritySequence.filter((s) => s.feasibility === 'Ready').length;

  return (
    <section
      aria-labelledby="scarcity-slider-heading"
      className="rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-5 sm:p-8"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between border-b border-[#183D2B]/12 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 text-sm font-bold text-[#183D2B]">
            <SlidersHorizontal className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
            <span>
              {isSampleMode
                ? isHi
                  ? 'संसाधन जांच सिम्युलेटर (केवल झलक)'
                  : 'What-If Resource Simulator (Preview Only)'
                : isHi
                ? 'बदलाव जांच सिम्युलेटर (सहेजा गया स्टॉक सुरक्षित है)'
                : 'What-If Simulator (Does Not Overwrite Saved Inventory)'}
            </span>
          </div>
          <h3
            id="scarcity-slider-heading"
            className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-[#183D2B]"
          >
            {isHi ? 'यदि संसाधन कम या ज्यादा हों तो क्या बदलता है?' : 'Test What-If Resource Scenarios & Trade-Offs'}
          </h3>
          <p className="mt-1 text-base text-[#183D2B]/80 max-w-2xl leading-relaxed">
            {isHi
              ? 'यह केवल तुलना के लिए है। जब तक आप "प्रोफ़ाइल में सहेजें" नहीं दबाते, आपका वास्तविक सहेजा गया स्टॉक नहीं बदलता।'
              : 'Preview-only tool: drag sliders to see how shortages shift and which actions unlock. Your saved Farm Inventory stays untouched unless you explicitly save.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onGeneratePlan && (
            <button
              type="button"
              onClick={onGeneratePlan}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#183D2B] px-5 py-2.5 text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C] transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
              <span>{isHi ? 'नई योजना देखें' : 'Generate Plan'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] text-base font-semibold text-[#183D2B] hover:border-[#E8A72E] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{isHi ? 'वास्तविक स्टॉक पर लौटें' : 'Reset to Saved Stock'}</span>
          </button>
          {isModified && onApplyToProfile && (
            <button
              type="button"
              onClick={() => onApplyToProfile(simulatedResources)}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E8A72E] text-base font-bold text-[#183D2B] hover:bg-[#E8A72E]/90 transition-colors whitespace-nowrap"
            >
              <span>{isHi ? 'प्रोफ़ाइल में सहेजें' : 'Save Changes to Inventory'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
          {sliders.map((s) => {
            const val = simulatedResources[s.key];
            const base = baselineResources[s.key];
            const diff = Math.round((val - base) * 10) / 10;
            return (
              <div key={s.key} className="space-y-2.5 rounded-xl bg-[#F5F0E6] border border-[#183D2B]/12 p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor={`slider-${s.key}`}
                    className="text-base font-bold text-[#183D2B]"
                  >
                    {isHi ? s.labelHi : s.labelEn}
                  </label>
                  <div className="text-right font-mono tabular-nums text-base">
                    <span className="font-bold text-[#183D2B]">
                      {s.key === 'budgetInr' ? `₹${val}` : `${val} ${isHi ? s.unitHi : s.unitEn}`}
                    </span>
                    {diff !== 0 && (
                      <span className="ml-1.5 text-sm font-bold text-[#183D2B] bg-[#E8A72E]/35 px-1.5 py-0.5 rounded">
                        {diff > 0 ? `+${diff}` : diff}
                      </span>
                    )}
                  </div>
                </div>
                <input
                  id={`slider-${s.key}`}
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={val}
                  onChange={(e) =>
                    onChangeResources({
                      ...simulatedResources,
                      [s.key]: Number(e.target.value),
                    })
                  }
                  className="kk-slider w-full min-h-[44px]"
                />
                <div className="flex justify-between text-sm font-mono tabular-nums text-[#183D2B]/70">
                  <span>{s.min}</span>
                  <span>
                    {isHi ? 'मूल:' : 'Base:'} {s.key === 'budgetInr' ? `₹${base}` : base}
                  </span>
                  <span>{s.max}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[#183D2B] text-[#F5F0E6] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#F5F0E6]/15 pb-3">
              <h4 className="font-display text-base font-bold text-[#E8A72E]">
                {isHi ? 'आवश्यकता और कमी का तुलनात्मक असर' : 'Requirement & Shortage Impact'}
              </h4>
              <span className="font-mono tabular-nums text-sm text-[#F5F0E6]/90">
                {isHi ? 'तैयार कदम:' : 'Ready:'} {baseReadyCount} →{' '}
                <strong className="text-[#E8A72E]">{simReadyCount}</strong> /{' '}
                {simulatedPlan.prioritySequence.length}
              </span>
            </div>

            {comparisons.length === 0 ? (
              <p className="mt-4 text-base text-[#F5F0E6]/80">
                {isHi
                  ? 'तुलना के लिए फसल या पशु जोड़ें।'
                  : 'Add crops or livestock with verified rules to compare requirements.'}
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {comparisons.map((item) => {
                  const improved = item.delta < 0;
                  const worsened = item.delta > 0;
                  const pctCovered =
                    item.required > 0
                      ? Math.min(100, Math.round((item.afterAvail / item.required) * 100))
                      : 100;
                  return (
                    <div key={item.key} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="font-semibold text-[#F5F0E6]">
                          {item.label.split(' (')[0]}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums shrink-0">
                          <span className="text-[#F5F0E6]/75">
                            {item.afterAvail}/{item.required}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded font-bold ${
                              item.afterShortage === 0
                                ? 'bg-[#F5F0E6] text-[#183D2B]'
                                : 'bg-[#E8A72E] text-[#183D2B]'
                            }`}
                          >
                            {item.afterShortage === 0
                              ? isHi
                                ? 'पूर्ण'
                                : 'Covered'
                              : `${item.afterShortage} ${item.unit} ${isHi ? 'कमी' : 'short'}`}
                          </span>
                          {improved && (
                            <ArrowDownRight className="w-4 h-4 text-[#E8A72E]" aria-label="Improved" />
                          )}
                          {worsened && (
                            <ArrowUpRight className="w-4 h-4 text-[#E8A72E]" aria-label="Worsened" />
                          )}
                          {!improved && !worsened && (
                            <Minus className="w-4 h-4 text-[#F5F0E6]/45" aria-hidden="true" />
                          )}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#F5F0E6]/15 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            pctCovered >= 100 ? 'bg-[#F5F0E6]' : 'bg-[#E8A72E]'
                          }`}
                          style={{ width: `${pctCovered}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-[#F5F0E6]/15 text-sm leading-relaxed text-[#F5F0E6]/85 space-y-1">
            <p className="font-bold text-[#E8A72E]">
              {isHi ? 'प्राथमिकता नियम:' : 'Action Trade-Off Logic:'}
            </p>
            <p>
              {isHi
                ? 'संसाधन घटने पर सबसे पहले छोटे बछड़ों व दुधारू पशुओं का आश्रय सुरक्षित रहता है, और शेष संसाधन सबसे संवेदनशील नर्सरी व फूल वाली फसल को मिलते हैं।'
                : 'When supplies drop, calf and dairy shelter bedding are protected first; remaining sheets and labour go to the highest-risk nursery beds before field plots.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
