import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  CloudFog,
  CloudSnow,
  Compass,
  FileText,
  Handshake,
  HelpCircle,
  Mail,
  MapPin,
  PackageOpen,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  ThermometerSnowflake,
  X,
} from 'lucide-react';
import { APP_IMAGES } from '../assets/imageRegistry';
import { BrandMark } from '../components/BrandMark';
import { PublicNavbar } from '../components/PublicNavbar';
import { ResilientImage } from '../components/ResilientImage';
import { TypewriterHeadline } from '../components/TypewriterHeadline';
import { useFarmContext } from '../context/FarmContext';
import { t, UI_COPY } from '../i18n/translations';

const easeOutCurve = [0.16, 1, 0.3, 1] as const;

interface ProblemCardSpec {
  num: string;
  icon: React.ComponentType<{ className?: string }>;
  title: { en: string; hi: string };
  subtitle: { en: string; hi: string };
  desc: { en: string; hi: string };
  revealLabel: { en: string; hi: string };
  revealValue: { en: string; hi: string };
}

const FIVE_WINTER_PROBLEMS: ProblemCardSpec[] = [
  {
    num: '01',
    icon: ThermometerSnowflake,
    title: {
      en: 'Sudden Frost & Night Cold on Crops',
      hi: 'फसलों पर अचानक पाला और रात की ठंड',
    },
    subtitle: { en: 'Flowering & Seedling Loss', hi: 'फूल और कोमल पौध को नुकसान' },
    desc: {
      en: 'Clear, calm nights dropping below 4°C damage vegetable nurseries, flowering mustard, potato foliage, and pod-stage pulses overnight.',
      hi: 'साफ रातों में तापमान 4°C से नीचे जाने पर सब्जी नर्सरी, फूल वाली सरसों, आलू की पत्तियों और दलहन पर पाले का सीधा असर पड़ता है।',
    },
    revealLabel: { en: 'High-Risk Window', hi: 'सबसे संवेदनशील समय' },
    revealValue: { en: '02:00 AM – 06:00 AM before sunrise', hi: 'रात 2:00 से सुबह 6:00 बजे तक' },
  },
  {
    num: '02',
    icon: CloudFog,
    title: {
      en: 'Dense Fog & Reduced Daytime Sunlight',
      hi: 'घना कोहरा और दिन में धूप की कमी',
    },
    subtitle: { en: 'Low Sunshine Hours & High Dampness', hi: 'कम धूप और लगातार नमी' },
    desc: {
      en: 'Multi-day fog cuts sunlight hours, slows crop photosynthesis, prevents bedding from drying, and increases dampness inside sheds and nursery beds.',
      hi: 'लगातार कई दिनों के कोहरे से धूप के घंटे घटते हैं, पौधों की बढ़वार रुकती है और पशुशाला व नर्सरी में नमी बनी रहती है।',
    },
    revealLabel: { en: 'Why Weather Data Matters', hi: 'मौसम जांच क्यों जरूरी' },
    revealValue: {
      en: 'Track sunshine hours, humidity & cloud cover daily',
      hi: 'रोज धूप के घंटे, नमी और बादल स्तर देखें',
    },
  },
  {
    num: '03',
    icon: ShieldAlert,
    title: {
      en: 'Livestock & Poultry Cold Stress',
      hi: 'पशुधन और मुर्गियों को शीत तनाव',
    },
    subtitle: { en: 'Calves, Dairy Cattle, Goats & Birds', hi: 'बछड़े, दुधारू पशु, बकरी व मुर्गी' },
    desc: {
      en: 'Cold north-west drafts, wet concrete floors, and ice-cold water cause shivering in young calves, drop milk comfort, and stress backyard poultry.',
      hi: 'ठंडी हवा, गीला फर्श और बहुत ठंडा पानी छोटे बछड़ों, दुधारू पशुओं, बकरियों और मुर्गियों में गंभीर शीत तनाव पैदा करते हैं।',
    },
    revealLabel: { en: 'Core Safety Principle', hi: 'मुख्य सुरक्षा सिद्धांत' },
    revealValue: {
      en: 'Dry bedding & windbreaks—never indoor smoke',
      hi: 'सूखा बिछावन व पर्दा—बंद बाड़े में धुआं नहीं',
    },
  },
  {
    num: '04',
    icon: PackageOpen,
    title: {
      en: 'Shortage of Straw, Covers & Fodder',
      hi: 'पुआल, तिरपाल और चारे की कमी',
    },
    subtitle: { en: 'Tough Prioritization Decisions', hi: 'सीमित सामग्री के बीच चुनाव' },
    desc: {
      en: 'Smallholders rarely have enough tarpaulins, straw, or labour to cover everything at once. Spending supplies on low-risk plots leaves calves exposed.',
      hi: 'अधिकांश किसानों के पास हर खेत व बाड़े के लिए पर्याप्त तिरपाल, पुआल या श्रम नहीं होता। गलत जगह सामग्री खर्च होने से जरूरी हिस्सा छूट जाता है।',
    },
    revealLabel: { en: 'KhetKavach Approach', hi: 'खेतकवच का समाधान' },
    revealValue: {
      en: 'Strict resource allocation + Village Cooperation',
      hi: 'सही प्राथमिकता बंटवारा + गाँव सहयोग',
    },
  },
  {
    num: '05',
    icon: Compass,
    title: {
      en: 'Lack of Timely Localized Guidance',
      hi: 'समय पर स्थानीय और व्यावहारिक मार्गदर्शन का अभाव',
    },
    subtitle: { en: 'Actionable Steps in Hindi', hi: 'शाम से पहले स्पष्ट हिंदी निर्देश' },
    desc: {
      en: 'Generic cold advisories arrive late or miss actual farm conditions. Farmers need plain-language pre-sunset instructions tailored to their exact crops and stock.',
      hi: 'सामान्य सलाह या तो देर से मिलती है या खेत की असली स्थिति से मेल नहीं खाती। किसानों को शाम से पहले अपनी भाषा में स्पष्ट कदम चाहिए।',
    },
    revealLabel: { en: 'Local Readiness', hi: 'स्थानीय तैयारी' },
    revealValue: {
      en: 'Pre-sunset checklist + Hindi/English audio',
      hi: 'शाम से पहले चेकलिस्ट + हिंदी ऑडियो',
    },
  },
];

