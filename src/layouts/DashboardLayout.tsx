import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  Handshake,
  History,
  Home,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { OfflineSyncBanner } from '../components/OfflineSyncBanner';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useFarmContext } from '../context/FarmContext';
import { translateDistrictLabel } from '../data/indianDistricts';
import { t, UI_COPY } from '../i18n/translations';

export const DashboardLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const {
    language,
    setLanguage,
    largeText,
    setLargeText,
    farmProfile,
    isProfileEmpty,
    isDemoMode,
    enterDemoMode,
    exitDemoMode,
    resetDemoMode,
    notifications,
    unreadAlertsCount,
    markAllNotificationsRead,
    isOnline,
    pendingSyncCount,
    failedSyncCount,
    isSyncing,
    retryOfflineSync,
  } = useFarmContext();
  const location = useLocation();
  const navigate = useNavigate();
  const isHi = language === 'hi';

  const navItems = [
    { to: '/app', end: true, label: isHi ? 'मुख्य चयन' : 'Start Choice', icon: Home },
    { to: '/app/planner', label: t(UI_COPY.sidebar.sheetTaiyari, language), icon: ShieldCheck },
    { to: '/app/village', label: t(UI_COPY.sidebar.gaonSahyog, language), icon: Handshake },
    { to: '/app/profile', label: isHi ? 'खेत प्रोफ़ाइल व सेटिंग्स' : 'Farm & Settings', icon: ClipboardList },
    { to: '/app/overview', label: t(UI_COPY.sidebar.overview, language), icon: LayoutDashboard },
    { to: '/app/history', label: t(UI_COPY.sidebar.history, language), icon: History },
  ];

  const getCurrentTitle = () => {
    const found = navItems.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    );
    return found ? found.label : isHi ? 'खेतकवच मंच' : 'KhetKavach Platform';
  };

  const localizedDistrict = farmProfile.location.district
    ? translateDistrictLabel(farmProfile.location.district, language)
    : '';

  return (
    <div
      className={`min-h-screen flex bg-[#F5F0E6] text-[#183D2B] ${
        largeText ? 'text-[18px] leading-relaxed' : ''
      }`}
    >
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#183D2B]/55 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Deep Pine Sidebar */}
      <aside
        aria-label="Application sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#183D2B] text-[#F5F0E6] flex flex-col justify-between transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center justify-between px-5 py-5 border-b border-[#F5F0E6]/12">
            <Link to="/" onClick={() => setSidebarOpen(false)}>
              <BrandMark variant="light" size="sm" showTagline language={language} />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[#F5F0E6]/85 hover:bg-[#F5F0E6]/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="mt-5 px-3 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `min-h-[48px] flex items-center gap-3 rounded-xl px-4 py-2.5 text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-[#E8A72E] text-[#183D2B] font-bold shadow-xs'
                        : 'text-[#F5F0E6]/90 hover:bg-[#F5F0E6]/10 hover:text-[#F5F0E6]'
                    }`
                  }
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="leading-snug">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#F5F0E6]/12 space-y-3">
          <PWAInstallButton language={language} variant="sidebar" />

          <div className="rounded-xl bg-[#F5F0E6]/8 px-3.5 py-3 text-sm text-[#F5F0E6]/85">
            <p className="font-bold text-[#E8A72E]">
              {isHi ? 'लाइव मौसम व स्थानीय इंजन' : 'Live Weather & Rules Engine'}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#F5F0E6]/80">
              {isHi
                ? 'आपका खेत विवरण इस डिवाइस पर सुरक्षित रहता है; गाँव सहयोग सर्वर पर जुड़ता है और मौसम Open-Meteo से आता है।'
                : 'Farm plan saves offline on this device; Village Cooperation syncs with the server and weather uses Open-Meteo.'}
            </p>
          </div>

          <div className="flex flex-col gap-1 pt-1">
            <button
              type="button"
              onClick={() => {
                enterDemoMode();
                setSidebarOpen(false);
                navigate('/app');
              }}
              className="min-h-[44px] w-full flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-[#F5F0E6]/85 hover:bg-[#F5F0E6]/10 hover:text-[#F5F0E6] text-left"
            >
              <span>{t(UI_COPY.sidebar.liveDemo, language)}</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </button>
            <Link
              to="/"
              onClick={() => {
                exitDemoMode();
                setSidebarOpen(false);
              }}
              className="min-h-[44px] flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-[#F5F0E6]/85 hover:bg-[#F5F0E6]/10 hover:text-[#F5F0E6]"
            >
              <span>{t(UI_COPY.sidebar.backToHome, language)}</span>
              <Home className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <header className="sticky top-0 z-30 border-b border-[#183D2B]/12 bg-[#F5F0E6]/95 backdrop-blur-sm">
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-2 gap-y-2 px-3 sm:px-6 lg:px-8 py-2 sm:py-2.5">
            <div className="order-1 flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation sidebar"
                className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#183D2B]/20 text-[#183D2B] hover:bg-[#183D2B]/8 shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Link
                to="/"
                onClick={() => exitDemoMode()}
                aria-label="Back to Home"
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#183D2B]/20 bg-[#FAF7F0] px-2.5 sm:px-3.5 py-2 text-sm font-bold text-[#183D2B] hover:border-[#E8A72E] hover:bg-[#E8A72E]/15 transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Back to Home</span>
              </Link>
            </div>

            <div className="order-3 w-full pt-1.5 border-t border-[#183D2B]/10 sm:border-t-0 sm:pt-0 sm:order-2 sm:w-auto sm:flex-1 sm:pl-2 min-w-0">
              <div className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-[#183D2B]/70">
                <span>{isHi ? 'खेतकवच' : 'KhetKavach'}</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="truncate">{getCurrentTitle()}</span>
              </div>
              <h1 className="font-display text-lg sm:text-xl font-bold text-[#183D2B] leading-snug break-words">
                {getCurrentTitle()}
              </h1>
            </div>

            <div className="order-2 sm:order-3 flex items-center gap-1 sm:gap-2 shrink-0 ml-auto sm:ml-0 relative">
              {/* Large Text Accessibility Toggle */}
              <button
                type="button"
                onClick={() => setLargeText(!largeText)}
                aria-pressed={largeText}
                title={isHi ? 'बड़ा फ़ॉन्ट चालू/बंद करें' : 'Toggle Large Text'}
                className={`min-h-[44px] min-w-[44px] px-2.5 sm:px-3 py-1.5 rounded-xl border text-sm font-bold transition-colors whitespace-nowrap inline-flex items-center justify-center gap-1.5 ${
                  largeText
                    ? 'border-[#183D2B] bg-[#183D2B] text-[#E8A72E]'
                    : 'border-[#183D2B]/20 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E]'
                }`}
              >
                <span>A+</span>
                <span className="hidden md:inline">{isHi ? 'बड़ा फ़ॉन्ट' : 'Large Text'}</span>
              </button>

              {/* Global हिन्दी | EN Selector (Hindi first) */}
              <div
                role="group"
                aria-label="Language selection"
                className="inline-flex rounded-xl border border-[#183D2B]/20 bg-[#FAF7F0] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setLanguage('hi')}
                  className={`min-h-[40px] px-2.5 sm:px-3 py-1.5 text-sm font-bold rounded-lg transition-colors whitespace-nowrap ${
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
                  className={`min-h-[40px] px-2.5 sm:px-3 py-1.5 text-sm font-bold rounded-lg transition-colors whitespace-nowrap ${
                    language === 'en'
                      ? 'bg-[#183D2B] text-[#F5F0E6]'
                      : 'text-[#183D2B]/80 hover:text-[#183D2B]'
                  }`}
                >
                  EN
                </button>
              </div>

              {/* Notifications Button */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  aria-expanded={notifOpen}
                  aria-label="Notifications"
                  className="relative min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#183D2B]/20 bg-[#FAF7F0] text-[#183D2B] hover:border-[#E8A72E] transition-colors"
                >
                  <Bell className="w-5 h-5" aria-hidden="true" />
                  {unreadAlertsCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E8A72E] px-1 text-xs font-bold text-[#183D2B] font-mono tabular-nums">
                      {unreadAlertsCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-[min(22rem,calc(100vw-1.5rem))] sm:w-96 rounded-xl border border-[#183D2B]/15 bg-[#FAF7F0] shadow-xl p-4 z-50"
                    >
                      <div className="flex items-center justify-between border-b border-[#183D2B]/10 pb-2.5">
                        <span className="font-display text-base font-bold text-[#183D2B]">
                          {isHi ? 'सूचनाएं व अलर्ट' : 'Alerts & Notifications'}
                        </span>
                        {unreadAlertsCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="min-h-[44px] px-2 text-sm font-semibold text-[#183D2B] underline underline-offset-2"
                          >
                            {isHi ? 'सभी पढ़ा हुआ चिह्नित करें' : 'Mark all read'}
                          </button>
                        )}
                      </div>
                      <div className="mt-3 max-h-72 overflow-y-auto space-y-2.5">
                        {notifications.length === 0 ? (
                          <p className="text-sm text-[#183D2B]/75 py-3 text-center">
                            {isHi ? 'अभी कोई नई सूचना नहीं है।' : 'No notifications yet.'}
                          </p>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n.id}
                              className={`rounded-lg p-3 text-sm border ${
                                n.read
                                  ? 'bg-[#F5F0E6]/60 border-[#183D2B]/10 text-[#183D2B]/80'
                                  : 'bg-[#E8A72E]/15 border-[#E8A72E]/40 text-[#183D2B]'
                              }`}
                            >
                              <p className="font-bold">{t(n.title, language)}</p>
                              <p className="mt-1 leading-relaxed">{t(n.message, language)}</p>
                            </div>
                          ))
                        )}
                      </div>
                      <div className="mt-3 pt-2 border-t border-[#183D2B]/10 text-right">
                        <Link
                          to="/app/history"
                          onClick={() => setNotifOpen(false)}
                          className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[#183D2B] hover:underline"
                        >
                          {isHi ? 'पूरा गतिविधि इतिहास देखें →' : 'View Activity History →'}
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile Link */}
              <Link
                to="/app/profile"
                aria-label={isHi ? 'खेत प्रोफ़ाइल' : 'Farm Profile'}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#183D2B]/20 bg-[#FAF7F0] px-2.5 sm:px-3 py-1.5 text-sm font-semibold text-[#183D2B] hover:border-[#E8A72E] transition-colors whitespace-nowrap"
              >
                <User className="w-4 h-4 text-[#183D2B] shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {isProfileEmpty
                    ? isHi
                      ? 'प्रोफ़ाइल बनाएं'
                      : 'Setup Profile'
                    : localizedDistrict || (isHi ? 'मेरा खेत' : 'My Farm')}
                </span>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 min-w-0 p-3.5 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-5">
          {isDemoMode && (
            <div
              role="status"
              className="rounded-xl border-2 border-[#E8A72E] bg-[#183D2B] text-[#F5F0E6] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-bold text-[#E8A72E]">
                  {isHi
                    ? 'उदाहरण डेटा · डेमो मोड सक्रिय'
                    : 'DEMO DATA · Isolated Demo Mode Active'}
                </p>
                <p className="text-sm text-[#F5F0E6]/85">
                  {isHi
                    ? 'आप केवल उदाहरण डेटा देख रहे हैं। आपके वास्तविक खेत की जानकारी और गाँव सहयोग सूची पूरी तरह अलग व सुरक्षित हैं।'
                    : 'You are viewing isolated demonstration records in memory only. Your real farm profile and village requests remain untouched.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={resetDemoMode}
                  className="min-h-[44px] rounded-lg border border-[#F5F0E6]/30 px-3.5 py-2 text-sm font-semibold text-[#F5F0E6] hover:border-[#E8A72E] whitespace-nowrap"
                >
                  {isHi ? 'डेमो रीसेट' : 'Reset Demo'}
                </button>
                <button
                  type="button"
                  onClick={exitDemoMode}
                  className="min-h-[44px] rounded-lg bg-[#E8A72E] px-4 py-2 text-sm font-bold text-[#183D2B] hover:bg-[#E8A72E]/90 whitespace-nowrap"
                >
                  {isHi ? 'डेमो बंद करें' : 'Exit Demo Mode'}
                </button>
              </div>
            </div>
          )}

          <OfflineSyncBanner
            isOnline={isOnline}
            pendingCount={pendingSyncCount}
            failedCount={failedSyncCount}
            isSyncing={isSyncing}
            onRetrySync={retryOfflineSync}
            language={language}
          />
          <Outlet />
        </main>
      </div>
    </div>
  );
};
