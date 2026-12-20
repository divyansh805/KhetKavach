import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, Handshake, History, ShieldCheck } from 'lucide-react';
import { APP_IMAGES } from '../../assets/imageRegistry';
import { ResilientImage } from '../../components/ResilientImage';
import { useFarmContext } from '../../context/FarmContext';
import { translateDistrictLabel } from '../../data/indianDistricts';

export const PlatformEntryPage: React.FC = () => {
  const { language, isProfileEmpty, farmProfile } = useFarmContext();
  const isHi = language === 'hi';

  return (
    <div className="space-y-8 py-2">
      {/* Calm Hindi-first Greeting */}
      <header className="max-w-3xl space-y-2">
        <p className="text-sm font-bold tracking-wide text-[#183D2B]/75">
          {isHi ? 'खेतकवच · खेत सुरक्षित, किसान तैयार।' : 'KhetKavach · Farm Safe. Farmer Prepared.'}
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#183D2B]">
          {isHi ? 'आज आप किस कार्य से शुरुआत करना चाहते हैं?' : 'What Would You Like to Do Today?'}
        </h2>
        <p className="text-base text-[#183D2B]/85">
          {isHi
            ? 'अपने खेत की शीत सुरक्षा योजना बनाने या गाँव के अन्य किसानों के साथ संसाधन साझा करने के लिए नीचे से एक विकल्प चुनें।'
            : 'Select one of the two primary workflows below to plan tonight’s farm protection or coordinate village resources.'}
        </p>
      </header>

      {/* EXACTLY TWO PRIMARY CAPABILITY CARDS UPFRONT */}
      <section
        aria-label={isHi ? 'मुख्य कार्य विकल्प' : 'Primary platform choices'}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8"
      >
        {/* CHOICE 1: WINTER PLANNER */}
        <article className="group rounded-2xl border border-[#183D2B]/18 bg-[#FAF7F0] overflow-hidden flex flex-col justify-between shadow-sm hover:border-[#E8A72E] hover:shadow-md transition-all">
          <div>
            <div className="relative h-52 sm:h-60 overflow-hidden bg-[#183D2B]">
              <ResilientImage
                src={APP_IMAGES.heroIndianWinterFarm}
                alt="Farmer inspecting winter crops and buffalo shelter"
                fallbackTitle="Winter Farm Protection"
                loading="eager"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#183D2B]/85 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-sm text-[#F5F0E6]">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#E8A72E]">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{isHi ? 'विकल्प 1 · खेत निर्णय' : 'Option 1 · Farm Planning'}</span>
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-7 space-y-3">
              <h3 className="font-display text-2xl font-bold text-[#183D2B]">
                {isHi ? 'आज की शीत तैयारी' : "Today's Winter Prep"}
              </h3>
              <p className="text-base leading-relaxed text-[#183D2B]/85">
                {isHi
                  ? 'अपने जिले का मौसम व धूप देखें, खेत की फसलें, पशु व उपलब्ध संसाधन दर्ज करें, वर्तमान समस्या बताएं और शाम से पहले के स्पष्ट सुरक्षा कदम पाएं।'
                  : 'Check local temperature and sunshine, enter crops, livestock, and resources, report visible issues, and get step-by-step pre-sunset actions.'}
              </p>
              <ul className="pt-1 space-y-1.5 text-sm text-[#183D2B]/80">
                <li>
                  •{' '}
                  {isHi
                    ? 'लाइव तापमान, धूप के घंटे, बादल और रात की गिरावट'
                    : 'Live temperature, sunshine hours, clouds & overnight drop'}
                </li>
                <li>
                  •{' '}
                  {isHi
                    ? 'दृश्य मार्गदर्शन, कमी की पहचान और सुबह की जांच'
                    : 'Visual setup guides, shortage breakdown & morning-after check'}
                </li>
              </ul>
            </div>
          </div>

          <div className="px-6 sm:px-7 pb-6 sm:pb-7">
            <Link
              to="/app/planner"
              className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#183D2B] px-6 py-3 text-base font-bold text-[#F5F0E6] hover:bg-[#23543C] transition-colors"
            >
              <span>{isHi ? 'आज की शीत तैयारी शुरू करें' : 'Open Winter Planner'}</span>
              <ArrowRight className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
            </Link>
          </div>
        </article>

        {/* CHOICE 2: VILLAGE COOPERATION */}
        <article className="group rounded-2xl border border-[#183D2B]/18 bg-[#FAF7F0] overflow-hidden flex flex-col justify-between shadow-sm hover:border-[#E8A72E] hover:shadow-md transition-all">
          <div>
            <div className="relative h-52 sm:h-60 overflow-hidden bg-[#183D2B]">
              <ResilientImage
                src={APP_IMAGES.villageResourceCoop}
                alt="Farmers coordinating straw and tarpaulin sheets for village winter support"
                fallbackTitle="Village Cooperation"
                loading="eager"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#183D2B]/85 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-sm text-[#F5F0E6]">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#E8A72E]">
                  <Handshake className="w-4 h-4" aria-hidden="true" />
                  <span>{isHi ? 'विकल्प 2 · गाँव स्तर' : 'Option 2 · Community Pool'}</span>
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-7 space-y-3">
              <h3 className="font-display text-2xl font-bold text-[#183D2B]">
                {isHi ? 'गाँव सहयोग' : 'Village Cooperation'}
              </h3>
              <p className="text-base leading-relaxed text-[#183D2B]/85">
                {isHi
                  ? 'पुआल, तिरपाल, चारा या श्रम की कमी होने पर गाँव में अनुरोध पोस्ट करें—या अपनी सुरक्षा सीमा सुरक्षित रखते हुए अतिरिक्त सामग्री साझा करें।'
                  : 'Request straw, tarpaulins, fodder, or help when your farm runs short—or safely offer genuine excess stock after protecting your reserve.'}
              </p>
              <ul className="pt-1 space-y-1.5 text-sm text-[#183D2B]/80">
                <li>
                  •{' '}
                  {isHi
                    ? '"मुझे सामान चाहिए" और "मेरे पास अतिरिक्त सामान है" सुविधा'
                    : '"Request Resources" and "Offer Resources" workflows'}
                </li>
                <li>
                  •{' '}
                  {isHi
                    ? 'सुरक्षा रिज़र्व जांच: आपका जरूरी स्टॉक कभी गलती से साझा नहीं होता'
                    : 'Safety-reserve guard prevents accidentally offering needed stock'}
                </li>
              </ul>
            </div>
          </div>

          <div className="px-6 sm:px-7 pb-6 sm:pb-7">
            <Link
              to="/app/village"
              className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#E8A72E] px-6 py-3 text-base font-bold text-[#183D2B] hover:bg-[#E8A72E]/90 transition-colors"
            >
              <span>{isHi ? 'गाँव सहयोग खोलें' : 'Open Village Cooperation'}</span>
              <ArrowRight className="w-5 h-5 text-[#183D2B]" aria-hidden="true" />
            </Link>
          </div>
        </article>
      </section>

      {/* Discreet Secondary Links — >= 44px height & >= 14px text */}
      <footer className="pt-2 border-t border-[#183D2B]/12 flex flex-wrap items-center justify-between gap-4 text-sm sm:text-base text-[#183D2B]/80">
        <div className="flex flex-wrap items-center gap-4">
          <Link
            to="/app/profile"
            className="min-h-[44px] inline-flex items-center gap-2 font-semibold text-[#183D2B] hover:underline"
          >
            <ClipboardList className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
            <span>
              {isProfileEmpty
                ? isHi
                  ? 'खेत प्रोफ़ाइल व सेटिंग्स'
                  : 'Farm Profile & Settings'
                : `${isHi ? 'खेत प्रोफ़ाइल:' : 'Farm Profile:'} ${
                    farmProfile.location.district
                      ? translateDistrictLabel(farmProfile.location.district, language)
                      : ''
                  }`}
            </span>
          </Link>
          <Link
            to="/app/history"
            className="min-h-[44px] inline-flex items-center gap-2 font-semibold text-[#183D2B] hover:underline"
          >
            <History className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
            <span>{isHi ? 'गतिविधि और योजना इतिहास' : 'Saved Plans & History'}</span>
          </Link>
        </div>
        {!isProfileEmpty && (
          <Link
            to="/app/overview"
            className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[#183D2B]/85 hover:text-[#183D2B] underline"
          >
            {isHi ? 'संक्षिप्त खेत सारांश देखें →' : 'View Compact Farm Summary →'}
          </Link>
        )}
      </footer>
    </div>
  );
};