export const LandingPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { language, frostAssessment, enterDemoMode, exitDemoMode } = useFarmContext();
  const isHi = language === 'hi';

  const [activeSection, setActiveSection] = useState('home');
  const [activeProblemCard, setActiveProblemCard] = useState<string | null>(null);
  const [activeFeature, setActiveFeature] = useState<'taiyari' | 'sahyog' | null>(null);
  const [previewTab, setPreviewTab] = useState<'plan' | 'village'>('plan');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [contactEmail, setContactEmail] = useState('');
  const [contactNote, setContactNote] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [infoModal, setInfoModal] = useState<'privacy' | 'terms' | null>(null);

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    }
  }, [location.hash]);

  useEffect(() => {
    const ids = ['home', 'how-it-works', 'about'];
    const handleScroll = () => {
      const y = window.scrollY + 140;
      let current = 'home';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactEmail.trim() || !contactNote.trim()) return;
    setContactSubmitted(true);
    setContactEmail('');
    setContactNote('');
  };

  const typewriterHeadlines = UI_COPY.hero.typewriterHeadlines[language];

  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#183D2B]">
      <PublicNavbar activeSection={activeSection} />

      <main className="transition-opacity duration-200">
        {/* SECTION A: HERO */}
        <section id="home" className="relative overflow-hidden border-b border-[#183D2B]/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Text Column */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: easeOutCurve }}
                  className="text-sm font-bold uppercase tracking-[0.12em] text-[#183D2B]/75"
                >
                  {t(UI_COPY.hero.eyebrow, language)}
                </motion.p>

                <h1 className="mt-4 font-display text-[clamp(1.85rem,3.3vw,2.95rem)] font-bold leading-[1.18] tracking-tight text-[#183D2B] text-balance">
                  <TypewriterHeadline phrases={typewriterHeadlines} />
                </h1>

                <motion.p
                  key={`hero-sub-${language}`}
                  initial={{ opacity: 0.4, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: easeOutCurve }}
                  className="mt-4 text-base sm:text-lg leading-relaxed text-[#183D2B]/85 max-w-xl"
                >
                  {t(UI_COPY.hero.subtitle, language)}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.16, ease: easeOutCurve }}
                  className="mt-8 flex flex-wrap items-center gap-3.5"
                >
                  <Link
                    to="/app"
                    onClick={() => exitDemoMode()}
                    className="min-h-[48px] inline-flex items-center gap-2 rounded-lg bg-[#183D2B] px-6 py-3 text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C] transition-all active:scale-[0.99] whitespace-nowrap shadow-sm"
                  >
                    <span>{t(UI_COPY.hero.primaryCta, language)}</span>
                    <ArrowRight className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                  </Link>
                  <a
                    href="#how-it-works"
                    className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border-2 border-[#183D2B]/25 bg-[#FAF7F0] px-5 py-3 text-base font-semibold text-[#183D2B] hover:border-[#E8A72E] hover:bg-[#E8A72E]/15 transition-colors whitespace-nowrap"
                  >
                    <span>{isHi ? 'यह कैसे काम करता है' : 'Explore How It Works'}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      enterDemoMode();
                      navigate('/app');
                    }}
                    className="min-h-[48px] inline-flex items-center gap-1.5 px-3 py-2 text-base font-bold text-[#183D2B] underline underline-offset-4 hover:text-[#23543C] whitespace-nowrap"
                  >
                    <span>{t(UI_COPY.hero.secondaryCta, language)}</span>
                  </button>
                </motion.div>

                <p className="mt-6 text-sm font-medium text-[#183D2B]/75">
                  {t(UI_COPY.hero.trustLine, language)}
                </p>
              </div>

              {/* Right Visual Column */}
              <div className="lg:col-span-6 flex">
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.1, ease: easeOutCurve }}
                  className="relative w-full overflow-hidden rounded-2xl border border-[#183D2B]/15 bg-[#183D2B] shadow-lg min-h-[360px] lg:min-h-[470px]"
                >
                  <ResilientImage
                    src={APP_IMAGES.heroIndianWinterFarm}
                    alt="Indian farmer inspecting flowering winter mustard and vegetable rows with buffaloes beside a straw shelter"
                    fallbackTitle="Winter agricultural field in northern India"
                    loading="eager"
                    className="h-full w-full object-cover object-center"
                  />

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#183D2B]/95 via-[#183D2B]/60 to-transparent" />

                  <div className="absolute bottom-5 left-5 right-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[#F5F0E6]/20 bg-[#183D2B]/92 backdrop-blur-md p-3.5 text-[#F5F0E6]">
                      <div className="flex items-center justify-between text-sm text-[#E8A72E] font-semibold">
                        <span className="inline-flex items-center gap-1.5">
                          <CloudSnow className="w-4 h-4" aria-hidden="true" />
                          <span>{t(UI_COPY.hero.riskSignalLabel, language)}</span>
                        </span>
                        <span className="font-mono tabular-nums">
                          {frostAssessment
                            ? `${frostAssessment.expectedMinTempC}°C`
                            : 'Open-Meteo'}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-[#F5F0E6]/90 leading-snug">
                        {frostAssessment
                          ? t(frostAssessment.preNightWindowHint, language)
                          : t(UI_COPY.hero.riskSignalSub, language)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#F5F0E6]/20 bg-[#183D2B]/92 backdrop-blur-md p-3.5 text-[#F5F0E6]">
                      <div className="flex items-center justify-between text-sm text-[#E8A72E] font-semibold">
                        <span className="inline-flex items-center gap-1.5">
                          <Handshake className="w-4 h-4" aria-hidden="true" />
                          <span>{isHi ? 'दो मुख्य कार्य' : 'Two Core Workflows'}</span>
                        </span>
                        <span className="font-mono tabular-nums">
                          {isHi ? 'हिंदी / अंग्रेज़ी' : 'HI / EN'}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-[#F5F0E6]/90 leading-snug">
                        {isHi
                          ? '1) आज की शीत तैयारी  2) गाँव संसाधन सहयोग'
                          : '1) Winter Prep Planner  2) Village Sharing'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION B: 5 PRACTICAL WINTER CHALLENGES */}
        <section className="py-16 sm:py-24 border-b border-[#183D2B]/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: easeOutCurve }}
              className="max-w-2xl"
            >
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#183D2B]/75">
                {t(UI_COPY.problem.eyebrow, language)}
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#183D2B] text-balance">
                {t(UI_COPY.problem.title, language)}
              </h2>
              <p className="mt-3 text-base text-[#183D2B]/85">
                {t(UI_COPY.problem.subtitle, language)}
              </p>
            </motion.div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-6 gap-6">
              {FIVE_WINTER_PROBLEMS.map((card, idx) => {
                const Icon = card.icon;
                const isRevealed = activeProblemCard === card.num;
                const colSpan = idx < 2 ? 'md:col-span-3' : 'md:col-span-2';
                return (
                  <motion.article
                    key={card.num}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{ duration: 0.4, delay: idx * 0.06, ease: easeOutCurve }}
                    onMouseEnter={() => setActiveProblemCard(card.num)}
                    onMouseLeave={() => setActiveProblemCard(null)}
                    onClick={() =>
                      setActiveProblemCard((prev) => (prev === card.num ? null : card.num))
                    }
                    className={`${colSpan} group cursor-pointer rounded-2xl border p-6 sm:p-7 transition-all duration-200 ${
                      isRevealed
                        ? '-translate-y-1 border-[#E8A72E] bg-[#FAF7F0] shadow-lg'
                        : 'border-[#183D2B]/12 bg-[#FAF7F0] hover:-translate-y-1 hover:border-[#E8A72E] hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 ${
                          isRevealed
                            ? 'bg-[#E8A72E] text-[#183D2B] scale-105'
                            : 'bg-[#183D2B] text-[#E8A72E] group-hover:scale-105 group-hover:bg-[#E8A72E] group-hover:text-[#183D2B]'
                        }`}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <span className="font-mono tabular-nums text-sm font-semibold text-[#183D2B]/65">
                        {card.num}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold text-[#183D2B]">
                      {t(card.title, language)}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-[#183D2B]/70">
                      {t(card.subtitle, language)}
                    </p>
                    <p className="mt-3 text-base leading-relaxed text-[#183D2B]/85">
                      {t(card.desc, language)}
                    </p>

                    <AnimatePresence initial={false}>
                      {isRevealed && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-4 pt-3 border-t border-[#E8A72E]/40 text-sm">
                            <p className="font-bold uppercase tracking-wider text-[#183D2B]/70">
                              {t(card.revealLabel, language)}
                            </p>
                            <p className="mt-0.5 font-semibold text-[#183D2B]">
                              {t(card.revealValue, language)}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION C: HOW KHETKAVACH WORKS (6 CONNECTED STEPS) */}
        <section
          id="how-it-works"
          className="py-16 sm:py-24 bg-[#183D2B] text-[#F5F0E6] scroll-mt-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="max-w-2xl"
            >
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#E8A72E]">
                {t(UI_COPY.howItWorks.eyebrow, language)}
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
                {t(UI_COPY.howItWorks.title, language)}
              </h2>
            </motion.div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {UI_COPY.howItWorks.steps.map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: idx * 0.06, ease: easeOutCurve }}
                  className="rounded-2xl border border-[#F5F0E6]/18 bg-[#F5F0E6]/8 p-6 hover:-translate-y-1 hover:border-[#E8A72E]/80 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#E8A72E] text-sm font-mono font-bold text-[#183D2B] tabular-nums">
                        {item.step}
                      </span>
                      <span className="text-sm font-mono text-[#E8A72E]/90">
                        {isHi ? `चरण ${idx + 1}/6` : `Step ${idx + 1} of 6`}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#F5F0E6]">
                      {t(item.title, language)}
                    </h3>
                    <p className="mt-2 text-base leading-relaxed text-[#F5F0E6]/85">
                      {t(item.desc, language)}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION D: CORE CAPABILITIES */}
        <section className="py-16 sm:py-24 border-b border-[#183D2B]/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#183D2B]/75">
                {t(UI_COPY.features.eyebrow, language)}
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#183D2B]">
                {t(UI_COPY.features.title, language)}
              </h2>
              <p className="mt-2.5 text-base text-[#183D2B]/80">
                {t(UI_COPY.features.subtitle, language)}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* FEATURE 1: WINTER PLANNER */}
              <motion.article
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, ease: easeOutCurve }}
                onMouseEnter={() => setActiveFeature('taiyari')}
                onMouseLeave={() => setActiveFeature(null)}
                className={`group rounded-2xl border p-7 sm:p-8 flex flex-col justify-between transition-all duration-200 ${
                  activeFeature === 'taiyari'
                    ? '-translate-y-1 border-[#E8A72E] bg-[#FAF7F0] shadow-lg'
                    : 'border-[#183D2B]/15 bg-[#FAF7F0] hover:-translate-y-1 hover:border-[#E8A72E] hover:shadow-lg'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#183D2B] text-[#E8A72E] transition-transform duration-200 group-hover:scale-105">
                      <ShieldCheck className="w-6 h-6" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-mono font-semibold text-[#183D2B]/70">
                      {t(UI_COPY.features.f1.badge, language)}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-bold text-[#183D2B]">
                    {t(UI_COPY.features.f1.title, language)}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-[#183D2B]/85">
                    {t(UI_COPY.features.f1.desc, language)}
                  </p>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm font-medium text-[#183D2B]/90">
                    {UI_COPY.features.f1.highlights.map((h) => (
                      <div
                        key={h.en}
                        className="rounded-lg bg-[#F5F0E6] border border-[#183D2B]/10 p-3 flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#E8A72E] shrink-0" aria-hidden="true" />
                        <span>{t(h, language)}</span>
                      </div>
                    ))}
                  </div>

                  <AnimatePresence initial={false}>
                    {activeFeature === 'taiyari' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-5 rounded-xl border border-[#E8A72E]/55 bg-[#183D2B] p-4 text-sm text-[#F5F0E6] space-y-2.5">
                          <p className="text-sm font-mono uppercase tracking-wider text-[#E8A72E]">
                            {isHi ? 'उदाहरण झलक (डेमो)' : 'Illustrative Example Output'}
                          </p>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <p className="text-[#E8A72E] font-bold">
                                {t(UI_COPY.features.f1.metrics.riskLabel, language)}
                              </p>
                              <p className="mt-0.5 font-mono">
                                {t(UI_COPY.features.f1.metrics.riskValue, language)}
                              </p>
                            </div>
                            <div>
                              <p className="text-[#E8A72E] font-bold">
                                {t(UI_COPY.features.f1.metrics.shortageLabel, language)}
                              </p>
                              <p className="mt-0.5 font-mono">
                                {t(UI_COPY.features.f1.metrics.shortageValue, language)}
                              </p>
                            </div>
                            <div>
                              <p className="text-[#E8A72E] font-bold">
                                {t(UI_COPY.features.f1.metrics.priorityLabel, language)}
                              </p>
                              <p className="mt-0.5">
                                {t(UI_COPY.features.f1.metrics.priorityValue, language)}
                              </p>
                            </div>
                            <div>
                              <p className="text-[#E8A72E] font-bold">
                                {t(UI_COPY.features.f1.metrics.nextActionLabel, language)}
                              </p>
                              <p className="mt-0.5">
                                {t(UI_COPY.features.f1.metrics.nextActionValue, language)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="mt-7 pt-5 border-t border-[#183D2B]/10 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveFeature((prev) => (prev === 'taiyari' ? null : 'taiyari'))
                    }
                    className="min-h-[44px] px-2 text-base font-semibold text-[#183D2B] hover:text-[#23543C] underline underline-offset-4"
                  >
                    {activeFeature === 'taiyari'
                      ? t(UI_COPY.features.showLess, language)
                      : t(UI_COPY.features.learnMore, language)}
                  </button>
                  <Link
                    to="/app/planner"
                    onClick={() => exitDemoMode()}
                    className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg bg-[#183D2B] px-4 py-2 text-sm font-semibold text-[#F5F0E6] hover:bg-[#23543C]"
                  >
                    <span>{t(UI_COPY.features.f1.cta, language)}</span>
                    <ArrowRight className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                  </Link>
                </div>
              </motion.article>

              {/* FEATURE 2: VILLAGE COOPERATION */}
              <motion.article
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: 0.08, ease: easeOutCurve }}
                onMouseEnter={() => setActiveFeature('sahyog')}
                onMouseLeave={() => setActiveFeature(null)}
                className={`group rounded-2xl border p-7 sm:p-8 flex flex-col justify-between transition-all duration-200 ${
                  activeFeature === 'sahyog'
                    ? '-translate-y-1 border-[#E8A72E] bg-[#FAF7F0] shadow-lg'
                    : 'border-[#183D2B]/15 bg-[#FAF7F0] hover:-translate-y-1 hover:border-[#E8A72E] hover:shadow-lg'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8A72E] text-[#183D2B] transition-transform duration-200 group-hover:scale-105">
                      <Handshake className="w-6 h-6" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-mono font-semibold text-[#183D2B]/70">
                      {t(UI_COPY.features.f2.badge, language)}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-bold text-[#183D2B]">
                    {t(UI_COPY.features.f2.title, language)}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-[#183D2B]/85">
                    {t(UI_COPY.features.f2.desc, language)}
                  </p>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm font-medium text-[#183D2B]/90">
                    {UI_COPY.features.f2.highlights.map((h) => (
                      <div
                        key={h.en}
                        className="rounded-lg bg-[#F5F0E6] border border-[#183D2B]/10 p-3 flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#183D2B] shrink-0" aria-hidden="true" />
                        <span>{t(h, language)}</span>
                      </div>
                    ))}
                  </div>

                  <AnimatePresence initial={false}>
                    {activeFeature === 'sahyog' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-5 rounded-xl border border-[#E8A72E]/55 bg-[#183D2B] p-4 text-sm text-[#F5F0E6] space-y-2.5">
                          <p className="text-sm font-mono uppercase tracking-wider text-[#E8A72E]">
                            {isHi ? 'सुरक्षित अधिशेष नियम (उदाहरण)' : 'Safety-Reserve Surplus Rule'}
                          </p>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <p className="text-[#E8A72E] font-bold">
                                {isHi ? 'सुरक्षा रिज़र्व' : 'Safety Reserve'}
                              </p>
                              <p className="mt-0.5 font-mono">
                                {isHi ? 'खेत की जरूरत + 15% रिज़र्व सुरक्षित' : 'Own Need + 15% Reserve Protected'}
                              </p>
                            </div>
                            <div>
                              <p className="text-[#E8A72E] font-bold">
                                {isHi ? 'अनुरोध व प्रस्ताव' : 'Request & Offer Flow'}
                              </p>
                              <p className="mt-0.5">
                                {isHi ? 'उपलब्ध → अनुरोध → स्वीकृत → पूर्ण' : 'Available → Requested → Accepted → Completed'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="mt-7 pt-5 border-t border-[#183D2B]/10 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveFeature((prev) => (prev === 'sahyog' ? null : 'sahyog'))
                    }
                    className="min-h-[44px] px-2 text-base font-semibold text-[#183D2B] hover:text-[#23543C] underline underline-offset-4"
                  >
                    {activeFeature === 'sahyog'
                      ? t(UI_COPY.features.showLess, language)
                      : t(UI_COPY.features.learnMore, language)}
                  </button>
                  <Link
                    to="/app/village"
                    onClick={() => exitDemoMode()}
                    className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg bg-[#183D2B] px-4 py-2 text-sm font-semibold text-[#F5F0E6] hover:bg-[#23543C]"
                  >
                    <span>{t(UI_COPY.features.f2.cta, language)}</span>
                    <ArrowRight className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                  </Link>
                </div>
              </motion.article>
            </div>
          </div>
        </section>

        {/* SECTION E: LIVE DEMO PREVIEW (CLEARLY LABELLED SYNTHETIC SAMPLE DATA) */}
        <section className="py-16 sm:py-24 border-b border-[#183D2B]/10 bg-[#FAF7F0]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#183D2B]/75">
                  {t(UI_COPY.demoPreview.eyebrow, language)}
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#183D2B]">
                  {t(UI_COPY.demoPreview.title, language)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  enterDemoMode();
                  navigate('/app');
                }}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#183D2B] px-5 py-2.5 text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t(UI_COPY.demoPreview.openFullCta, language)}</span>
                <ArrowRight className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-8 rounded-2xl border border-[#183D2B]/15 bg-[#F5F0E6] overflow-hidden shadow-sm">
              <div className="bg-[#183D2B] text-[#F5F0E6] px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="font-bold text-[#E8A72E]">
                    {t(UI_COPY.demoPreview.sampleBanner, language)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{t(UI_COPY.demoPreview.clusterMeta, language)}</span>
                </div>

                <div className="inline-flex rounded-lg bg-[#F5F0E6]/10 p-1">
                  <button
                    type="button"
                    onClick={() => setPreviewTab('plan')}
                    className={`min-h-[44px] px-4 py-2 rounded-md text-sm font-semibold transition-colors ${
                      previewTab === 'plan'
                        ? 'bg-[#E8A72E] text-[#183D2B]'
                        : 'text-[#F5F0E6]/85 hover:text-[#F5F0E6]'
                    }`}
                  >
                    {t(UI_COPY.demoPreview.tabPlan, language)}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab('village')}
                    className={`min-h-[44px] px-4 py-2 rounded-md text-sm font-semibold transition-colors ${
                      previewTab === 'village'
                        ? 'bg-[#E8A72E] text-[#183D2B]'
                        : 'text-[#F5F0E6]/85 hover:text-[#F5F0E6]'
                    }`}
                  >
                    {t(UI_COPY.demoPreview.tabVillage, language)}
                  </button>
                </div>
              </div>

              <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-5">
                  <div className="rounded-xl border border-[#183D2B]/12 bg-[#FAF7F0] p-5">
                    <p className="text-sm font-bold uppercase tracking-wider text-[#183D2B]/70">
                      {isHi ? 'उदाहरण खेत प्रोफ़ाइल (डेमो डेटा)' : 'Example Farm Profile (DEMO DATA)'}
                    </p>
                    <ul className="mt-3 space-y-2 text-base">
                      <li className="flex justify-between">
                        <span>{isHi ? 'सरसों (फूल अवस्था)' : 'Mustard (Flowering)'}</span>
                        <span className="font-mono tabular-nums font-semibold">
                          {isHi ? '2.0 एकड़' : '2.0 acres'}
                        </span>
                      </li>
                      <li className="flex justify-between">
                        <span>{isHi ? 'सब्जी नर्सरी (शुरुआती)' : 'Vegetable Nursery (Early)'}</span>
                        <span className="font-mono tabular-nums font-semibold">
                          {isHi ? '0.25 एकड़' : '0.25 acres'}
                        </span>
                      </li>
                      <li className="flex justify-between">
                        <span>{isHi ? 'भैंस व छोटा बछड़ा' : 'Buffaloes & Young Calf'}</span>
                        <span className="font-mono tabular-nums font-semibold">2 + 1</span>
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#183D2B]/12 bg-[#FAF7F0] p-5 space-y-3">
                    <p className="text-sm font-bold uppercase tracking-wider text-[#183D2B]/70">
                      {isHi ? 'उपलब्ध संसाधन बनाम जरूरत (डेमो डेटा)' : 'Available vs Required (DEMO DATA)'}
                    </p>
                    {[
                      {
                        name: isHi ? 'सूखा पुआल / पराली' : 'Dry Straw / Parali',
                        val: isHi ? '90 / 90 किग्रा' : '90 / 90 kg',
                        pct: '100%',
                      },
                      {
                        name: isHi ? 'तिरपाल चादरें' : 'Tarpaulin Sheets',
                        val: isHi ? '3 / 7 चादरें' : '3 / 7 sheets',
                        pct: '43%',
                      },
                      {
                        name: isHi ? 'उपलब्ध श्रम' : 'Available Labour',
                        val: isHi ? '2 / 4.5 दिन' : '2 / 4.5 days',
                        pct: '44%',
                      },
                    ].map((r) => (
                      <div key={r.name} className="space-y-1 text-sm">
                        <div className="flex justify-between font-mono tabular-nums">
                          <span className="font-sans font-medium">{r.name}</span>
                          <span className="font-semibold">{r.val}</span>
                        </div>
                        <div className="h-2 rounded-full bg-[#183D2B]/12 overflow-hidden">
                          <div
                            className="h-full bg-[#E8A72E] transition-all duration-500"
                            style={{ width: r.pct }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7">
                  {previewTab === 'plan' ? (
                    <div className="rounded-xl border border-[#183D2B]/12 bg-[#FAF7F0] p-6 space-y-4 h-full">
                      <div className="flex items-center justify-between border-b border-[#183D2B]/10 pb-3">
                        <h3 className="font-display text-xl font-bold text-[#183D2B]">
                          {isHi
                            ? 'सुरक्षा प्राथमिकताएं (डेमो उदाहरण)'
                            : 'Protection Priorities (Demo Output)'}
                        </h3>
                        <span className="text-sm font-semibold text-[#183D2B] bg-[#E8A72E]/25 px-3 py-1 rounded">
                          {isHi ? 'पाला जोखिम: उच्च' : 'Frost Risk: High'}
                        </span>
                      </div>
                      <div className="space-y-3">
                        <div className="rounded-lg bg-[#F5F0E6] border border-[#183D2B]/10 p-4">
                          <p className="text-sm font-bold text-[#183D2B]">
                            {isHi
                              ? '1. तुरंत करें · बछड़ा व भैंस आश्रय बिछावन'
                              : '1. Immediate · Calf & Buffalo Shelter Bedding'}
                          </p>
                          <p className="mt-1 text-base text-[#183D2B]/85">
                            {isHi
                              ? 'सूर्यास्त से पहले 90 किग्रा सूखा पुआल और 2 बोरे के पर्दे लगाएं। बाड़े को धुएं से मुक्त रखें।'
                              : 'Use 90 kg dry straw & windward gunny curtains before sunset. Keep sheds smoke-free.'}
                          </p>
                        </div>
                        <div className="rounded-lg bg-[#F5F0E6] border border-[#183D2B]/10 p-4">
                          <p className="text-sm font-bold text-[#183D2B]">
                            {isHi
                              ? '2. तुरंत करें · सब्जी नर्सरी लो-टनल कवर'
                              : '2. Immediate · Vegetable Nursery Low-Tunnel Cover'}
                          </p>
                          <p className="mt-1 text-base text-[#183D2B]/85">
                            {isHi
                              ? '4 चादरें चाहिए; आश्रय के बाद कमी: 3 चादरें। मदद के लिए गाँव सहयोग देखें।'
                              : '4 sheets needed; Shortage: 3 sheets after shelter curtain. Request nearby help in Village Cooperation.'}
                          </p>
                        </div>
                        <div className="rounded-lg bg-[#F5F0E6] border border-[#183D2B]/10 p-4">
                          <p className="text-sm font-bold text-[#183D2B]">
                            {isHi
                              ? '3. पहले से तैयार करें · सरसों में हल्की शाम सिंचाई'
                              : '3. Prepare in Advance · Mustard Light Evening Irrigation'}
                          </p>
                          <p className="mt-1 text-base text-[#183D2B]/85">
                            {isHi
                              ? 'सिंचाई सुविधा होने पर हल्की नमी पाले के प्रभाव को कम करने में मदद करती है।'
                              : 'Light moisture where irrigation is available moderates night chill.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-[#183D2B]/12 bg-[#FAF7F0] p-6 space-y-4 h-full">
                      <div className="flex items-center justify-between border-b border-[#183D2B]/10 pb-3">
                        <h3 className="font-display text-xl font-bold text-[#183D2B]">
                          {isHi
                            ? 'गाँव संसाधन उपलब्धता (डेमो डेटा)'
                            : 'Village Resource Availability (Synthetic DEMO DATA)'}
                        </h3>
                        <span className="text-sm font-semibold text-[#183D2B]/75">
                          {isHi ? '3 डेमो प्रविष्टियाँ' : '3 Sample Listings'}
                        </span>
                      </div>
                      <div className="space-y-3">
                        <div className="rounded-lg bg-[#F5F0E6] border border-[#183D2B]/10 p-4 flex items-center justify-between gap-4">
                          <div>
                            <p className="text-base font-bold text-[#183D2B]">
                              {isHi
                                ? 'रामदयाल वर्मा · फतेहपुर पूरब (डेमो)'
                                : 'Ramdayal Verma (Demo) · Fatehpur Purab'}
                            </p>
                            <p className="text-sm text-[#183D2B]/80">
                              {isHi
                                ? 'पाला रातों के लिए 5 तिरपाल / जूट की चादरें उपलब्ध'
                                : '5 Tarpaulin / Jute Sheets available for frost-night loan'}
                            </p>
                          </div>
                          <span className="font-mono text-sm font-bold text-[#183D2B] bg-[#E8A72E]/30 px-3 py-1 rounded shrink-0">
                            {isHi ? '+5 चादरें' : '+5 sheets'}
                          </span>
                        </div>
                        <div className="rounded-lg bg-[#F5F0E6] border border-[#183D2B]/10 p-4 flex items-center justify-between gap-4">
                          <div>
                            <p className="text-base font-bold text-[#183D2B]">
                              {isHi
                                ? 'सुनीता देवी महिला समूह · डेमो'
                                : 'Sunita Devi SHG Cluster (Demo)'}
                            </p>
                            <p className="text-sm text-[#183D2B]/80">
                              {isHi
                                ? 'संवेदनशील बछड़ों के बिछावन हेतु 140 किग्रा सूखा पुआल'
                                : '140 kg clean dry paddy straw for vulnerable calf bedding'}
                            </p>
                          </div>
                          <span className="font-mono text-sm font-bold text-[#183D2B] bg-[#E8A72E]/30 px-3 py-1 rounded shrink-0">
                            {isHi ? '+140 किग्रा' : '+140 kg'}
                          </span>
                        </div>
                        <div className="rounded-lg bg-[#F5F0E6] border border-[#183D2B]/10 p-4 flex items-center justify-between gap-4">
                          <div>
                            <p className="text-base font-bold text-[#183D2B]">
                              {isHi
                                ? 'कमलेश यादव · बड़ागांव (डेमो)'
                                : 'Kamlesh Yadav (Demo) · Baragaon'}
                            </p>
                            <p className="text-sm text-[#183D2B]/80">
                              {isHi
                                ? 'शाम की तैयारी हेतु 2 व्यक्ति-दिवस आपसी श्रमदान'
                                : '2 person-days mutual Shramdaan for pre-dusk shelter setup'}
                            </p>
                          </div>
                          <span className="font-mono text-sm font-bold text-[#183D2B] bg-[#E8A72E]/30 px-3 py-1 rounded shrink-0">
                            {isHi ? '+2 दिन' : '+2 days'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION F: IMPACT AND MISSION */}
        <section className="py-16 sm:py-24 border-b border-[#183D2B]/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45 }}
                className="lg:col-span-6"
              >
                <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#183D2B]/75">
                  {t(UI_COPY.impact.eyebrow, language)}
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#183D2B] text-balance">
                  {t(UI_COPY.impact.title, language)}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#183D2B]/85">
                  {t(UI_COPY.impact.body, language)}
                </p>
                <ul className="mt-6 space-y-3 text-base font-medium text-[#183D2B]">
                  {UI_COPY.impact.bullets.map((b) => (
                    <li key={b.en} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-[#E8A72E] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{t(b, language)}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>

              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="overflow-hidden rounded-2xl border border-[#183D2B]/12">
                  <ResilientImage
                    src={APP_IMAGES.cropFrostVulnerability}
                    alt="Winter morning frost on flowering mustard and green vegetable seedlings"
                    fallbackTitle="Frost-sensitive crops"
                    loading="lazy"
                    className="w-full aspect-[4/3] object-cover"
                  />
                </div>
                <div className="overflow-hidden rounded-2xl border border-[#183D2B]/12">
                  <ResilientImage
                    src={APP_IMAGES.livestockWinterShelter}
                    alt="Buffaloes and young calf protected on dry straw bedding inside a shelter"
                    fallbackTitle="Livestock shelter care"
                    loading="lazy"
                    className="w-full aspect-[4/3] object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION G: OUR APPROACH & TRUST / CREDIBILITY */}
        <section id="about" className="py-16 sm:py-24 border-b border-[#183D2B]/10 bg-[#FAF7F0] scroll-mt-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-[#183D2B]/12">
                <ResilientImage
                  src={APP_IMAGES.aboutRuralFieldMist}
                  alt="Patchwork smallholder Indian winter farms in morning mist"
                  fallbackTitle="Northern Indian winter farmland"
                  loading="lazy"
                  className="w-full aspect-video object-cover"
                />
              </div>

              <div className="lg:col-span-6 space-y-5">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#183D2B]/70">
                  {t(UI_COPY.about.eyebrow, language)}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#183D2B]">
                  {t(UI_COPY.about.title, language)}
                </h2>
                <p className="text-base leading-relaxed text-[#183D2B]/80">
                  {t(UI_COPY.about.p1, language)}
                </p>
                <p className="text-base leading-relaxed text-[#183D2B]/80">
                  {t(UI_COPY.about.p2, language)}
                </p>
              </div>
            </div>

            {/* Trust & Credibility Block */}
            <div className="rounded-2xl border border-[#183D2B]/18 bg-[#F5F0E6] p-6 sm:p-8 space-y-6">
              <div className="flex items-start gap-3">
                <BookOpenCheck className="w-6 h-6 text-[#183D2B] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#183D2B]/75">
                    {isHi ? 'पारदर्शिता व विश्वसनीयता' : 'Trust, Boundaries & Transparency'}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-[#183D2B]">
                    {isHi
                      ? 'यह मंच क्या करता है—और क्या दावा नहीं करता'
                      : 'What KhetKavach Provides—And Where Human Experts Lead'}
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm sm:text-base">
                <div className="rounded-xl border border-[#183D2B]/12 bg-[#FAF7F0] p-4 space-y-1.5">
                  <p className="font-bold text-[#183D2B]">
                    {isHi ? 'व्यावहारिक तैयारी मार्गदर्शन' : 'Preparedness Guidance Only'}
                  </p>
                  <p className="text-[#183D2B]/85 leading-relaxed text-sm">
                    {isHi
                      ? 'खेतकवच निर्धारित कृषि नियमों पर सुरक्षा प्राथमिकता क्रम देता है; यह किसी उपज या पाले से 100% बचाव की गारंटी नहीं देता।'
                      : 'Provides deterministic priority steps—never guaranteed crop survival, invented savings, or automated disease diagnosis.'}
                  </p>
                </div>
                <div className="rounded-xl border border-[#183D2B]/12 bg-[#FAF7F0] p-4 space-y-1.5">
                  <p className="font-bold text-[#183D2B]">
                    {isHi ? 'स्थान-आधारित लाइव मौसम' : 'Location-Dependent Forecasts'}
                  </p>
                  <p className="text-[#183D2B]/85 leading-relaxed text-sm">
                    {isHi
                      ? 'तापमान, धूप, बादल और नमी Open-Meteo से आते हैं और आपके चुने जिले/ब्लॉक के अनुसार बदलते हैं।'
                      : 'Live temperature, sunshine, humidity, and cloud data are fetched from Open-Meteo for your selected district or block.'}
                  </p>
                </div>
                <div className="rounded-xl border border-[#183D2B]/12 bg-[#FAF7F0] p-4 space-y-1.5">
                  <p className="font-bold text-[#183D2B]">
                    {isHi ? 'KVK व पशु चिकित्सक सलाह' : 'Consult Local Experts'}
                  </p>
                  <p className="text-[#183D2B]/85 leading-relaxed text-sm">
                    {isHi
                      ? 'फसल रोग, रासायनिक छिड़काव या पशु बीमारी के लिए हमेशा नजदीकी KVK या पशु चिकित्सक से सलाह लें।'
                      : 'Always consult your local Krishi Vigyan Kendra (KVK) or veterinarian for plant diseases, sprays, or ill livestock.'}
                  </p>
                </div>
                <div className="rounded-xl border border-[#183D2B]/12 bg-[#FAF7F0] p-4 space-y-1.5">
                  <p className="font-bold text-[#183D2B]">
                    {isHi ? 'स्पष्ट डेमो व स्थानीय डेटा पहचान' : 'Clear Demo Separation'}
                  </p>
                  <p className="text-[#183D2B]/85 leading-relaxed text-sm">
                    {isHi
                      ? 'सभी उदाहरण प्रविष्टियाँ स्पष्ट रूप से "डेमो डेटा" चिह्नित हैं; खेत प्रोफ़ाइल ब्राउज़र में और गाँव सहयोग ऑनलाइन सर्वर पर सुरक्षित रहता है।'
                      : 'Synthetic examples are strictly marked DEMO DATA. Your farm profile saves in browser storage while Village Cooperation syncs with the app server.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION H: FAQ */}
        <section className="py-16 sm:py-24 border-b border-[#183D2B]/10">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <HelpCircle className="mx-auto w-7 h-7 text-[#E8A72E]" aria-hidden="true" />
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#183D2B]">
                {t(UI_COPY.faq.title, language)}
              </h2>
            </div>

            <div className="mt-10 space-y-3">
              {UI_COPY.faq.items.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q.en}
                    className="rounded-xl border border-[#183D2B]/12 bg-[#FAF7F0] overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="min-h-[52px] w-full flex items-center justify-between gap-4 px-6 py-4 text-left font-display text-base sm:text-lg font-bold text-[#183D2B] hover:bg-[#183D2B]/5 transition-colors"
                    >
                      <span>{t(item.q, language)}</span>
                      <ChevronDown
                        className={`w-5 h-5 shrink-0 text-[#183D2B]/70 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <p className="px-6 pb-5 text-base leading-relaxed text-[#183D2B]/85">
                            {t(item.a, language)}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* SECTION I: FOOTER */}
      <footer className="bg-[#183D2B] text-[#F5F0E6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 border-b border-[#F5F0E6]/15 pb-10">
            <div className="md:col-span-4 space-y-3">
              <BrandMark variant="light" showTagline language={language} />
              <p className="text-base leading-relaxed text-[#F5F0E6]/85 pt-2">
                {t(UI_COPY.footer.mission, language)}
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <p className="text-sm font-bold uppercase tracking-wider text-[#E8A72E]">
                {t(UI_COPY.footer.navHeading, language)}
              </p>
              <nav aria-label="Footer navigation" className="flex flex-col gap-1.5 text-base">
                <a href="#home" className="min-h-[44px] inline-flex items-center text-[#F5F0E6]/85 hover:text-[#F5F0E6]">
                  {t(UI_COPY.nav.home, language)}
                </a>
                <a href="#how-it-works" className="min-h-[44px] inline-flex items-center text-[#F5F0E6]/85 hover:text-[#F5F0E6]">
                  {t(UI_COPY.nav.howItWorks, language)}
                </a>
                <a href="#about" className="min-h-[44px] inline-flex items-center text-[#F5F0E6]/85 hover:text-[#F5F0E6]">
                  {t(UI_COPY.nav.about, language)}
                </a>
                <button
                  type="button"
                  onClick={() => {
                    enterDemoMode();
                    navigate('/app');
                  }}
                  className="min-h-[44px] inline-flex items-center text-left text-[#F5F0E6]/85 hover:text-[#F5F0E6]"
                >
                  {t(UI_COPY.nav.liveDemo, language)}
                </button>
                <Link
                  to="/app"
                  onClick={() => exitDemoMode()}
                  className="min-h-[44px] inline-flex items-center font-semibold text-[#E8A72E] hover:text-[#F5F0E6]"
                >
                  {t(UI_COPY.nav.openPlatform, language)}
                </Link>
                <button
                  type="button"
                  onClick={() => setInfoModal('privacy')}
                  className="min-h-[44px] text-left text-sm text-[#F5F0E6]/85 hover:text-[#E8A72E] inline-flex items-center gap-1.5"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>{isHi ? 'डेटा व गोपनीयता सूचना' : 'Data & Privacy Note'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInfoModal('terms')}
                  className="min-h-[44px] text-left text-sm text-[#F5F0E6]/85 hover:text-[#E8A72E] inline-flex items-center gap-1.5"
                >
                  <AlertCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{isHi ? 'सलाह उपयोग की शर्तें' : 'Terms of Guidance'}</span>
                </button>
              </nav>
            </div>

            <div className="md:col-span-5 space-y-3">
              <p className="text-sm font-bold uppercase tracking-wider text-[#E8A72E]">
                {t(UI_COPY.footer.contactHeading, language)}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-sm text-[#F5F0E6]/85">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                  <span>{t(UI_COPY.footer.regionBadge, language)}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                  <span>{t(UI_COPY.footer.collabBadge, language)}</span>
                </span>
              </div>
              {contactSubmitted ? (
                <div className="rounded-xl border border-[#E8A72E]/40 bg-[#F5F0E6]/10 p-4 text-base text-[#F5F0E6]">
                  {t(UI_COPY.footer.sentMsg, language)}
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-3 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="footer-email" className="block text-sm font-semibold text-[#F5F0E6]/90 mb-1.5">
                        {t(UI_COPY.footer.emailPh, language)}
                      </label>
                      <input
                        id="footer-email"
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full min-h-[44px] rounded-lg border border-[#F5F0E6]/25 bg-[#F5F0E6]/10 px-3.5 py-2 text-base text-[#F5F0E6] placeholder:text-[#F5F0E6]/50 focus:border-[#E8A72E] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="footer-note" className="block text-sm font-semibold text-[#F5F0E6]/90 mb-1.5">
                        {t(UI_COPY.footer.notePh, language)}
                      </label>
                      <input
                        id="footer-note"
                        type="text"
                        required
                        minLength={3}
                        value={contactNote}
                        onChange={(e) => setContactNote(e.target.value)}
                        placeholder={isHi ? 'उदा. बाराबंकी KVK सहयोग' : 'e.g. Barabanki KVK inquiry'}
                        className="w-full min-h-[44px] rounded-lg border border-[#F5F0E6]/25 bg-[#F5F0E6]/10 px-3.5 py-2 text-base text-[#F5F0E6] placeholder:text-[#F5F0E6]/50 focus:border-[#E8A72E] focus:outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#E8A72E] px-5 py-2.5 text-sm font-bold text-[#183D2B] hover:bg-[#E8A72E]/90 transition-colors"
                  >
                    <Sprout className="w-4 h-4" aria-hidden="true" />
                    <span>{t(UI_COPY.footer.sendBtn, language)}</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#F5F0E6]/75">
            <p>
              © {new Date().getFullYear()} {t(UI_COPY.brand.name, language)} ·{' '}
              {t(UI_COPY.brand.tagline, language)}
            </p>
            <p>{t(UI_COPY.footer.disclaimer, language)}</p>
          </div>
        </div>
      </footer>

      {/* Privacy & Terms Informational Modal (Zero dead links) */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={infoModal === 'privacy' ? 'Privacy Note' : 'Terms of Guidance'}
        >
          <div
            className="fixed inset-0 bg-[#183D2B]/65 backdrop-blur-xs"
            onClick={() => setInfoModal(null)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[#183D2B]/15 bg-[#F5F0E6] p-6 shadow-2xl space-y-4 text-[#183D2B]">
            <div className="flex items-center justify-between border-b border-[#183D2B]/12 pb-3">
              <h3 className="font-display text-xl font-bold">
                {infoModal === 'privacy'
                  ? isHi
                    ? 'डेटा व गोपनीयता सूचना'
                    : 'Data & Privacy Note'
                  : isHi
                  ? 'सलाह उपयोग की शर्तें'
                  : 'Terms of Guidance'}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                aria-label="Close modal"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#183D2B]/20 hover:bg-[#183D2B]/8"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {infoModal === 'privacy' ? (
              <div className="text-base space-y-2.5 leading-relaxed text-[#183D2B]/85">
                <p>
                  {isHi
                    ? 'खेतकवच में दर्ज आपकी खेत प्रोफ़ाइल, संसाधन मात्रा और समस्या टिप्पणी आपके ब्राउज़र (localStorage) में सहेजी जाती है, ताकि ऑफलाइन भी उपलब्ध रहे। गाँव सहयोग के साझा अनुरोध और प्रस्ताव ऑनलाइन होने पर ऐप सर्वर पर सहेजे जाते हैं।'
                    : 'Your entered farm profile, resource quantities, and problem notes are stored locally in your browser storage for offline access, while Village Cooperation listings and matches sync with the app server when online.'}
                </p>
                <p>
                  {isHi
                    ? 'मौसम पूर्वानुमान के लिए केवल आपके चुने गए जिले या वैकल्पिक GPS निर्देशांक Open-Meteo को भेजे जाते हैं। कोई अनिवार्य लॉगिन या व्यक्तिगत ट्रैकिंग नहीं है।'
                    : 'Only selected district names or optional coordinates are queried against Open-Meteo for public weather forecasts. Optional field photos remain strictly in your local browser session.'}
                </p>
              </div>
            ) : (
              <div className="text-sm space-y-2.5 leading-relaxed text-[#183D2B]/85">
                <p>
                  {isHi
                    ? 'खेतकवच एक व्यावहारिक शीत तैयारी निर्णय-सहायता मंच है। यह किसी फसल की उपज, नुकसान की भरपाई या किसी बीमारी के वैज्ञानिक/चिकित्सकीय निदान की गारंटी नहीं देता।'
                    : 'KhetKavach provides structured winter preparedness guidance based on standard agricultural rules and live weather forecasts. It does not guarantee crop yields or diagnose plant or animal diseases.'}
                </p>
                <p>
                  {isHi
                    ? 'किसी भी कीटनाशक, रासायनिक उपचार या पशु स्वास्थ्य समस्या के लिए हमेशा अपने नजदीकी KVK विशेषज्ञ या पशु चिकित्सक से संपर्क करें।'
                    : 'For plant diseases, agrochemical sprays, or animal medical treatment, always consult a qualified local KVK expert or veterinarian.'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
