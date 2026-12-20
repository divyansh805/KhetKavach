import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  CloudOff,
  Filter,
  Handshake,
  Info,
  MapPin,
  PackageCheck,
  PackagePlus,
  RefreshCw,
  Send,
  ShieldAlert,
  Wifi,
  XCircle,
} from 'lucide-react';
import { RiskLabel } from '../../components/StatusIndicator';
import { useFarmContext } from '../../context/FarmContext';
import { localizeDemoLabel } from '../../data/villageSupportData';
import { t, translateMatchStatus, UI_COPY } from '../../i18n/translations';
import type {
  BilingualText,
  MatchStatus,
  ResourceKey,
  RiskCategory,
  VillageResourceListing,
} from '../../types/khetkavach';

const TRUST_NOTICE_HI =
  'नाम और गाँव स्वयं दर्ज किए गए हैं; पहचान सत्यापित नहीं है। साझा संसाधन लेने या देने से पहले दूसरे किसान से संपर्क कर पुष्टि करें।';
const TRUST_NOTICE_EN =
  'Names and villages are self-reported; identity is not verified. Please contact and verify with the other farmer before picking up or handing over shared resources.';

interface MaterialMeta {
  key: Exclude<ResourceKey, 'budgetInr'>;
  label: BilingualText;
  unit: BilingualText;
}

const VILLAGE_MATERIALS: MaterialMeta[] = [
  {
    key: 'dryStrawKg',
    label: { en: 'Dry Straw (Paddy / Wheat)', hi: 'सूखा पुआल / पराली' },
    unit: { en: 'kg', hi: 'किग्रा' },
  },
  {
    key: 'coveringSheets',
    label: { en: 'Tarpaulin / Crop Covers', hi: 'तिरपाल / फसल कवर' },
    unit: { en: 'sheets', hi: 'चादरें' },
  },
  {
    key: 'fodderKg',
    label: { en: 'Dry / Green Fodder', hi: 'पशु चारा / भूसा' },
    unit: { en: 'kg', hi: 'किग्रा' },
  },
  {
    key: 'mulchKg',
    label: { en: 'Organic Field Mulch', hi: 'जैविक मल्च / पत्तियाँ' },
    unit: { en: 'kg', hi: 'किग्रा' },
  },
  {
    key: 'labourUnits',
    label: { en: 'Helping Hands / Labour', hi: 'कृषि श्रम / मदद' },
    unit: { en: 'person-days', hi: 'व्यक्ति-दिवस' },
  },
];

