import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  Handshake,
  ListOrdered,
  ShieldCheck,
  Sprout,
  Sunrise,
  Volume2,
} from 'lucide-react';
import { WINTER_CONDITION_OPTIONS } from '../engine/ruleLibrary';
import {
  t,
  translateAnimalName,
  translateCropName,
  translateGrowthStage,
  translateVulnerability,
} from '../i18n/translations';
import type {
  ActionCompletionStatus,
  ActionTier,
  LanguageCode,
  PriorityActionStep,
  WinterPlan,
} from '../types/khetkavach';
import { FeasibilityLabel, RiskLabel, TierLabel } from './StatusIndicator';
import { VisualGuidanceCard } from './VisualGuidanceCard';

interface WinterPlanViewProps {
  plan: WinterPlan;
  language: LanguageCode;
  onPlayVoiceSummary?: () => void;
  isSpeaking?: boolean;
  actionStatuses?: Record<string, ActionCompletionStatus>;
  onChangeActionStatus?: (ruleId: string, next: ActionCompletionStatus) => void;
}

export const WinterPlanView: React.FC<WinterPlanViewProps> = ({
  plan,
  language,
  onPlayVoiceSummary,
  isSpeaking = false,
  actionStatuses = {},
  onChangeActionStatus,
}) => {
  const isHi = language === 'hi';
  const conditionObj = WINTER_CONDITION_OPTIONS.find((c) => c.key === plan.winterCondition);
  const [expandedGuides, setExpandedGuides] = useState<Record<string, boolean>>({});

  const toggleGuide = (stepId: string) => {
    setExpandedGuides((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  const prioritySequence = Array.isArray(plan.prioritySequence) ? plan.prioritySequence : [];
  const resourceGaps = Array.isArray(plan.resourceGaps) ? plan.resourceGaps : [];

  const beforeSunsetSteps = useMemo(
    () => prioritySequence.filter((s) => s.timingCategory === 'before_sunset'),
    [prioritySequence]
  );
  const overnightMorningSteps = useMemo(
    () => prioritySequence.filter((s) => s.timingCategory !== 'before_sunset'),
    [prioritySequence]
  );

  const groupedSections: Array<{
    tier: ActionTier;
    titleHi: string;
    titleEn: string;
    descHi: string;
    descEn: string;
    steps: PriorityActionStep[];
  }> = useMemo(
    () =>
      [
        {
          tier: 'Immediate' as const,
          titleHi: 'तुरंत करें (सूर्यास्त से पहले)',
          titleEn: 'Immediate Actions (Do Before Dusk)',
          descHi: 'सबसे संवेदनशील फसलों, छोटे बछड़ों व मुर्गियों की तुरंत सुरक्षा।',
          descEn: 'Urgent protection for vulnerable calves, poultry, nurseries, and problem alerts.',
          steps: prioritySequence.filter((s) => s.tier === 'Immediate'),
        },
        {
          tier: 'High Priority' as const,
          titleHi: 'पहले से तैयार करें',
          titleEn: 'Prepare in Advance',
          descHi: 'सूर्यास्त से पहले जुटाए जाने वाले पर्दे, बिछावन, मल्च व हल्की नमी उपाय।',
          descEn: 'Preventive bedding, curtains, ridge mulch, and evening moisture preparations.',
          steps: prioritySequence.filter((s) => s.tier === 'High Priority'),
        },
        {
          tier: 'Preventive' as const,
          titleHi: 'निगरानी रखें',
          titleEn: 'Monitor & Check',
          descHi: 'सुबह कोहरे, पत्तियों और जल निकासी का निरीक्षण करें ताकि संसाधन बचे रहें।',
          descEn: 'Morning observation, drainage checks, and resource preservation steps.',
          steps: prioritySequence.filter((s) => s.tier === 'Preventive'),
        },
      ].filter((g) => g.steps.length > 0),
    [prioritySequence]
  );

  const sufficientItems = resourceGaps.filter((g) => g.status === 'Sufficient');
  const tightOrShortItems = resourceGaps.filter(
    (g) => g.status === 'Shortage' || g.status === 'Tight'
  );
  const notSureItems = resourceGaps.filter(
    (g) => g.availabilityState === 'not_sure' || g.hasUnverifiedPortion
  );

  const readyToActSteps = prioritySequence.filter((s) => s.feasibility === 'Ready').length;
  const needsHelpSteps = prioritySequence.filter((s) => s.feasibility !== 'Ready').length;
  const completedCount = prioritySequence.filter(
    (s) => actionStatuses[s.ruleId] === 'completed'
  ).length;

  const translateGapStatus = (status: string): string => {
    if (!isHi) {
      return status === 'Not Sure' ? 'Verify Stock' : status;
    }
    switch (status) {
      case 'Sufficient':
        return 'पर्याप्त';
      case 'Tight':
        return 'सीमित';
      case 'Shortage':
        return 'कमी है';
      case 'Not Sure':
        return 'स्टॉक जांचें';
      default:
        return 'केवल मार्गदर्शन';
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Plan Overview + Tonight's Action Window */}
      <div className="rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-[#183D2B]/75">
              <span className="font-semibold">
                {plan.isDemo
                  ? isHi
                    ? 'उदाहरण डेटा · सुरक्षा योजना झलक'
                    : 'DEMO DATA · Preview Calculation'
                  : isHi
                  ? 'व्यक्तिगत खेत सुरक्षा योजना'
                  : 'Personalized Farm Winter Plan'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {new Date(plan.generatedAt).toLocaleString()}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3.5">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#183D2B]">
                {isHi ? 'मौसम स्थिति:' : 'Winter Condition:'}{' '}
                {conditionObj ? (isHi ? conditionObj.hi : conditionObj.en) : plan.winterCondition}
              </h3>
              <RiskLabel risk={plan.overallRiskLevel} lang={language} />
            </div>
          </div>

          {onPlayVoiceSummary && (
            <button
              type="button"
              onClick={onPlayVoiceSummary}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#183D2B] px-5 py-2.5 text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C] transition-colors whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
              <span>
                {isSpeaking
                  ? isHi
                    ? 'आवाज़ रोकें'
                    : 'Stop Voice Alert'
                  : isHi
                  ? 'आवाज़ में निर्देश सुनें'
                  : 'Play Voice Alert'}
              </span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#183D2B]/12">
          <div>
            <p className="text-sm text-[#183D2B]/75">{isHi ? 'तैयारी पूर्ण' : 'Completed Steps'}</p>
            <p className="mt-0.5 font-mono tabular-nums text-2xl font-bold text-[#183D2B]">
              {completedCount} / {prioritySequence.length}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#183D2B]/75">{isHi ? 'तुरंत करने योग्य' : 'Ready With Stock'}</p>
            <p className="mt-0.5 font-mono tabular-nums text-2xl font-bold text-[#183D2B]">
              {readyToActSteps}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#183D2B]/75">{isHi ? 'मदद आवश्यक' : 'Need Extra Support'}</p>
            <p className="mt-0.5 font-mono tabular-nums text-2xl font-bold text-[#183D2B]">
              {needsHelpSteps}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#183D2B]/75">{isHi ? 'संसाधन कमी' : 'Active Shortages'}</p>
            <p className="mt-0.5 font-mono tabular-nums text-2xl font-bold text-[#183D2B]">
              {resourceGaps.filter((g) => g.status === 'Shortage').length}
            </p>
          </div>
        </div>

        {/* Tonight's Action Window Split */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="rounded-xl border border-[#E8A72E]/60 bg-[#F5F0E6] p-4 space-y-2.5">
            <p className="inline-flex items-center gap-2 text-base font-bold text-[#183D2B]">
              <Clock className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
              <span>{isHi ? 'सूर्यास्त से पहले करें (शाम 5:30 तक)' : 'Do Before Sunset (Before 5:30 PM)'}</span>
            </p>
            {beforeSunsetSteps.length === 0 ? (
              <p className="text-sm text-[#183D2B]/75">
                {isHi ? 'कोई तत्काल सूर्यास्त-पूर्व कदम नहीं।' : 'No urgent pre-sunset tasks.'}
              </p>
            ) : (
              <ul className="space-y-1.5 text-base text-[#183D2B]">
                {beforeSunsetSteps.map((st) => (
                  <li key={st.id} className="font-semibold">
                    #{st.order} · {t(st.title, language)}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-[#183D2B]/15 bg-[#F5F0E6] p-4 space-y-2.5">
            <p className="inline-flex items-center gap-2 text-base font-bold text-[#183D2B]">
              <Sunrise className="w-5 h-5 text-[#183D2B]" aria-hidden="true" />
              <span>{isHi ? 'रात व सुबह जांच का समय' : 'Overnight / Morning Window'}</span>
            </p>
            {overnightMorningSteps.length === 0 ? (
              <p className="text-sm text-[#183D2B]/75">
                {isHi
                  ? 'कल सुबह फसल और बिछावन की जांच करें।'
                  : 'Inspect nursery covers and shed bedding tomorrow morning.'}
              </p>
            ) : (
              <ul className="space-y-1.5 text-base text-[#183D2B]">
                {overnightMorningSteps.map((st) => (
                  <li key={st.id} className="font-semibold">
                    #{st.order} · {t(st.title, language)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* PRIORITIZED VISUAL RECOMMENDATION CARDS GROUPED INTO 3 TIER SECTIONS */}
      <section aria-labelledby="priority-seq-heading" className="space-y-6">
        <div className="flex items-center gap-3">
          <ListOrdered className="w-6 h-6 text-[#183D2B]" aria-hidden="true" />
          <h3 id="priority-seq-heading" className="font-display text-xl sm:text-2xl font-bold text-[#183D2B]">
            {isHi
              ? 'प्राथमिकता के अनुसार सुरक्षा कार्य'
              : 'Prioritized Action Plan & Visual Guides'}
          </h3>
        </div>

        <div className="space-y-8">
          {groupedSections.map((group, groupIdx) => (
            <div key={group.tier} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#183D2B]/15 pb-3">
                <div>
                  <h4 className="font-display text-lg sm:text-xl font-bold text-[#183D2B]">
                    {isHi ? group.titleHi : group.titleEn}
                  </h4>
                  <p className="text-sm sm:text-base text-[#183D2B]/80">
                    {isHi ? group.descHi : group.descEn}
                  </p>
                </div>
                <TierLabel tier={group.tier} lang={language} />
              </div>

              <div className="space-y-5">
                {group.steps.map((step, idx) => {
                  const currentStatus = actionStatuses[step.ruleId] ?? 'not_started';
                  const guideVisible = expandedGuides[step.id] ?? (groupIdx === 0 && idx === 0);
                  const targetDisplay = step.targetLabel
                    ? t(step.targetLabel, language)
                    : step.targetName;

                  return (
                    <article
                      key={step.id}
                      className="rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#183D2B]/10 pb-3.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#183D2B] text-base font-mono font-bold text-[#E8A72E] tabular-nums">
                            #{step.order}
                          </span>
                          <TierLabel tier={step.tier} lang={language} />
                          {targetDisplay && (
                            <span className="text-sm font-semibold text-[#183D2B]/80">
                              · {targetDisplay}
                            </span>
                          )}
                          {step.timingLabel && (
                            <span className="text-sm text-[#183D2B]/75">
                              · {t(step.timingLabel, language)}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-sm font-bold px-3 py-1 rounded-md ${
                              step.feasibility === 'Ready'
                                ? 'bg-[#183D2B]/10 text-[#183D2B]'
                                : 'bg-[#E8A72E]/25 text-[#183D2B]'
                            }`}
                          >
                            {step.feasibility === 'Ready'
                              ? isHi
                                ? 'संसाधन उपलब्ध'
                                : 'Ready with Current Stock'
                              : step.feasibility === 'Partial'
                              ? isHi
                                ? 'आंशिक संसाधन'
                                : 'Partial Resources'
                              : isHi
                              ? 'कमी — विकल्प अपनाएं'
                              : 'Shortage — Use Fallback'}
                          </span>
                        </div>
                      </div>

                      <div>
                        <h5 className="font-display text-xl font-bold text-[#183D2B]">
                          {t(step.title, language)}
                        </h5>
                        <p className="mt-2 text-base leading-relaxed text-[#183D2B]/90">
                          {t(step.instruction, language)}
                        </p>
                        <p className="mt-2 text-sm sm:text-base text-[#183D2B]/80">
                          <strong className="text-[#183D2B]">
                            {isHi ? 'यह प्राथमिकता क्यों है:' : 'Why generated:'}
                          </strong>{' '}
                          {t(step.whyThisPriority, language)}
                        </p>
                      </div>

                      {Array.isArray(step.actionBullets) && step.actionBullets.length > 0 && (
                        <div className="rounded-xl bg-[#F5F0E6] border border-[#183D2B]/10 p-4 space-y-2">
                          <p className="text-sm font-bold uppercase tracking-wider text-[#183D2B]/75">
                            {isHi ? 'व्यावहारिक कदम' : 'Practical Field Steps'}
                          </p>
                          <ul className="space-y-2 text-base text-[#183D2B]/90 leading-relaxed">
                            {step.actionBullets.map((b, bIdx) => (
                              <li key={b?.en ?? `bullet-${bIdx}`} className="flex items-start gap-2">
                                <span className="text-[#E8A72E] font-bold">•</span>
                                <span>{t(b, language)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {(step.requiredSummary || step.fallbackAlternative) && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 text-sm">
                          {step.requiredSummary && (
                            <div className="lg:col-span-7 rounded-xl bg-[#F5F0E6] border border-[#183D2B]/10 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono tabular-nums">
                              <div>
                                <p className="font-sans text-sm text-[#183D2B]/70">
                                  {isHi ? 'आवश्यक:' : 'Required:'}
                                </p>
                                <p className="mt-0.5 text-sm font-bold text-[#183D2B]">
                                  {t(step.requiredSummary, language)}
                                </p>
                              </div>
                              <div>
                                <p className="font-sans text-sm text-[#183D2B]/70">
                                  {isHi ? 'उपलब्ध/आवंटित:' : 'Allocated:'}
                                </p>
                                <p className="mt-0.5 text-sm font-bold text-[#183D2B]">
                                  {t(step.availableSummary, language)}
                                </p>
                              </div>
                              <div>
                                <p className="font-sans text-sm text-[#183D2B]/70">
                                  {isHi ? 'शेष कमी:' : 'Shortage:'}
                                </p>
                                <p className="mt-0.5 text-sm font-bold text-[#183D2B]">
                                  {t(step.shortageSummary, language)}
                                </p>
                              </div>
                            </div>
                          )}

                          {step.fallbackAlternative && (
                            <div className="lg:col-span-5 rounded-xl bg-[#F5F0E6] border border-[#183D2B]/10 p-4">
                              <p className="text-sm font-bold text-[#183D2B]">
                                {isHi ? 'संसाधन कम होने पर सुरक्षित विकल्प' : 'Safe Fallback Alternative'}
                              </p>
                              <p className="mt-1 text-sm leading-relaxed text-[#183D2B]/85">
                                {t(step.fallbackAlternative, language)}
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {step.safetyWarning && (
                        <div className="flex items-start gap-2.5 rounded-lg bg-[#E8A72E]/20 border border-[#E8A72E]/50 p-3.5 text-sm sm:text-base text-[#183D2B]">
                          <AlertTriangle className="w-5 h-5 text-[#183D2B] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{t(step.safetyWarning, language)}</span>
                        </div>
                      )}

                      {/* Completion Status + Visual Guide Toggle + Village Help Shortcut */}
                      <div className="pt-3 border-t border-[#183D2B]/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        {onChangeActionStatus ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#183D2B]/75 mr-1">
                              {isHi ? 'स्थिति:' : 'Status:'}
                            </span>
                            {(
                              [
                                { key: 'not_started', en: 'Pending', hi: 'बाकी' },
                                { key: 'in_progress', en: 'In Progress', hi: 'जारी है' },
                                { key: 'completed', en: 'Done ✓', hi: 'पूरा हुआ ✓' },
                                { key: 'resource_unavailable', en: 'Need Help', hi: 'मदद चाहिए' },
                              ] as Array<{ key: ActionCompletionStatus; en: string; hi: string }>
                            ).map((opt) => (
                              <button
                                key={opt.key}
                                type="button"
                                onClick={() => onChangeActionStatus(step.ruleId, opt.key)}
                                className={`min-h-[44px] px-3.5 py-2 rounded-lg text-sm font-bold border transition-colors ${
                                  currentStatus === opt.key
                                    ? opt.key === 'completed'
                                      ? 'bg-[#183D2B] text-[#E8A72E] border-[#183D2B]'
                                      : 'bg-[#E8A72E]/35 text-[#183D2B] border-[#183D2B]'
                                    : 'bg-[#F5F0E6] text-[#183D2B]/80 border-[#183D2B]/20 hover:border-[#E8A72E]'
                                }`}
                              >
                                {isHi ? opt.hi : opt.en}
                              </button>
                            ))}

                            {(currentStatus === 'resource_unavailable' || step.feasibility !== 'Ready') && (
                              <Link
                                to="/app/village"
                                className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#E8A72E] px-4 py-2 text-sm font-bold text-[#183D2B] hover:bg-[#E8A72E]/90"
                              >
                                <Handshake className="w-4 h-4" aria-hidden="true" />
                                <span>{isHi ? 'गाँव सहयोग से मांगें' : 'Ask Village Pool'}</span>
                              </Link>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm text-[#183D2B]/70 font-mono">{step.ruleId}</span>
                        )}

                        {step.visualGuideId && (
                          <button
                            type="button"
                            onClick={() => toggleGuide(step.id)}
                            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-4 py-2 text-sm font-bold text-[#183D2B] hover:border-[#E8A72E] shrink-0"
                          >
                            <Eye className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                            <span>
                              {guideVisible
                                ? isHi
                                  ? 'चित्र व निर्देश छिपाएं'
                                  : 'Hide Visual Guide'
                                : isHi
                                ? 'चित्र व निर्देश देखें'
                                : 'Show Visual Guide'}
                            </span>
                          </button>
                        )}
                      </div>

                      {guideVisible && step.visualGuideId && (
                        <VisualGuidanceCard guideId={step.visualGuideId} language={language} />
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* YOUR FARM'S RESOURCE REALITY (Mobile-Friendly Cards + Desktop Table) */}
      <section aria-labelledby="resource-reality-heading" className="space-y-4">
        <div className="flex items-start gap-3">
          <BookOpen className="w-6 h-6 text-[#183D2B] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 id="resource-reality-heading" className="font-display text-xl sm:text-2xl font-bold text-[#183D2B]">
              {isHi ? 'आपके खेत के संसाधन और कमी का हिसाब' : "Your Farm's Resource Reality"}
            </h3>
            <p className="text-sm sm:text-base text-[#183D2B]/80">
              {isHi
                ? 'उपलब्ध स्टॉक, सुरक्षा रिज़र्व, उपयोग योग्य मात्रा, कमी और अतिरिक्त सामान का पूरा हिसाब।'
                : 'Transparent breakdown of Available Stock, Safety Reserve, Usable Quantity, Shortage, and Safe Surplus.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-base">
          <div className="rounded-xl border border-[#183D2B]/14 bg-[#FAF7F0] p-4 space-y-1.5">
            <p className="font-bold text-[#183D2B] inline-flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#183D2B]" aria-hidden="true" />
              <span>{isHi ? 'पर्याप्त संसाधन' : 'Resources Sufficient'}</span>
            </p>
            <p className="text-sm sm:text-base text-[#183D2B]/85">
              {sufficientItems.length > 0
                ? sufficientItems.map((g) => t(g.label, language).split(' (')[0]).join(', ')
                : isHi
                ? 'कोई नहीं'
                : 'None yet'}
            </p>
          </div>

          <div className="rounded-xl border border-[#E8A72E]/60 bg-[#FAF7F0] p-4 space-y-1.5">
            <p className="font-bold text-[#183D2B] inline-flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
              <span>{isHi ? 'सीमित या कम संसाधन' : 'Limited / Critical Shortages'}</span>
            </p>
            <p className="text-sm sm:text-base text-[#183D2B]/85">
              {tightOrShortItems.length > 0
                ? tightOrShortItems
                    .map((g) => `${t(g.label, language).split(' (')[0]} (-${g.shortage})`)
                    .join(', ')
                : isHi
                ? 'कोई गंभीर कमी नहीं'
                : 'No critical shortages'}
            </p>
          </div>

          <div className="rounded-xl border border-[#183D2B]/14 bg-[#FAF7F0] p-4 space-y-1.5">
            <p className="font-bold text-[#183D2B]">
              {isHi ? 'अपुष्ट / अनिश्चित स्टॉक' : 'Unverified / "Not Sure" Stock'}
            </p>
            <p className="text-sm sm:text-base text-[#183D2B]/85">
              {notSureItems.length > 0
                ? notSureItems.map((g) => t(g.label, language).split(' (')[0]).join(', ')
                : isHi
                ? 'सभी संसाधन जांचे गए'
                : 'All quantities verified'}
            </p>
          </div>
        </div>

        {/* Mobile Cards for Resource Reality (< md) */}
        <div className="space-y-3 md:hidden">
          {resourceGaps.map((gap) => {
            const unitLabel = t(gap.unit, language);
            const availDisplay =
              gap.availabilityState === 'not_sure' || gap.rawAvailable === null
                ? isHi
                  ? 'निश्चित नहीं'
                  : 'Not sure'
                : gap.resourceKey === 'budgetInr'
                ? `₹${gap.available}`
                : `${gap.available} ${unitLabel}`;
            const safeSurp = gap.safeSurplus ?? 0;

            return (
              <div
                key={gap.resourceKey}
                className="rounded-xl border border-[#183D2B]/15 bg-[#FAF7F0] p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-base font-bold text-[#183D2B]">{t(gap.label, language)}</p>
                  <span
                    className={`px-2.5 py-0.5 rounded text-sm font-bold shrink-0 ${
                      gap.shortage > 0
                        ? 'bg-[#E8A72E]/35 text-[#183D2B]'
                        : 'bg-[#183D2B]/10 text-[#183D2B]'
                    }`}
                  >
                    {translateGapStatus(gap.status)}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-lg bg-[#F5F0E6] p-3 text-sm font-mono tabular-nums">
                  <div>
                    <p className="font-sans text-[#183D2B]/70">{isHi ? 'उपलब्ध' : 'Available'}</p>
                    <p className="font-bold text-[#183D2B]">{availDisplay}</p>
                  </div>
                  <div>
                    <p className="font-sans text-[#183D2B]/70">{isHi ? 'आवश्यक' : 'Required'}</p>
                    <p className="font-bold text-[#183D2B]">
                      {gap.required === null ? '—' : `${gap.required} ${unitLabel}`}
                    </p>
                  </div>
                  <div>
                    <p className="font-sans text-[#183D2B]/70">{isHi ? 'अंतर' : 'Balance'}</p>
                    <p className="font-bold text-[#183D2B]">
                      {gap.shortage > 0
                        ? `-${gap.shortage} ${unitLabel}`
                        : safeSurp > 0
                        ? `+${safeSurp} ${unitLabel}`
                        : '0'}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-[#183D2B]/85 leading-relaxed">
                  {t(gap.alternativeAction ?? gap.suggestedNextStep, language)}
                </p>

                {gap.shortage > 0 && gap.resourceKey !== 'budgetInr' && (
                  <Link
                    to={`/app/village?need=${gap.resourceKey}&qty=${Math.ceil(gap.shortage)}`}
                    className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E8A72E] px-4 py-2 text-base font-bold text-[#183D2B] hover:bg-[#E8A72E]/90"
                  >
                    <Handshake className="w-5 h-5" aria-hidden="true" />
                    <span>{isHi ? 'गाँव सहयोग से मांगें →' : 'Request in Village Pool →'}</span>
                  </Link>
                )}
              </div>
            );
          })}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hidden md:block overflow-x-auto rounded-xl border border-[#183D2B]/14 bg-[#FAF7F0]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#183D2B]/14 bg-[#F5F0E6] text-sm font-bold text-[#183D2B]/85">
                <th className="py-3.5 px-4">{isHi ? 'संसाधन' : 'Resource'}</th>
                <th className="py-3.5 px-4 text-right">{isHi ? 'उपलब्ध' : 'Available'}</th>
                <th className="py-3.5 px-4 text-right">{isHi ? 'सुरक्षा रिज़र्व' : 'Reserve'}</th>
                <th className="py-3.5 px-4 text-right">{isHi ? 'उपयोग योग्य' : 'Usable'}</th>
                <th className="py-3.5 px-4 text-right">{isHi ? 'आवश्यक' : 'Required'}</th>
                <th className="py-3.5 px-4 text-right">{isHi ? 'कमी / अतिरिक्त' : 'Gap / Surplus'}</th>
                <th className="py-3.5 px-4">{isHi ? 'स्थिति व सहयोग' : 'Status & Village Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#183D2B]/10 text-sm">
              {resourceGaps.map((gap) => {
                const unitLabel = t(gap.unit, language);
                const availDisplay =
                  gap.availabilityState === 'not_sure' || gap.rawAvailable === null
                    ? isHi
                      ? 'निश्चित नहीं'
                      : 'Not sure'
                    : gap.resourceKey === 'budgetInr'
                    ? `₹${gap.available}`
                    : `${gap.available} ${unitLabel}`;
                const safetyRes = gap.safetyReserve ?? 0;
                const safeSurp = gap.safeSurplus ?? 0;

                return (
                  <tr key={gap.resourceKey} className="hover:bg-[#F5F0E6]/75 transition-colors align-top">
                    <td className="py-4 px-4">
                      <p className="font-bold text-base text-[#183D2B]">{t(gap.label, language)}</p>
                      {gap.formulaNote && (
                        <p className="mt-1 text-sm text-[#183D2B]/70">{t(gap.formulaNote, language)}</p>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums font-semibold">
                      {availDisplay}
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums text-[#183D2B]/80">
                      {safetyRes > 0 ? `${safetyRes} ${unitLabel}` : '0'}
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums font-semibold text-[#183D2B]">
                      {gap.usableQuantity == null ? '—' : `${gap.usableQuantity} ${unitLabel}`}
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums text-[#183D2B]/85">
                      {gap.required === null
                        ? isHi
                          ? 'लागू नहीं'
                          : 'N/A'
                        : `${gap.required} ${unitLabel}`}
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums font-bold">
                      {gap.shortage > 0 ? (
                        <span className="text-[#183D2B] bg-[#E8A72E]/30 px-2.5 py-1 rounded">
                          -{gap.shortage} {unitLabel}
                        </span>
                      ) : safeSurp > 0 ? (
                        <span className="text-[#183D2B]">
                          +{safeSurp} {unitLabel}
                        </span>
                      ) : (
                        '0'
                      )}
                    </td>
                    <td className="py-4 px-4 max-w-xs space-y-2">
                      <p className="font-bold text-base text-[#183D2B]">
                        {translateGapStatus(gap.status)}
                      </p>
                      <p className="text-sm leading-relaxed text-[#183D2B]/80">
                        {t(gap.alternativeAction ?? gap.suggestedNextStep, language)}
                      </p>
                      {gap.shortage > 0 && gap.resourceKey !== 'budgetInr' && (
                        <Link
                          to={`/app/village?need=${gap.resourceKey}&qty=${Math.ceil(gap.shortage)}`}
                          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg bg-[#E8A72E] px-3.5 py-2 text-sm font-bold text-[#183D2B] hover:bg-[#E8A72E]/90"
                        >
                          <Handshake className="w-4 h-4" aria-hidden="true" />
                          <span>{isHi ? 'गाँव सहयोग से मांगें →' : 'Request in Village Pool →'}</span>
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Livestock & Crop Priority Summary Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {plan.livestockPriorities.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-[#183D2B]" aria-hidden="true" />
              <h3 className="font-display text-xl font-bold text-[#183D2B]">
                {isHi ? 'पशुधन मूल्यांकन सारांश' : 'Livestock Evaluation Summary'}
              </h3>
            </div>
            <div className="space-y-3">
              {plan.livestockPriorities.map((item) => (
                <article
                  key={item.livestockId}
                  className="rounded-xl border border-[#183D2B]/14 bg-[#FAF7F0] p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-lg font-bold text-[#183D2B]">
                      {item.count} × {translateAnimalName(item.animalKey, item.animalType, item.count, language)}
                    </h4>
                    <RiskLabel risk={item.riskCategory} lang={language} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-[#183D2B]/80">
                    <span>{translateVulnerability(item.vulnerability, language)}</span>
                    <span aria-hidden="true">·</span>
                    <FeasibilityLabel status={item.feasibilityStatus} lang={language} />
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {plan.cropPriorities.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Sprout className="w-6 h-6 text-[#183D2B]" aria-hidden="true" />
              <h3 className="font-display text-xl font-bold text-[#183D2B]">
                {isHi ? 'फसल मूल्यांकन सारांश' : 'Crop Evaluation Summary'}
              </h3>
            </div>
            <div className="space-y-3">
              {plan.cropPriorities.map((crop) => (
                <article
                  key={crop.cropId}
                  className="rounded-xl border border-[#183D2B]/14 bg-[#FAF7F0] p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-lg font-bold text-[#183D2B]">
                      {translateCropName(crop.cropKey, crop.cropName, language)}
                    </h4>
                    <RiskLabel risk={crop.riskCategory} lang={language} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-[#183D2B]/80 font-mono tabular-nums">
                    <span>
                      {crop.areaAcres} {isHi ? 'एकड़' : 'acres'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans">{translateGrowthStage(crop.growthStage, language)}</span>
                    <span aria-hidden="true">·</span>
                    <FeasibilityLabel status={crop.feasibilityStatus} lang={language} />
                  </div>
                  {!crop.verifiedCalculationAvailable && (
                    <div className="rounded-lg bg-[#E8A72E]/15 border border-[#E8A72E]/40 p-3 text-sm text-[#183D2B]">
                      {isHi
                        ? 'सामान्य कृषि मार्गदर्शन: निश्चित सामग्री मात्रा गणना लागू नहीं।'
                        : 'Guidance-only rule: quantitative material requirement is not calculated for this crop/stage.'}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Safety Disclaimer */}
      <div className="rounded-xl bg-[#183D2B] p-5 sm:p-6 text-[#F5F0E6]">
        <p className="text-sm font-bold uppercase tracking-wider text-[#E8A72E]">
          {isHi ? 'कृषि सुरक्षा एवं पारदर्शिता सूचना' : 'Agricultural Safety & Transparency Boundary'}
        </p>
        <p className="mt-2 text-base leading-relaxed text-[#F5F0E6]/90">
          {t(plan.safetyDisclaimer, language)}
        </p>
      </div>
    </div>
  );
};
