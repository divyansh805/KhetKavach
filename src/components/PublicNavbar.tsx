import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useFarmContext } from '../context/FarmContext';
import { t, UI_COPY } from '../i18n/translations';
import { BrandMark } from './BrandMark';
import { PWAInstallButton } from './PWAInstallButton';

interface PublicNavbarProps {
  activeSection?: string;
}

export const PublicNavbar: React.FC<PublicNavbarProps> = ({ activeSection = 'home' }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { language, setLanguage, exitDemoMode } = useFarmContext();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    setMobileOpen(false);
    if (location.pathname === '/') {
      e.preventDefault();
      if (sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      e.preventDefault();
      navigate(sectionId === 'home' ? '/' : `/#${sectionId}`);
    }
  };

  const navBg = scrolled
    ? 'bg-[#183D2B] text-[#F5F0E6] border-b border-[#F5F0E6]/12 shadow-md'
    : 'bg-[#F5F0E6]/90 text-[#183D2B] border-b border-[#183D2B]/10 backdrop-blur-md';

  const linkClass = (id: string) => {
    const isActive = location.pathname === '/' && activeSection === id;
    return `relative min-h-[44px] inline-flex items-center py-2 text-base font-medium whitespace-nowrap shrink-0 transition-colors ${
      scrolled
        ? isActive
          ? 'text-[#E8A72E]'
          : 'text-[#F5F0E6]/90 hover:text-[#F5F0E6]'
        : isActive
        ? 'text-[#183D2B] font-semibold'
        : 'text-[#183D2B]/85 hover:text-[#183D2B]'
    }`;
  };

  const LanguageSwitch = (
    <div
      role="group"
      aria-label="Global language selector"
      className={`inline-flex items-center rounded-xl p-0.5 border shrink-0 ${
        scrolled
          ? 'border-[#F5F0E6]/25 bg-[#F5F0E6]/10'
          : 'border-[#183D2B]/20 bg-[#FAF7F0]'
      }`}
    >
      <button
        type="button"
        onClick={() => setLanguage('hi')}
        className={`min-h-[40px] px-3 py-1.5 text-sm font-bold rounded-lg transition-colors whitespace-nowrap ${
          language === 'hi'
            ? scrolled
              ? 'bg-[#E8A72E] text-[#183D2B]'
              : 'bg-[#183D2B] text-[#F5F0E6]'
            : scrolled
            ? 'text-[#F5F0E6]/85 hover:text-[#F5F0E6]'
            : 'text-[#183D2B]/80 hover:text-[#183D2B]'
        }`}
      >
        हिन्दी
      </button>
      <button
        type="button"
        onClick={() => setLanguage('en')}
        className={`min-h-[40px] px-3 py-1.5 text-sm font-bold rounded-lg transition-colors whitespace-nowrap ${
          language === 'en'
            ? scrolled
              ? 'bg-[#E8A72E] text-[#183D2B]'
              : 'bg-[#183D2B] text-[#F5F0E6]'
            : scrolled
            ? 'text-[#F5F0E6]/85 hover:text-[#F5F0E6]'
            : 'text-[#183D2B]/80 hover:text-[#183D2B]'
        }`}
      >
        EN
      </button>
    </div>
  );

  return (
    <header className={`sticky top-0 z-40 transition-colors duration-300 ${navBg}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 py-2.5">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="rounded-md focus-visible:outline-2 focus-visible:outline-[#E8A72E]"
        >
          <BrandMark variant={scrolled ? 'light' : 'dark'} size="sm" language={language} />
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8">
          {[
            { id: 'home', label: t(UI_COPY.nav.home, language), href: '#home' },
            { id: 'how-it-works', label: t(UI_COPY.nav.howItWorks, language), href: '#how-it-works' },
            { id: 'about', label: t(UI_COPY.nav.about, language), href: '#about' },
          ].map((item) => {
            const isActive = location.pathname === '/' && activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleAnchor(e, item.id)}
                className={linkClass(item.id)}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#E8A72E]"
                    transition={{ duration: 0.2 }}
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <PWAInstallButton language={language} variant="compact" />
          {LanguageSwitch}
          <Link
            to="/app"
            onClick={() => exitDemoMode()}
            className={`min-h-[44px] inline-flex items-center justify-center rounded-xl px-5 py-2 text-base font-semibold transition-all whitespace-nowrap shrink-0 ${
              scrolled
                ? 'bg-[#E8A72E] text-[#183D2B] hover:bg-[#E8A72E]/90'
                : 'bg-[#183D2B] text-[#F5F0E6] hover:bg-[#23543C]'
            }`}
          >
            {t(UI_COPY.nav.openPlatform, language)}
          </Link>
        </div>

        <div className="flex lg:hidden items-center gap-2 shrink-0">
          {LanguageSwitch}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
              scrolled
                ? 'border-[#F5F0E6]/20 text-[#F5F0E6] hover:bg-[#F5F0E6]/10'
                : 'border-[#183D2B]/20 text-[#183D2B] hover:bg-[#183D2B]/8'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden overflow-hidden border-t border-[#183D2B]/12 bg-[#F5F0E6] text-[#183D2B]"
          >
            <div className="px-4 py-4 space-y-2">
              <a
                href="#home"
                onClick={(e) => handleAnchor(e, 'home')}
                className="min-h-[44px] flex items-center rounded-xl px-3 py-2.5 text-base font-medium hover:bg-[#183D2B]/8"
              >
                {t(UI_COPY.nav.home, language)}
              </a>
              <a
                href="#how-it-works"
                onClick={(e) => handleAnchor(e, 'how-it-works')}
                className="min-h-[44px] flex items-center rounded-xl px-3 py-2.5 text-base font-medium hover:bg-[#183D2B]/8"
              >
                {t(UI_COPY.nav.howItWorks, language)}
              </a>
              <a
                href="#about"
                onClick={(e) => handleAnchor(e, 'about')}
                className="min-h-[44px] flex items-center rounded-xl px-3 py-2.5 text-base font-medium hover:bg-[#183D2B]/8"
              >
                {t(UI_COPY.nav.about, language)}
              </a>
              <div className="pt-2 space-y-2">
                <PWAInstallButton language={language} variant="sidebar" />
                <Link
                  to="/app"
                  onClick={() => {
                    exitDemoMode();
                    setMobileOpen(false);
                  }}
                  className="min-h-[48px] flex items-center justify-center rounded-xl bg-[#183D2B] px-4 py-2.5 text-base font-semibold text-[#F5F0E6]"
                >
                  {t(UI_COPY.nav.openPlatform, language)}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