export const VillageCooperationPage: React.FC = () => {
  const {
    language,
    farmProfile,
    isProfileEmpty,
    latestPlan,
    isDemoMode,
    isOnline,
    villageListings,
    nearbyShortages,
    villageMatches,
    transferHistory,
    villageFromServer,
    villagePersistenceDisclosure,
    refreshVillageState,
    requestVillageResource,
    publishFarmRequest,
    publishFarmSurplusOffer,
    updateMatchStatus,
    updateListingStatus,
    updateShortageStatus,
  } = useFarmContext();
  const isHi = language === 'hi';
  const [searchParams] = useSearchParams();

  // Collapsed by default so summary-first & 2 tap-cards stay clean; auto-opens only if ?need= is set
  const [openForm, setOpenForm] = useState<'none' | 'request' | 'offer'>('none');
  const [materialFilter, setMaterialFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Form 1: Request Resources state
  const [reqMaterial, setReqMaterial] = useState<Exclude<ResourceKey, 'budgetInr'>>('coveringSheets');
  const [reqQty, setReqQty] = useState<number>(2);
  const [reqVillage, setReqVillage] = useState<string>(
    () => [farmProfile.location.village, farmProfile.location.district].filter(Boolean).join(', ')
  );
  const [reqByDate, setReqByDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [reqUrgency, setReqUrgency] = useState<RiskCategory>('High');
  const [reqNotes, setReqNotes] = useState<string>('');
  const [reqContact, setReqContact] = useState<string>('');

  // Form 2: Offer Surplus state
  const [offerMaterial, setOfferMaterial] = useState<Exclude<ResourceKey, 'budgetInr'>>('dryStrawKg');
  const [offerQty, setOfferQty] = useState<number>(10);
  const [offerTermsType, setOfferTermsType] = useState<'free' | 'exchange' | 'deposit'>('free');
  const [offerContact, setOfferContact] = useState<string>('');

  // Direct listing claim modal state
  const [requestTarget, setRequestTarget] = useState<VillageResourceListing | null>(null);
  const [claimQty, setClaimQty] = useState<number>(1);
  const [claimDate, setClaimDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [claimNotes, setClaimNotes] = useState<string>('');
  const [claimContact, setClaimContact] = useState<string>('');

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    tone: 'success' | 'warning';
    text: string;
  } | null>(null);

  // Sync URL ?need=&qty= prefill from Winter Planner shortages
  useEffect(() => {
    const needParam = searchParams.get('need');
    const qtyParam = searchParams.get('qty');
    const matched = VILLAGE_MATERIALS.find((m) => m.key === needParam);
    if (matched) {
      setOpenForm('request');
      setReqMaterial(matched.key);
      if (qtyParam && Number(qtyParam) > 0) {
        setReqQty(Math.ceil(Number(qtyParam)));
      }
    }
  }, [searchParams]);

  useEffect(() => {
    const def = [farmProfile.location.village, farmProfile.location.district]
      .filter(Boolean)
      .join(', ');
    setReqVillage(def);
  }, [isDemoMode, farmProfile.location.village, farmProfile.location.district]);

  const safetyReservePct = farmProfile.safetyReservePct ?? 15;

  // Dynamic Safe Surplus = max(0, Usable - Own Need - Safety Reserve)
  const surplusByMaterial = useMemo(() => {
    const map: Record<string, { usable: number; required: number; reserve: number; safeSurplus: number }> = {};
    if (latestPlan && !isProfileEmpty) {
      for (const gap of latestPlan.resourceGaps) {
        if (gap.resourceKey === 'budgetInr') continue;
        map[gap.resourceKey] = {
          usable: gap.usableQuantity ?? gap.available ?? 0,
          required: gap.required ?? 0,
          reserve: gap.safetyReserve ?? 0,
          safeSurplus: Math.max(0, Math.floor(gap.safeSurplus ?? 0)),
        };
      }
    }
    return map;
  }, [latestPlan, isProfileEmpty]);

  const selectedOfferInfo = surplusByMaterial[offerMaterial] ?? {
    usable: 0,
    required: 0,
    reserve: 0,
    safeSurplus: 0,
  };

  useEffect(() => {
    if (selectedOfferInfo.safeSurplus > 0) {
      setOfferQty((prev) => Math.max(1, Math.min(selectedOfferInfo.safeSurplus, prev || 1)));
    } else {
      setOfferQty(0);
    }
  }, [offerMaterial, selectedOfferInfo.safeSurplus]);

  const farmShortages = useMemo(() => {
    if (!latestPlan || isProfileEmpty) return [];
    return latestPlan.resourceGaps.filter((g) => g.status === 'Shortage' && g.shortage > 0);
  }, [latestPlan, isProfileEmpty]);

  const totalSafeSurplusCount = useMemo(() => {
    return Object.values(surplusByMaterial).filter((v) => v.safeSurplus > 0).length;
  }, [surplusByMaterial]);

  const activeAvailableListings = useMemo(
    () =>
      villageListings.filter(
        (l) => l.quantityAvailable > 0 && (l.status ?? 'available') === 'available'
      ),
    [villageListings]
  );

  const handlePublishRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reqQty <= 0 || submitting) return;
    setSubmitting(true);
    try {
      const mat = VILLAGE_MATERIALS.find((m) => m.key === reqMaterial) || VILLAGE_MATERIALS[0];
      const res = await publishFarmRequest({
        resourceKey: mat.key,
        resourceLabel: mat.label,
        quantity: reqQty,
        unit: mat.unit,
        location: reqVillage || (isHi ? 'मेरा गाँव' : 'My Village'),
        requiredByDate: reqByDate,
        notes: reqNotes.trim() || undefined,
        contactMethod: reqContact.trim() || undefined,
        urgency: reqUrgency,
      });

      if (!res.ok) {
        setFeedbackBanner({
          tone: 'warning',
          text:
            res.error ||
            (isHi ? 'अनुरोध प्रकाशित नहीं हो सका।' : 'Could not publish request.'),
        });
        return;
      }

      setReqNotes('');
      setOpenForm('none');
      setFeedbackBanner({
        tone: res.queuedOffline ? 'warning' : 'success',
        text: res.queuedOffline
          ? isHi
            ? `${reqQty} ${mat.unit.hi} ${mat.label.hi} का अनुरोध ऑफ़लाइन कतार में सहेजा गया (पुष्टि नहीं हुई)। इंटरनेट आने पर सिंक होगा।`
            : `Saved request for ${reqQty} ${mat.unit.en} of ${mat.label.en} in offline queue (not confirmed yet).`
          : isHi
          ? `${reqQty} ${mat.unit.hi} ${mat.label.hi} की आवश्यकता प्रकाशित हुई। यदि गाँव पूल में उपलब्ध प्रस्ताव मिला तो नीचे मिलान में जुड़ गया है।`
          : `Published request for ${reqQty} ${mat.unit.en} of ${mat.label.en}. Any matching offer appears under Matches below.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublishOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    const maxSafe = selectedOfferInfo.safeSurplus;
    if (maxSafe <= 0 || offerQty <= 0 || offerQty > maxSafe || submitting) return;

    setSubmitting(true);
    try {
      const mat = VILLAGE_MATERIALS.find((m) => m.key === offerMaterial) || VILLAGE_MATERIALS[0];
      const termsMap: Record<'free' | 'exchange' | 'deposit', BilingualText> = {
        free: {
          en: 'Free community winter support after farm reserve',
          hi: 'स्वयं के रिज़र्व के बाद निःशुल्क गाँव सहयोग',
        },
        exchange: {
          en: 'Return or labour/straw exchange after cold wave',
          hi: 'शीतलहर के बाद वापसी या आपसी श्रम सहयोग',
        },
        deposit: {
          en: 'Temporary winter sharing on refundable trust deposit',
          hi: 'सर्दियों हेतु अस्थायी साझा उपयोग',
        },
      };

      const qtyOffered = Math.min(maxSafe, offerQty);
      const res = await publishFarmSurplusOffer({
        resourceKey: mat.key,
        resourceLabel: mat.label,
        quantity: qtyOffered,
        unit: mat.unit,
        terms: termsMap[offerTermsType],
        location: reqVillage,
        contactMethod: offerContact.trim() || undefined,
      });

      if (!res.ok) {
        setFeedbackBanner({
          tone: 'warning',
          text:
            res.error ||
            (isHi ? 'प्रस्ताव जोड़ा नहीं जा सका।' : 'Could not publish surplus offer.'),
        });
        return;
      }

      setOpenForm('none');
      setFeedbackBanner({
        tone: res.queuedOffline ? 'warning' : 'success',
        text: res.queuedOffline
          ? isHi
            ? `${qtyOffered} ${mat.unit.hi} ${mat.label.hi} का प्रस्ताव ऑफ़लाइन कतार में सहेजा गया (पुष्टि नहीं हुई)। इंटरनेट आने पर सिंक होगा।`
            : `Saved surplus offer in offline queue (not confirmed yet). It will sync automatically once online.`
          : isHi
          ? `${qtyOffered} ${mat.unit.hi} ${mat.label.hi} सुरक्षित अतिरिक्त सूची में जोड़ा गया (आपका ${safetyReservePct}% रिज़र्व सुरक्षित है)।`
          : `Listed ${qtyOffered} ${mat.unit.en} of ${mat.label.en} safely without touching your ${safetyReservePct}% reserve.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestTarget || claimQty <= 0 || submitting) return;

    if (!isDemoMode && !isOnline) {
      setFeedbackBanner({
        tone: 'warning',
        text: isHi
          ? 'साझा गाँव स्टॉक पर दावा पक्का करने के लिए इंटरनेट आवश्यक है ताकि एक ही सामान दो किसानों को आवंटित न हो।'
          : 'Internet connection is required to claim shared village stock safely without double allocation.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestVillageResource(requestTarget.id, claimQty, {
        requiredByDate: claimDate,
        notes: claimNotes.trim() || undefined,
        contactMethod: claimContact.trim() || undefined,
      });
      if (!res.ok) {
        setFeedbackBanner({
          tone: 'warning',
          text: res.conflict
            ? isHi
              ? `क्षमा करें, यह स्टॉक किसी अन्य किसान ने अभी आरक्षित कर लिया है। ताजा उपलब्ध मात्रा अपडेट कर दी गई है। (${res.error || ''})`
              : `Stock conflict: another farmer claimed this stock first. Live availability was refreshed. (${res.error || ''})`
            : res.error ||
              (isHi ? 'यह संसाधन स्टॉक अभी उपलब्ध नहीं है।' : 'This resource stock is no longer available.'),
        });
        setRequestTarget(null);
        return;
      }

      const displayDonor = localizeDemoLabel(requestTarget.donorName, language);
      setFeedbackBanner({
        tone: 'success',
        text: isHi
          ? `${displayDonor} से ${claimQty} ${t(requestTarget.unit, language)} के लिए दावा सुरक्षित किया गया।`
          : `Claim confirmed with ${displayDonor} for ${claimQty} ${t(requestTarget.unit, language)}.`,
      });
      setRequestTarget(null);
      setClaimNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMatchTransition = async (matchId: string, nextStatus: MatchStatus) => {
    if (!isDemoMode && !isOnline) {
      setFeedbackBanner({
        tone: 'warning',
        text: isHi
          ? 'साझा मिलान की स्थिति बदलने के लिए इंटरनेट आवश्यक है।'
          : 'Internet connection is required to update shared match status.',
      });
      return;
    }
    const res = await updateMatchStatus(matchId, nextStatus);
    if (!res.ok) {
      setFeedbackBanner({
        tone: 'warning',
        text:
          res.error ||
          (isHi ? 'स्थिति अपडेट नहीं हो सकी।' : 'Could not update match status.'),
      });
    }
  };

  const filteredMatches = useMemo(() => {
    return villageMatches.filter((m) => {
      const matOk = materialFilter === 'all' || m.resourceKey === materialFilter;
      const stOk = statusFilter === 'all' || m.status === statusFilter;
      return matOk && stOk;
    });
  }, [villageMatches, materialFilter, statusFilter]);

  const filteredListings = useMemo(() => {
    return villageListings.filter((l) => {
      const st = l.status ?? 'available';
      const matOk = materialFilter === 'all' || l.resourceKey === materialFilter;
      const stOk = statusFilter === 'all' || st === statusFilter;
      return matOk && stOk;
    });
  }, [villageListings, materialFilter, statusFilter]);

  const filteredShortages = useMemo(() => {
    return nearbyShortages.filter((s) => {
      const st = s.status ?? 'available';
      const matOk = materialFilter === 'all' || s.resourceKey === materialFilter;
      const stOk = statusFilter === 'all' || st === statusFilter;
      return matOk && stOk;
    });
  }, [nearbyShortages, materialFilter, statusFilter]);

  const formatShortDate = (iso?: string) => {
    if (!iso) return null;
    try {
      return new Date(iso).toLocaleDateString();
    } catch {
      return null;
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. HEADER & PERSISTENCE / CONNECTION DISCLOSURE */}
      <div className="rounded-2xl border border-[#E8A72E]/60 bg-[#FAF7F0] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <Handshake className="w-7 h-7 text-[#183D2B] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#183D2B]">
                  {t(UI_COPY.features.f2.title, language)} —{' '}
                  {isHi ? 'सामुदायिक संसाधन समन्वय' : 'Community Resource Coordination'}
                </h2>
                {isDemoMode && (
                  <span className="rounded-md bg-[#E8A72E]/35 px-2.5 py-0.5 text-sm font-bold text-[#183D2B]">
                    {isHi ? 'उदाहरण डेटा' : 'DEMO DATA'}
                  </span>
                )}
              </div>
              <p className="mt-1 text-base text-[#183D2B]/85">
                {isHi
                  ? 'ज़रूरत पड़ने पर संसाधन मांगें या सुरक्षा रिज़र्व के बाद बचा अतिरिक्त स्टॉक गाँव के साथ साझा करें।'
                  : 'Request urgently needed winter supplies or safely share post-reserve excess within your village.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="min-h-[44px] inline-flex items-center text-sm font-mono font-bold text-[#183D2B] bg-[#E8A72E]/30 px-3.5 py-2 rounded-xl whitespace-nowrap">
              {isHi ? `सुरक्षा रिज़र्व: ${safetyReservePct}%` : `Safety Reserve: ${safetyReservePct}%`}
            </span>
            <button
              type="button"
              onClick={() => void refreshVillageState()}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-3.5 py-2 text-sm font-semibold text-[#183D2B] hover:border-[#E8A72E]"
            >
              <RefreshCw className="w-4 h-4 text-[#183D2B]" aria-hidden="true" />
              <span>{isHi ? 'ताज़ा करें' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* Summary First: 3 High-Contrast Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
          <div className="rounded-xl border border-[#183D2B]/15 bg-[#F5F0E6] p-4 space-y-1">
            <p className="text-sm font-bold text-[#183D2B]/75">
              {isHi ? 'उपलब्ध गाँव स्टॉक' : 'Available Village Stock'}
            </p>
            {activeAvailableListings.length === 0 && !isDemoMode ? (
              <>
                <p className="text-base font-bold text-[#183D2B] pt-1">
                  {isHi ? 'अभी कोई उपलब्ध प्रस्ताव नहीं है।' : 'No active offers listed yet.'}
                </p>
                <p className="text-sm text-[#183D2B]/75">
                  {isHi
                    ? 'अतिरिक्त सामग्री जोड़ते ही सूची यहाँ दिखेगी।'
                    : 'Real offers appear here once farmers post supplies.'}
                </p>
              </>
            ) : (
              <>
                <p className="font-mono text-2xl sm:text-3xl font-bold text-[#183D2B] tabular-nums">
                  {activeAvailableListings.length}{' '}
                  <span className="font-sans text-base font-semibold">
                    {isHi ? 'सक्रिय प्रस्ताव' : 'active offers'}
                  </span>
                </p>
                <p className="text-sm text-[#183D2B]/80">
                  {isHi
                    ? 'तिरपाल, सूखा पुआल, चारा व श्रम सहयोग'
                    : 'Tarpaulin, dry straw, fodder & labour'}
                </p>
              </>
            )}
          </div>

          <div className="rounded-xl border border-[#183D2B]/15 bg-[#F5F0E6] p-4 space-y-1.5">
            <p className="text-sm font-bold text-[#183D2B]/75">
              {isHi ? 'मेरी कमियाँ और सुरक्षित अतिरिक्त' : 'My Shortages & Safe Surplus'}
            </p>
            {isProfileEmpty ? (
              <div className="space-y-1">
                <p className="text-base font-bold text-[#183D2B]">
                  {isHi ? 'अभी खेत की जानकारी नहीं जोड़ी गई है।' : 'No farm details have been added yet.'}
                </p>
                <Link
                  to="/app/planner"
                  className="inline-flex items-center text-sm font-bold text-[#183D2B] underline"
                >
                  {isHi ? 'खेत विवरण जोड़ें →' : 'Add farm details →'}
                </Link>
              </div>
            ) : (
              <>
                <p className="font-mono text-2xl sm:text-3xl font-bold text-[#183D2B] tabular-nums">
                  {farmShortages.length}{' '}
                  <span className="font-sans text-base font-semibold">
                    {isHi ? 'कमी' : 'shortage(s)'}
                  </span>{' '}
                  · {totalSafeSurplusCount}{' '}
                  <span className="font-sans text-base font-semibold">
                    {isHi ? 'अतिरिक्त' : 'surplus'}
                  </span>
                </p>
                <p className="text-sm text-[#183D2B]/80">
                  {isHi
                    ? 'साझा करने योग्य मात्रा = उपयोग योग्य − जरूरत − रिज़र्व'
                    : 'Safe Surplus = Usable − Own Need − Reserve'}
                </p>
              </>
            )}
          </div>

          <div className="rounded-xl border border-[#183D2B]/15 bg-[#F5F0E6] p-4 space-y-1">
            <p className="text-sm font-bold text-[#183D2B]/75">
              {isHi ? 'सक्रिय मिलान व हस्तांतरण' : 'Matches & Handovers'}
            </p>
            {villageMatches.length === 0 && transferHistory.length === 0 && !isDemoMode ? (
              <p className="text-base font-bold text-[#183D2B] pt-1">
                {isHi ? 'अभी कोई मिलान या रिकॉर्ड नहीं है।' : 'No matches or handover records yet.'}
              </p>
            ) : (
              <p className="font-mono text-2xl sm:text-3xl font-bold text-[#183D2B] tabular-nums">
                {villageMatches.length}{' '}
                <span className="font-sans text-base font-semibold">
                  {isHi ? 'मिलान' : 'matches'}
                </span>{' '}
                · {transferHistory.length}{' '}
                <span className="font-sans text-base font-semibold">
                  {isHi ? 'दर्ज रिकॉर्ड' : 'records'}
                </span>
              </p>
            )}
            <p className="text-sm text-[#183D2B]/80 inline-flex items-center gap-1.5">
              {isDemoMode ? (
                <>
                  <Info className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                  <span>
                    {isHi ? 'उदाहरण डेटा · केवल इस सत्र के लिए' : 'Demo mode · in-memory only'}
                  </span>
                </>
              ) : isOnline && villageFromServer ? (
                <>
                  <Wifi className="w-4 h-4 text-[#183D2B]" aria-hidden="true" />
                  <span>{isHi ? 'सर्वर से जुड़ा (सुरक्षित लॉक)' : 'Connected to server store'}</span>
                </>
              ) : (
                <>
                  <CloudOff className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                  <span>{isHi ? 'ऑफ़लाइन / स्थानीय दृश्य' : 'Offline / cached view'}</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Honest Storage & Identity Transparency Notice */}
        <div className="rounded-xl bg-[#F5F0E6] border border-[#183D2B]/15 px-4 py-3 text-sm text-[#183D2B]/85 flex items-start gap-2.5">
          <Info className="w-5 h-5 text-[#E8A72E] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {isDemoMode
              ? isHi
                ? 'आप डेमो मोड में हैं: सभी अनुरोध, प्रस्ताव और मिलान केवल उदाहरण के लिए आपकी स्क्रीन पर अस्थायी रूप से काम करते हैं और वास्तविक सर्वर पर सहेजे नहीं जाते।'
                : 'Demo Mode active: all requests, offers, claims, and match updates run in memory only and never touch the real village server.'
              : villagePersistenceDisclosure
              ? isHi
                ? villagePersistenceDisclosure.hi
                : villagePersistenceDisclosure.en
              : isHi
              ? TRUST_NOTICE_HI
              : TRUST_NOTICE_EN}
          </span>
        </div>

        {!isOnline && !isDemoMode && (
          <div
            role="alert"
            className="rounded-xl border-2 border-[#E8A72E] bg-[#E8A72E]/20 p-4 text-base font-semibold text-[#183D2B] flex items-start gap-3"
          >
            <CloudOff className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              {isHi
                ? 'आप अभी ऑफ़लाइन हैं: उपलब्ध संसाधनों पर "मदद मांगें / दावा करें" व स्थिति बदलाव इंटरनेट आने पर ही पक्के होंगे। आप नया अनुरोध या प्रस्ताव कतार में सहेज सकते हैं।'
                : 'You are currently offline: claiming shared stock or changing match status is locked until you reconnect. Draft requests/offers can be queued for sync.'}
            </span>
          </div>
        )}
      </div>

      {feedbackBanner && (
        <div
          role="status"
          className={`rounded-xl border p-4 text-base font-medium flex items-center justify-between gap-3 ${
            feedbackBanner.tone === 'warning'
              ? 'border-[#E8A72E] bg-[#E8A72E]/20 text-[#183D2B]'
              : 'border-[#183D2B]/20 bg-[#183D2B] text-[#F5F0E6]'
          }`}
        >
          <span className="inline-flex items-center gap-2.5">
            {feedbackBanner.tone === 'warning' ? (
              <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#E8A72E] shrink-0" aria-hidden="true" />
            )}
            <span>{feedbackBanner.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="min-h-[44px] px-3 text-sm font-bold underline shrink-0"
          >
            {isHi ? 'बंद करें' : 'Dismiss'}
          </button>
        </div>
      )}

      {/* 2. TWO LARGE ACTION TAP-CARDS (FORMS COLLAPSED UNTIL TAPPED) */}
      <section aria-labelledby="village-action-cards-heading" className="space-y-4">
        <h3 id="village-action-cards-heading" className="font-display text-xl font-bold text-[#183D2B]">
          {isHi ? 'आपको क्या करना है? चुनें:' : 'Choose What You Need To Do:'}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            aria-expanded={openForm === 'request'}
            onClick={() => setOpenForm((prev) => (prev === 'request' ? 'none' : 'request'))}
            className={`min-h-[88px] rounded-2xl border-2 p-5 text-left flex items-center justify-between gap-4 transition-colors ${
              openForm === 'request'
                ? 'border-[#183D2B] bg-[#183D2B] text-[#F5F0E6]'
                : 'border-[#183D2B]/25 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E]'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <span
                className={`h-11 w-11 rounded-xl inline-flex items-center justify-center shrink-0 ${
                  openForm === 'request'
                    ? 'bg-[#E8A72E] text-[#183D2B]'
                    : 'bg-[#183D2B] text-[#E8A72E]'
                }`}
              >
                <Send className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-lg sm:text-xl font-bold">
                  {isHi ? 'मुझे सामान चाहिए' : 'I Need Resources'}
                </p>
                <p
                  className={`mt-1 text-sm ${
                    openForm === 'request' ? 'text-[#F5F0E6]/85' : 'text-[#183D2B]/75'
                  }`}
                >
                  {isHi
                    ? 'तिरपाल, सूखा पुआल, चारा या श्रम की तुरंत मांग दर्ज करें'
                    : 'Post an urgent request for sheets, straw, fodder, or labour'}
                </p>
              </div>
            </div>
            {openForm === 'request' ? (
              <ChevronUp className="w-6 h-6 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-6 h-6 shrink-0" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            aria-expanded={openForm === 'offer'}
            onClick={() => setOpenForm((prev) => (prev === 'offer' ? 'none' : 'offer'))}
            className={`min-h-[88px] rounded-2xl border-2 p-5 text-left flex items-center justify-between gap-4 transition-colors ${
              openForm === 'offer'
                ? 'border-[#183D2B] bg-[#183D2B] text-[#F5F0E6]'
                : 'border-[#183D2B]/25 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E]'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <span
                className={`h-11 w-11 rounded-xl inline-flex items-center justify-center shrink-0 ${
                  openForm === 'offer'
                    ? 'bg-[#E8A72E] text-[#183D2B]'
                    : 'bg-[#183D2B] text-[#E8A72E]'
                }`}
              >
                <PackagePlus className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-lg sm:text-xl font-bold">
                  {isHi ? 'मेरे पास अतिरिक्त सामान है' : 'I Have Extra Supplies'}
                </p>
                <p
                  className={`mt-1 text-sm ${
                    openForm === 'offer' ? 'text-[#F5F0E6]/85' : 'text-[#183D2B]/75'
                  }`}
                >
                  {isHi
                    ? `अपने ${safetyReservePct}% रिज़र्व को सुरक्षित रखकर अतिरिक्त सामग्री साझा करें`
                    : `Safely offer excess stock after protecting your ${safetyReservePct}% reserve`}
                </p>
              </div>
            </div>
            {openForm === 'offer' ? (
              <ChevronUp className="w-6 h-6 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-6 h-6 shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* COLLAPSIBLE REQUEST FORM */}
        {openForm === 'request' && (
          <form
            onSubmit={handlePublishRequest}
            className="rounded-2xl border border-[#183D2B]/20 bg-[#FAF7F0] p-5 sm:p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#183D2B]/12 pb-3">
              <h4 className="font-display text-xl font-bold text-[#183D2B]">
                {isHi ? 'संसाधन आवश्यकता दर्ज करें' : 'Post a Resource Request'}
              </h4>
              {farmShortages.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-semibold text-[#183D2B]/80">
                    {isHi ? 'खेत की कमियाँ भरें:' : 'Fill from plan shortage:'}
                  </span>
                  {farmShortages
                    .filter((g) => g.resourceKey !== 'budgetInr')
                    .map((gap) => (
                      <button
                        key={gap.resourceKey}
                        type="button"
                        onClick={() => {
                          setReqMaterial(gap.resourceKey as Exclude<ResourceKey, 'budgetInr'>);
                          setReqQty(Math.ceil(gap.shortage));
                        }}
                        className="min-h-[44px] rounded-xl bg-[#E8A72E]/35 px-3 py-1.5 text-sm font-bold text-[#183D2B] hover:bg-[#E8A72E]/55"
                      >
                        {t(gap.label, language).split(' (')[0]} (-{gap.shortage})
                      </button>
                    ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="vc-req-mat" className="block text-base font-bold text-[#183D2B]">
                  {isHi ? 'कौन सा सामान चाहिए *' : 'Resource Needed *'}
                </label>
                <select
                  id="vc-req-mat"
                  value={reqMaterial}
                  onChange={(e) => setReqMaterial(e.target.value as Exclude<ResourceKey, 'budgetInr'>)}
                  className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                >
                  {VILLAGE_MATERIALS.map((m) => (
                    <option key={m.key} value={m.key}>
                      {isHi ? m.label.hi : m.label.en} ({isHi ? m.unit.hi : m.unit.en})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="vc-req-qty" className="block text-base font-bold text-[#183D2B]">
                  {isHi ? 'आवश्यक मात्रा *' : 'Quantity Needed *'}
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    id="vc-req-qty"
                    type="number"
                    min="1"
                    step="1"
                    value={reqQty}
                    onChange={(e) => setReqQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-28 flex-1 min-h-[48px] rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-3.5 py-2 text-base font-mono tabular-nums"
                  />
                  <span className="text-base font-semibold text-[#183D2B]/80">
                    {isHi
                      ? VILLAGE_MATERIALS.find((m) => m.key === reqMaterial)?.unit.hi
                      : VILLAGE_MATERIALS.find((m) => m.key === reqMaterial)?.unit.en}
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="vc-req-loc" className="block text-base font-bold text-[#183D2B]">
                  {isHi ? 'गाँव / स्थान *' : 'Village / Location *'}
                </label>
                <input
                  id="vc-req-loc"
                  type="text"
                  required
                  value={reqVillage}
                  onChange={(e) => setReqVillage(e.target.value)}
                  placeholder={isHi ? 'उदा. सफदरगंज, बाराबंकी' : 'e.g. Safdarganj, Barabanki'}
                  className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                />
              </div>

              <div>
                <label htmlFor="vc-req-date" className="block text-base font-bold text-[#183D2B]">
                  {isHi ? 'कब तक चाहिए' : 'Required By'}
                </label>
                <input
                  id="vc-req-date"
                  type="date"
                  value={reqByDate}
                  onChange={(e) => setReqByDate(e.target.value)}
                  className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="vc-req-urgency" className="block text-base font-bold text-[#183D2B]">
                  {isHi ? 'तात्कालिकता' : 'Urgency'}
                </label>
                <select
                  id="vc-req-urgency"
                  value={reqUrgency}
                  onChange={(e) => setReqUrgency(e.target.value as RiskCategory)}
                  className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                >
                  <option value="Critical">{isHi ? 'अति आवश्यक (आज शाम)' : 'Critical (Tonight)'}</option>
                  <option value="High">{isHi ? 'उच्च आवश्यकता' : 'High'}</option>
                  <option value="Moderate">{isHi ? 'सामान्य तैयारी' : 'Moderate'}</option>
                </select>
              </div>

              <div>
                <label htmlFor="vc-req-contact" className="block text-base font-bold text-[#183D2B]">
                  {isHi ? 'संपर्क तरीका (वैकल्पिक)' : 'Contact Note (Optional)'}
                </label>
                <input
                  id="vc-req-contact"
                  type="text"
                  value={reqContact}
                  onChange={(e) => setReqContact(e.target.value)}
                  placeholder={isHi ? 'उदा. शाम 4 बजे पंचायत चौपाल या फोन' : 'e.g. Panchayat chowk / phone'}
                  className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                />
              </div>

              <div>
                <label htmlFor="vc-req-notes" className="block text-base font-bold text-[#183D2B]">
                  {isHi ? 'किस फसल/पशु के लिए (वैकल्पिक)' : 'Purpose / Note (Optional)'}
                </label>
                <input
                  id="vc-req-notes"
                  type="text"
                  value={reqNotes}
                  onChange={(e) => setReqNotes(e.target.value)}
                  placeholder={isHi ? 'उदा. टमाटर नर्सरी ढकने हेतु' : 'e.g. Cover tomato nursery'}
                  className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                />
              </div>
            </div>

            <p className="rounded-xl border border-[#E8A72E]/50 bg-[#E8A72E]/15 px-4 py-2.5 text-sm text-[#183D2B]">
              {isHi ? TRUST_NOTICE_HI : TRUST_NOTICE_EN}
            </p>

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setOpenForm('none')}
                className="min-h-[48px] rounded-xl border border-[#183D2B]/25 bg-[#F5F0E6] px-5 py-2.5 text-base font-semibold text-[#183D2B]"
              >
                {isHi ? 'बंद करें' : 'Close'}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#183D2B] px-6 py-2.5 text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C] disabled:opacity-50"
              >
                <Send className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                <span>
                  {isDemoMode
                    ? isHi
                      ? 'डेमो संसाधन अनुरोध दर्ज करें'
                      : 'Add Demo Resource Request'
                    : isOnline
                    ? isHi
                      ? 'मेरा संसाधन अनुरोध प्रकाशित करें'
                      : 'Publish Resource Request'
                    : isHi
                    ? 'ऑफ़लाइन कतार में सहेजें (पुष्टि नहीं हुई)'
                    : 'Queue Request Offline (Unconfirmed)'}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* COLLAPSIBLE OFFER FORM */}
        {openForm === 'offer' && (
          <form
            onSubmit={handlePublishOffer}
            className="rounded-2xl border border-[#183D2B]/20 bg-[#FAF7F0] p-5 sm:p-6 space-y-5"
          >
            <h4 className="font-display text-xl font-bold text-[#183D2B]">
              {isHi ? 'सुरक्षित अतिरिक्त संसाधन साझा करें' : 'Offer Safe Farm Surplus'}
            </h4>

            {isProfileEmpty ? (
              <div className="rounded-xl border border-[#E8A72E] bg-[#E8A72E]/18 p-4 flex flex-wrap items-center justify-between gap-3 text-base text-[#183D2B]">
                <span>
                  {isHi
                    ? 'अतिरिक्त संसाधन साझा करने से पहले अपना खेत व स्टॉक दर्ज करें ताकि हम सुनिश्चित कर सकें कि आपके खेत का जरूरी हिस्सा सुरक्षित है।'
                    : 'Set up your Farm Profile first so KhetKavach protects your own winter needs and safety reserve before listing surplus.'}
                </span>
                <Link
                  to="/app/planner"
                  className="min-h-[44px] inline-flex items-center rounded-xl bg-[#183D2B] px-4 py-2 text-base font-semibold text-[#F5F0E6]"
                >
                  {isHi ? 'खेत विवरण जोड़ें' : 'Complete Farm Setup'}
                </Link>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label htmlFor="vc-offer-mat" className="block text-base font-bold text-[#183D2B]">
                      {isHi ? 'साझा करने योग्य सामग्री' : 'Material to Offer'}
                    </label>
                    <select
                      id="vc-offer-mat"
                      value={offerMaterial}
                      onChange={(e) =>
                        setOfferMaterial(e.target.value as Exclude<ResourceKey, 'budgetInr'>)
                      }
                      className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                    >
                      {VILLAGE_MATERIALS.map((m) => {
                        const qty = surplusByMaterial[m.key]?.safeSurplus ?? 0;
                        return (
                          <option key={m.key} value={m.key}>
                            {isHi ? m.label.hi : m.label.en} ({isHi ? 'सुरक्षित अतिरिक्त:' : 'Safe:'} {qty})
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="vc-offer-qty" className="block text-base font-bold text-[#183D2B]">
                      {isHi ? 'साझा मात्रा (सुरक्षित सीमा तक)' : 'Offer Qty (Capped at Safe Surplus)'}
                    </label>
                    <input
                      id="vc-offer-qty"
                      type="number"
                      min={selectedOfferInfo.safeSurplus > 0 ? 1 : 0}
                      max={selectedOfferInfo.safeSurplus}
                      disabled={selectedOfferInfo.safeSurplus <= 0}
                      value={offerQty}
                      onChange={(e) =>
                        setOfferQty(
                          Math.max(
                            0,
                            Math.min(selectedOfferInfo.safeSurplus, Number(e.target.value) || 0)
                          )
                        )
                      }
                      className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-3.5 py-2 text-base font-mono tabular-nums disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <label htmlFor="vc-offer-terms" className="block text-base font-bold text-[#183D2B]">
                      {isHi ? 'सहयोग की शर्त' : 'Sharing Terms'}
                    </label>
                    <select
                      id="vc-offer-terms"
                      value={offerTermsType}
                      onChange={(e) =>
                        setOfferTermsType(e.target.value as 'free' | 'exchange' | 'deposit')
                      }
                      className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                    >
                      <option value="free">{isHi ? 'निःशुल्क सामुदायिक सहयोग' : 'Free Community Help'}</option>
                      <option value="exchange">{isHi ? 'आपसी श्रम / बाद में वापसी' : 'Mutual Exchange / Return'}</option>
                      <option value="deposit">{isHi ? 'अस्थायी उपयोग (वापसी शर्त)' : 'Temporary Trust Share'}</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="vc-offer-contact" className="block text-base font-bold text-[#183D2B]">
                      {isHi ? 'संपर्क / पिकअप स्थान' : 'Pickup / Contact Note'}
                    </label>
                    <input
                      id="vc-offer-contact"
                      type="text"
                      value={offerContact}
                      onChange={(e) => setOfferContact(e.target.value)}
                      placeholder={isHi ? 'उदा. खलिहान से सुबह 9 बजे लें' : 'e.g. Collect from barn morning'}
                      className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-3.5 py-2 text-base text-[#183D2B]"
                    />
                  </div>
                </div>

                {/* Transparent Safety Reserve Guard Calculation */}
                <div className="rounded-xl bg-[#F5F0E6] border border-[#183D2B]/15 p-4 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 text-[#183D2B]">
                    <PackageCheck className="w-5 h-5 text-[#183D2B] shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="font-mono tabular-nums text-base">
                      {isHi
                        ? `हिसाब: उपयोग योग्य (${selectedOfferInfo.usable}) − खेत जरूरत (${selectedOfferInfo.required}) − सुरक्षा रिज़र्व ${safetyReservePct}% (${selectedOfferInfo.reserve}) = सुरक्षित अधिशेष (${selectedOfferInfo.safeSurplus})`
                        : `Formula: Usable (${selectedOfferInfo.usable}) − Own Need (${selectedOfferInfo.required}) − ${safetyReservePct}% Reserve (${selectedOfferInfo.reserve}) = Safe Surplus (${selectedOfferInfo.safeSurplus})`}
                    </span>
                  </div>
                  {selectedOfferInfo.safeSurplus <= 0 && (
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#183D2B] bg-[#E8A72E]/30 px-3 py-1.5 rounded-lg">
                      <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {isHi
                          ? 'जरूरी स्टॉक सुरक्षित रखने हेतु साझा बंद है'
                          : 'Locked to protect own farm need'}
                      </span>
                    </span>
                  )}
                </div>

                <p className="rounded-xl border border-[#E8A72E]/50 bg-[#E8A72E]/15 px-4 py-2.5 text-sm text-[#183D2B]">
                  {isHi ? TRUST_NOTICE_HI : TRUST_NOTICE_EN}
                </p>

                <div className="flex flex-wrap justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setOpenForm('none')}
                    className="min-h-[48px] rounded-xl border border-[#183D2B]/25 bg-[#F5F0E6] px-5 py-2.5 text-base font-semibold text-[#183D2B]"
                  >
                    {isHi ? 'बंद करें' : 'Close'}
                  </button>
                  <button
                    type="submit"
                    disabled={selectedOfferInfo.safeSurplus <= 0 || offerQty <= 0 || submitting}
                    className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#183D2B] px-6 py-2.5 text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C] disabled:opacity-45"
                  >
                    <PackagePlus className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
                    <span>
                      {isDemoMode
                        ? isHi
                          ? 'डेमो अतिरिक्त स्टॉक सूची में जोड़ें'
                          : 'Add Demo Surplus Offer'
                        : isOnline
                        ? isHi
                          ? 'सुरक्षित अधिशेष गाँव पूल में जोड़ें'
                          : 'Offer Safe Surplus to Village'
                        : isHi
                        ? 'ऑफ़लाइन कतार में सहेजें (पुष्टि नहीं हुई)'
                        : 'Queue Offer Offline (Unconfirmed)'}
                    </span>
                  </button>
                </div>
              </>
            )}
          </form>
        )}
      </section>

      {/* 3. FILTER BAR (MATERIAL + STATUS) */}
      <div className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-base font-bold text-[#183D2B] mr-1">
            <Filter className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
            <span>{isHi ? 'सामग्री:' : 'Filter:'}</span>
          </span>
          <button
            type="button"
            onClick={() => setMaterialFilter('all')}
            className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-sm font-semibold ${
              materialFilter === 'all'
                ? 'border-[#183D2B] bg-[#183D2B] text-[#F5F0E6]'
                : 'border-[#183D2B]/20 bg-[#F5F0E6] text-[#183D2B]'
            }`}
          >
            {isHi ? 'सभी' : 'All'}
          </button>
          {VILLAGE_MATERIALS.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setMaterialFilter(m.key)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-sm font-semibold ${
                materialFilter === m.key
                  ? 'border-[#183D2B] bg-[#183D2B] text-[#F5F0E6]'
                  : 'border-[#183D2B]/20 bg-[#F5F0E6] text-[#183D2B]'
              }`}
            >
              {isHi ? m.label.hi.split(' /')[0] : m.label.en.split(' (')[0]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <label htmlFor="vc-status-filter" className="text-base font-bold text-[#183D2B]">
            {isHi ? 'स्थिति:' : 'Status:'}
          </label>
          <select
            id="vc-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#183D2B]/20 bg-[#F5F0E6] px-3.5 py-2 text-sm font-semibold text-[#183D2B]"
          >
            <option value="all">{isHi ? 'सभी स्थितियाँ' : 'All statuses'}</option>
            <option value="available">{isHi ? 'उपलब्ध' : 'Available'}</option>
            <option value="suggested">{isHi ? 'सुझाया गया' : 'Suggested'}</option>
            <option value="requested">{isHi ? 'अनुरोध भेजा गया' : 'Requested'}</option>
            <option value="approved">{isHi ? 'स्वीकृत' : 'Approved'}</option>
            <option value="completed">{isHi ? 'पूर्ण' : 'Completed'}</option>
            <option value="cancelled">{isHi ? 'रद्द' : 'Cancelled'}</option>
            <option value="expired">{isHi ? 'समाप्त' : 'Expired'}</option>
          </select>
        </div>
      </div>

      {/* 4. RESOURCE MATCHES & LIFECYCLE MANAGEMENT */}
      <section aria-labelledby="matches-heading" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Handshake className="w-6 h-6 text-[#183D2B]" aria-hidden="true" />
          <h3 id="matches-heading" className="font-display text-2xl font-bold text-[#183D2B]">
            {isHi ? 'संसाधन मिलान एवं सहयोग स्थिति' : 'Resource Matches & Lifecycle'}
          </h3>
        </div>

        {filteredMatches.length === 0 ? (
          <p className="rounded-xl border border-[#183D2B]/14 bg-[#FAF7F0] p-6 text-base text-[#183D2B]/75 text-center">
            {isHi
              ? 'अभी कोई वास्तविक संसाधन अनुरोध उपलब्ध नहीं है।'
              : 'No real village resource requests or matches are available yet.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredMatches.map((m) => (
              <article
                key={m.id}
                className="rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-[#E8A72E] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#183D2B]/10 pb-3">
                    <div className="flex flex-wrap items-center gap-2 text-sm text-[#183D2B]/80">
                      <span className="font-bold text-[#183D2B]">{t(m.resourceLabel, language)}</span>
                      {m.distanceKm !== null && (
                        <>
                          <span>·</span>
                          <span className="font-mono font-bold text-[#183D2B]">{m.distanceKm} km</span>
                        </>
                      )}
                      {m.isSyntheticDemo && (
                        <span className="rounded bg-[#E8A72E]/30 px-2 py-0.5 text-sm font-bold text-[#183D2B]">
                          {isHi ? 'उदाहरण डेटा' : 'DEMO DATA'}
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-sm font-bold px-3 py-1 rounded-lg ${
                        m.status === 'completed' || m.status === 'approved'
                          ? 'bg-[#183D2B] text-[#F5F0E6]'
                          : m.status === 'declined' || m.status === 'cancelled' || m.status === 'expired'
                          ? 'bg-[#183D2B]/12 text-[#183D2B]/80'
                          : 'bg-[#E8A72E]/30 text-[#183D2B]'
                      }`}
                    >
                      {translateMatchStatus(m.status, language)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl bg-[#F5F0E6] border border-[#183D2B]/12 p-3.5">
                      <p className="font-bold text-[#183D2B]/70">{isHi ? 'दाता' : 'Donor'}</p>
                      <p className="mt-1 text-base font-bold text-[#183D2B]">
                        {localizeDemoLabel(m.donorName, language)}
                      </p>
                      <p className="text-[#183D2B]/80">{localizeDemoLabel(m.donorVillage, language)}</p>
                    </div>
                    <div className="rounded-xl bg-[#F5F0E6] border border-[#183D2B]/12 p-3.5">
                      <p className="font-bold text-[#183D2B]/70">{isHi ? 'प्राप्तकर्ता' : 'Recipient'}</p>
                      <p className="mt-1 text-base font-bold text-[#183D2B]">
                        {localizeDemoLabel(m.recipientName, language)}
                      </p>
                      <p className="text-[#183D2B]/80">{localizeDemoLabel(m.recipientVillage, language)}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-base font-mono tabular-nums">
                    <span>
                      {isHi ? 'उपलब्ध:' : 'Available:'}{' '}
                      <strong>
                        {m.quantityAvailable} {t(m.unit, language)}
                      </strong>
                    </span>
                    <span>
                      {isHi ? 'अनुरोधित:' : 'Requested:'}{' '}
                      <strong>
                        {m.quantityRequested} {t(m.unit, language)}
                      </strong>
                    </span>
                  </div>

                  <p className="text-base leading-relaxed text-[#183D2B]/85">
                    {t(m.matchReason, language)}
                  </p>
                  {m.requiredByDate && (
                    <p className="text-sm font-mono text-[#183D2B]/75 inline-flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {isHi ? 'आवश्यक तिथि:' : 'Needed by:'} {m.requiredByDate}
                      </span>
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#183D2B]/12 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {(m.status === 'suggested' || m.status === 'available') && (
                      <button
                        type="button"
                        disabled={!isDemoMode && !isOnline}
                        onClick={() => void handleMatchTransition(m.id, 'requested')}
                        className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#183D2B] px-4 py-2 text-sm font-semibold text-[#F5F0E6] hover:bg-[#23543C] disabled:opacity-45"
                      >
                        <Send className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                        <span>{isHi ? 'अनुरोध भेजें' : 'Send Request'}</span>
                      </button>
                    )}

                    {m.status === 'requested' && (
                      <>
                        <button
                          type="button"
                          disabled={!isDemoMode && !isOnline}
                          onClick={() => void handleMatchTransition(m.id, 'approved')}
                          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#183D2B] px-4 py-2 text-sm font-semibold text-[#F5F0E6] hover:bg-[#23543C] disabled:opacity-45"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                          <span>{isHi ? 'स्वीकृत करें' : 'Accept'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={!isDemoMode && !isOnline}
                          onClick={() => void handleMatchTransition(m.id, 'declined')}
                          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#183D2B]/25 px-3.5 py-2 text-sm font-semibold text-[#183D2B] disabled:opacity-45"
                        >
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                          <span>{isHi ? 'अस्वीकार' : 'Decline'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={!isDemoMode && !isOnline}
                          onClick={() => void handleMatchTransition(m.id, 'cancelled')}
                          className="min-h-[44px] rounded-xl border border-[#183D2B]/25 px-3.5 py-2 text-sm font-semibold text-[#183D2B]/85 disabled:opacity-45"
                        >
                          {isHi ? 'रद्द करें' : 'Cancel'}
                        </button>
                      </>
                    )}

                    {m.status === 'approved' && (
                      <>
                        <button
                          type="button"
                          disabled={!isDemoMode && !isOnline}
                          onClick={() => void handleMatchTransition(m.id, 'completed')}
                          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#E8A72E] px-4 py-2 text-sm font-bold text-[#183D2B] disabled:opacity-45"
                        >
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>{isHi ? 'पूर्ण चिह्नित करें' : 'Mark Completed'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={!isDemoMode && !isOnline}
                          onClick={() => void handleMatchTransition(m.id, 'cancelled')}
                          className="min-h-[44px] rounded-xl border border-[#183D2B]/25 px-3.5 py-2 text-sm font-semibold text-[#183D2B]/85 disabled:opacity-45"
                        >
                          {isHi ? 'रद्द करें' : 'Cancel'}
                        </button>
                      </>
                    )}

                    {(m.status === 'suggested' || m.status === 'available' || m.status === 'requested') && (
                      <button
                        type="button"
                        disabled={!isDemoMode && !isOnline}
                        onClick={() => void handleMatchTransition(m.id, 'expired')}
                        className="min-h-[44px] px-2.5 text-sm font-semibold text-[#183D2B]/75 hover:text-[#183D2B] underline disabled:opacity-45"
                      >
                        {isHi ? 'समाप्त चिह्नित करें' : 'Expire'}
                      </button>
                    )}
                  </div>

                  <span className="text-sm font-mono text-[#183D2B]/70 inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4" aria-hidden="true" />
                    {formatShortDate(m.updatedAt)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 5. AVAILABLE VILLAGE LISTINGS & NEARBY SHORTAGES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2.5">
            <PackagePlus className="w-6 h-6 text-[#183D2B]" aria-hidden="true" />
            <h3 className="font-display text-xl font-bold text-[#183D2B]">
              {isHi ? 'गाँव में उपलब्ध अतिरिक्त संसाधन' : 'Available Village Resource Offers'}
            </h3>
          </div>
          <div className="space-y-3.5">
            {filteredListings.length === 0 ? (
              <p className="rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-6 text-base text-[#183D2B]/75 text-center">
                {isHi
                  ? 'अभी कोई उपलब्ध संसाधन प्रस्ताव नहीं जोड़ा गया है।'
                  : 'No real village surplus offers have been posted yet.'}
              </p>
            ) : (
              filteredListings.map((listing) => {
                const st = (listing.status ?? 'available') as MatchStatus;
                const inactive = st === 'cancelled' || st === 'expired' || st === 'completed';

                return (
                  <div
                    key={listing.id}
                    className="rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-5 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-sm text-[#183D2B]/80">
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <MapPin className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                            {localizeDemoLabel(listing.village, language)}
                          </span>
                          {listing.distanceKm !== null && (
                            <span className="font-mono font-bold text-[#183D2B]">
                              · {listing.distanceKm} km
                            </span>
                          )}
                          <span>· {localizeDemoLabel(listing.donorName, language)}</span>
                          {listing.isSyntheticDemo ? (
                            <span className="rounded bg-[#E8A72E]/30 px-2 py-0.5 text-sm font-bold text-[#183D2B]">
                              {isHi ? 'उदाहरण डेटा' : 'DEMO DATA'}
                            </span>
                          ) : (
                            <span className="rounded bg-[#183D2B] px-2 py-0.5 text-sm font-bold text-[#E8A72E]">
                              {isHi ? 'नया प्रस्ताव' : 'LIVE OFFER'}
                            </span>
                          )}
                        </div>
                        <h4 className="font-display text-xl font-bold text-[#183D2B]">
                          {t(listing.resourceLabel, language)} —{' '}
                          <span className="font-mono tabular-nums">
                            {listing.quantityAvailable} {t(listing.unit, language)}
                          </span>
                        </h4>
                        <p className="text-base text-[#183D2B]/85">{t(listing.sharingTerms, language)}</p>
                        <p className="text-sm text-[#183D2B]/75">{t(listing.verifiedSafeNote, language)}</p>
                      </div>

                      <div className="flex flex-col items-start sm:items-end gap-2.5 shrink-0">
                        <span className="rounded-lg bg-[#183D2B]/10 px-3 py-1 text-sm font-bold text-[#183D2B]">
                          {translateMatchStatus(st, language)}
                        </span>
                        <button
                          type="button"
                          disabled={listing.quantityAvailable === 0 || inactive || (!isDemoMode && !isOnline)}
                          onClick={() => {
                            setRequestTarget(listing);
                            setClaimQty(Math.min(2, listing.quantityAvailable));
                          }}
                          className="min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#183D2B] px-5 py-2 text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C] disabled:opacity-45 whitespace-nowrap"
                        >
                          {!isDemoMode && !isOnline
                            ? isHi
                              ? 'इंटरनेट आवश्यक'
                              : 'Online Only'
                            : isHi
                            ? 'मदद मांगें'
                            : 'Request Resource'}
                        </button>
                      </div>
                    </div>

                    {!listing.isSyntheticDemo && !inactive && (
                      <div className="pt-2.5 border-t border-[#183D2B]/10 flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="font-mono text-[#183D2B]/70">
                          {formatShortDate(listing.createdAt)}
                        </span>
                        <div className="flex items-center gap-3 font-semibold">
                          <button
                            type="button"
                            onClick={() => void updateListingStatus(listing.id, 'completed')}
                            className="min-h-[44px] px-2 text-[#183D2B] underline"
                          >
                            {isHi ? 'पूर्ण चिह्नित करें' : 'Mark Completed'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void updateListingStatus(listing.id, 'cancelled')}
                            className="min-h-[44px] px-2 text-[#183D2B]/80 underline"
                          >
                            {isHi ? 'रद्द करें' : 'Cancel Offer'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="lg:col-span-5">
          <details
            open={filteredShortages.length > 0}
            className="group rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-5 space-y-4"
          >
            <summary className="min-h-[44px] flex items-center justify-between gap-2 cursor-pointer list-none">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-6 h-6 text-[#E8A72E] shrink-0" aria-hidden="true" />
                <h3 className="font-display text-xl font-bold text-[#183D2B]">
                  {isHi ? 'खेतों के संसाधन अनुरोध' : 'Nearby Farms & Active Requests'} (
                  {filteredShortages.length})
                </h3>
              </div>
              <ChevronDown
                className="w-5 h-5 text-[#183D2B] transition-transform group-open:rotate-180 shrink-0"
                aria-hidden="true"
              />
            </summary>

            <div className="space-y-3.5 pt-2">
              {filteredShortages.length === 0 ? (
                <p className="rounded-xl border border-[#183D2B]/10 bg-[#F5F0E6] p-5 text-base text-[#183D2B]/75 text-center">
                  {isHi
                    ? 'अभी कोई वास्तविक संसाधन अनुरोध उपलब्ध नहीं है।'
                    : 'No real nearby resource requests yet.'}
                </p>
              ) : (
                filteredShortages.map((need) => {
                  const st = (need.status ?? 'available') as MatchStatus;
                  return (
                    <div
                      key={need.id}
                      className="rounded-2xl border border-[#183D2B]/15 bg-[#F5F0E6] p-5 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-[#183D2B]">
                            {localizeDemoLabel(need.farmerName, language)}
                          </span>
                          {need.isSyntheticDemo ? (
                            <span className="rounded bg-[#E8A72E]/30 px-2 py-0.5 text-sm font-bold text-[#183D2B]">
                              {isHi ? 'उदाहरण डेटा' : 'DEMO DATA'}
                            </span>
                          ) : (
                            <span className="rounded bg-[#183D2B] px-2 py-0.5 text-sm font-bold text-[#E8A72E]">
                              {isHi ? 'नया अनुरोध' : 'LIVE REQUEST'}
                            </span>
                          )}
                        </div>
                        <RiskLabel risk={need.urgency} lang={language} />
                      </div>
                      <p className="text-sm text-[#183D2B]/75">
                        {localizeDemoLabel(need.village, language)}
                        {need.distanceKm !== null ? ` · ${need.distanceKm} km` : ''}
                      </p>
                      <p className="text-base font-medium text-[#183D2B]">
                        {t(need.atRiskAsset, language)}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-base">
                        <span className="font-mono tabular-nums font-bold text-[#183D2B]">
                          {isHi ? 'आवश्यक:' : 'Needed:'} {need.quantityNeeded}{' '}
                          {t(need.unit, language)} {t(need.resourceLabel, language)}
                        </span>
                        <span className="rounded-lg bg-[#183D2B]/10 px-2.5 py-1 text-sm font-semibold">
                          {translateMatchStatus(st, language)}
                        </span>
                      </div>
                      {!need.isSyntheticDemo && st !== 'cancelled' && st !== 'completed' && (
                        <div className="pt-2 border-t border-[#183D2B]/10 flex items-center gap-4 text-sm font-semibold">
                          <button
                            type="button"
                            onClick={() => void updateShortageStatus(need.id, 'completed')}
                            className="min-h-[44px] px-2 text-[#183D2B] underline"
                          >
                            {isHi ? 'मदद मिल गई' : 'Fulfilled'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void updateShortageStatus(need.id, 'cancelled')}
                            className="min-h-[44px] px-2 text-[#183D2B]/80 underline"
                          >
                            {isHi ? 'अनुरोध रद्द करें' : 'Cancel'}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </details>
        </section>
      </div>

      {/* 6. TRANSFER HISTORY SNAPSHOT (PROGRESSIVE DISCLOSURE) */}
      <details className="group rounded-2xl border border-[#183D2B]/14 bg-[#FAF7F0] p-5 sm:p-6">
        <summary className="min-h-[44px] flex items-center justify-between gap-3 cursor-pointer list-none">
          <h3 className="font-display text-xl font-bold text-[#183D2B]">
            {isHi ? 'हस्तांतरण और दावे का इतिहास' : 'Recent Claim & Transfer History'} (
            {transferHistory.length})
          </h3>
          <ChevronDown
            className="w-5 h-5 text-[#183D2B] transition-transform group-open:rotate-180 shrink-0"
            aria-hidden="true"
          />
        </summary>

        <div className="mt-4 space-y-4">
          {transferHistory.length === 0 ? (
            <p className="rounded-xl border border-[#183D2B]/10 bg-[#F5F0E6] p-5 text-base text-[#183D2B]/75 text-center">
              {isHi
                ? 'अभी कोई वास्तविक संसाधन अनुरोध उपलब्ध नहीं है।'
                : 'No claim or handover records yet.'}
            </p>
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {transferHistory.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#183D2B]/15 bg-[#F5F0E6] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-sm text-[#183D2B]/75 font-mono">
                      <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                      <span className="font-bold text-[#183D2B]">
                        {item.quantity} {t(item.unit, language)} {t(item.resourceLabel, language)}
                      </span>
                    </div>
                    <p className="text-base font-bold text-[#183D2B]">
                      {localizeDemoLabel(item.donorName, language)} →{' '}
                      {localizeDemoLabel(item.recipientName, language)}
                    </p>
                    <p className="text-sm text-[#183D2B]/85">{t(item.note, language)}</p>
                  </div>
                ))}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-base">
                  <thead>
                    <tr className="border-b border-[#183D2B]/12 text-sm font-bold text-[#183D2B]/75">
                      <th className="py-3 px-3">{isHi ? 'समय' : 'Time'}</th>
                      <th className="py-3 px-3">{isHi ? 'दाता → प्राप्तकर्ता' : 'Donor → Recipient'}</th>
                      <th className="py-3 px-3">{isHi ? 'संसाधन' : 'Resource'}</th>
                      <th className="py-3 px-3">{isHi ? 'विवरण' : 'Status Note'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#183D2B]/10 text-base">
                    {transferHistory.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3.5 px-3 font-mono tabular-nums text-sm text-[#183D2B]/75 whitespace-nowrap">
                          {new Date(item.timestamp).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-3 font-semibold text-[#183D2B]">
                          {localizeDemoLabel(item.donorName, language)} →{' '}
                          {localizeDemoLabel(item.recipientName, language)}
                        </td>
                        <td className="py-3.5 px-3 font-mono tabular-nums">
                          {item.quantity} {t(item.unit, language)} {t(item.resourceLabel, language)}
                        </td>
                        <td className="py-3.5 px-3 text-[#183D2B]/85">{t(item.note, language)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </details>

      {/* ATOMIC CLAIM CONFIRMATION MODAL */}
      {requestTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Request village resource"
        >
          <div
            className="fixed inset-0 bg-[#183D2B]/60 backdrop-blur-xs"
            onClick={() => setRequestTarget(null)}
          />
          <form
            onSubmit={handleConfirmRequest}
            className="relative z-10 w-full max-w-md rounded-2xl border border-[#183D2B]/15 bg-[#F5F0E6] p-6 shadow-xl space-y-4"
          >
            <h3 className="font-display text-xl font-bold text-[#183D2B]">
              {isHi ? 'संसाधन सहयोग का अनुरोध करें' : 'Request Village Resource'}
            </h3>
            <p className="text-base text-[#183D2B]/85">
              {localizeDemoLabel(requestTarget.donorName, language)} (
              {localizeDemoLabel(requestTarget.village, language)}) ·{' '}
              {t(requestTarget.resourceLabel, language)}
            </p>
            <div>
              <label htmlFor="req-qty-input" className="block text-base font-bold text-[#183D2B]">
                {isHi ? 'आवश्यक मात्रा' : 'Quantity Requested'} ({t(requestTarget.unit, language)})
              </label>
              <input
                id="req-qty-input"
                type="number"
                min={1}
                max={requestTarget.quantityAvailable}
                value={claimQty}
                onChange={(e) =>
                  setClaimQty(
                    Math.max(1, Math.min(requestTarget.quantityAvailable, Number(e.target.value) || 1))
                  )
                }
                className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#183D2B]/25 bg-[#FAF7F0] px-3.5 py-2 text-base font-mono tabular-nums"
              />
              <p className="mt-1 text-sm text-[#183D2B]/75">
                {isHi ? 'अधिकतम उपलब्ध:' : 'Max available:'} {requestTarget.quantityAvailable}{' '}
                {t(requestTarget.unit, language)}
              </p>
            </div>
            <div>
              <label htmlFor="req-date-modal" className="block text-base font-bold text-[#183D2B]">
                {isHi ? 'कब तक चाहिए' : 'Needed By'}
              </label>
              <input
                id="req-date-modal"
                type="date"
                value={claimDate}
                onChange={(e) => setClaimDate(e.target.value)}
                className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#183D2B]/25 bg-[#FAF7F0] px-3.5 py-2 text-base"
              />
            </div>
            <div>
              <label htmlFor="req-contact-modal" className="block text-base font-bold text-[#183D2B]">
                {isHi ? 'संपर्क व नोट (वैकल्पिक)' : 'Contact / Note (Optional)'}
              </label>
              <input
                id="req-contact-modal"
                type="text"
                value={claimContact}
                onChange={(e) => setClaimContact(e.target.value)}
                placeholder={isHi ? 'उदा. शाम 5 बजे तक ले जाएंगे' : 'e.g. Will pick up before 5 PM'}
                className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#183D2B]/25 bg-[#FAF7F0] px-3.5 py-2 text-base"
              />
            </div>
            <p className="rounded-xl border border-[#E8A72E]/50 bg-[#E8A72E]/15 p-3 text-sm text-[#183D2B]">
              {isHi ? TRUST_NOTICE_HI : TRUST_NOTICE_EN}
            </p>
            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setRequestTarget(null)}
                className="min-h-[44px] px-5 py-2 rounded-xl border border-[#183D2B]/25 text-base font-semibold text-[#183D2B]"
              >
                {isHi ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={submitting || (!isDemoMode && !isOnline)}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#183D2B] text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C] disabled:opacity-45"
              >
                {isHi ? 'अनुरोध पक्का करें' : 'Confirm Request'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
