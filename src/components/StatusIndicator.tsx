import React from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import type { ActionTier, FeasibilityStatus, LanguageCode, RiskCategory } from '../types/khetkavach';
import { translateRisk, translateTier } from '../i18n/translations';

export const RiskLabel: React.FC<{ risk: RiskCategory; lang?: LanguageCode }> = ({
  risk,
  lang = 'en',
}) => {
  const label = translateRisk(risk, lang);
  switch (risk) {
    case 'Critical':
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#183D2B] bg-[#E8A72E]/30 px-3 py-1 rounded-md">
          <ShieldAlert className="w-4 h-4 shrink-0 text-[#183D2B]" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'High':
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#183D2B] bg-[#E8A72E]/20 px-3 py-1 rounded-md">
          <AlertTriangle className="w-4 h-4 shrink-0 text-[#183D2B]" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Moderate':
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#183D2B]/85 px-1">
          <Info className="w-4 h-4 shrink-0 text-[#E8A72E]" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Low':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#183D2B] px-1">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#183D2B]" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
  }
};

export const FeasibilityLabel: React.FC<{ status: FeasibilityStatus; lang?: LanguageCode }> = ({
  status,
  lang = 'en',
}) => {
  if (status === 'Feasible') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#183D2B]">
        <CheckCircle2 className="w-4 h-4 shrink-0 text-[#183D2B]" aria-hidden="true" />
        <span>{lang === 'hi' ? 'संसाधन उपलब्ध' : 'Resources Ready'}</span>
      </span>
    );
  }
  if (status === 'Partially Covered') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#183D2B]">
        <AlertTriangle className="w-4 h-4 shrink-0 text-[#E8A72E]" aria-hidden="true" />
        <span>{lang === 'hi' ? 'आंशिक उपलब्ध' : 'Partially Covered'}</span>
      </span>
    );
  }
  if (status === 'Guidance Only') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#183D2B]/80">
        <Info className="w-4 h-4 shrink-0 text-[#183D2B]/70" aria-hidden="true" />
        <span>{lang === 'hi' ? 'केवल मार्गदर्शन' : 'Guidance Only'}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#183D2B]">
      <AlertTriangle className="w-4 h-4 shrink-0 text-[#E8A72E]" aria-hidden="true" />
      <span>{lang === 'hi' ? 'संसाधन की कमी' : 'Resource Shortage'}</span>
    </span>
  );
};

export const TierLabel: React.FC<{ tier: ActionTier; lang?: LanguageCode }> = ({
  tier,
  lang = 'en',
}) => {
  const label = translateTier(tier, lang);
  if (tier === 'Immediate') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-bold tracking-wide text-[#183D2B]">
        <ShieldAlert className="w-4 h-4 shrink-0 text-[#E8A72E]" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  if (tier === 'High Priority') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-bold tracking-wide text-[#183D2B]/85">
        <AlertTriangle className="w-4 h-4 shrink-0 text-[#E8A72E]" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-wide text-[#183D2B]/80">
      <CheckCircle2 className="w-4 h-4 shrink-0 text-[#183D2B]" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
