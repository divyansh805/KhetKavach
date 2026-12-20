import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardCheck, Sunrise } from 'lucide-react';
import { useFarmContext } from '../context/FarmContext';
import { t } from '../i18n/translations';
import type { MorningAfterObservation } from '../types/khetkavach';

export const MorningAfterCheck: React.FC = () => {
  const { language, morningObservations, recordMorningObservation } = useFarmContext();
  const isHi = language === 'hi';

  const [cropCondition, setCropCondition] =
    useState<MorningAfterObservation['cropCondition']>('good');
  const [nurseryCondition, setNurseryCondition] =
    useState<MorningAfterObservation['nurseryCondition']>('good');
  const [animalCondition, setAnimalCondition] =
    useState<MorningAfterObservation['animalCondition']>('good');
  const [shelterBeddingCondition, setShelterBeddingCondition] =
    useState<MorningAfterObservation['shelterBeddingCondition']>('dry');
  const [recommendedActionsCompleted, setRecommendedActionsCompleted] = useState<boolean>(true);
  const [newProblemObserved, setNewProblemObserved] = useState<boolean>(false);
  const [newProblemNote, setNewProblemNote] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    try {
      await recordMorningObservation({
        cropCondition,
        nurseryCondition,
        animalCondition,
        shelterBeddingCondition,
        recommendedActionsCompleted,
        newProblemObserved,
        newProblemNote: newProblemObserved ? newProblemNote.trim() : undefined,
        notes: notes.trim(),
      });
      setNotes('');
      setNewProblemNote('');
      setNewProblemObserved(false);
      setSavedNotice(
        isHi
          ? 'सुबह की जांच सहेजी गई! आज रात की प्राथमिकता योजना अपडेट कर दी गई है।'
          : "Morning check saved to Activity History! Tonight's priority plan has been adjusted accordingly."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-labelledby="morning-check-heading"
      className="rounded-2xl border border-[#183D2B]/15 bg-[#FAF7F0] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#183D2B]/10 pb-4">
        <div className="flex items-start gap-3">
          <Sunrise className="w-6 h-6 text-[#E8A72E] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 id="morning-check-heading" className="font-display text-xl font-bold text-[#183D2B]">
              {isHi
                ? 'सुबह की ठंड-बाद जांच (फसल व पशु हाल)'
                : 'Morning-After Cold Inspection'}
            </h3>
            <p className="mt-1 text-sm sm:text-base text-[#183D2B]/80">
              {isHi
                ? 'सुबह फसल, नर्सरी, पशु और बिछावन देखकर दर्ज करें ताकि आज शाम की तैयारी समायोजित हो सके।'
                : 'Log what you see after a cold night. Saves to Activity History and adjusts tonight’s practical preparation.'}
            </p>
          </div>
        </div>
        {morningObservations.length > 0 && (
          <Link
            to="/app/history"
            className="min-h-[44px] inline-flex items-center text-base font-bold text-[#183D2B] underline underline-offset-4 shrink-0"
          >
            {isHi ? `पिछले लॉग देखें (${morningObservations.length})` : `View Logs (${morningObservations.length})`}
          </Link>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="obs-crop" className="block text-base font-bold text-[#183D2B]">
              {isHi ? 'फसल की स्थिति' : 'Field Crop Condition'}
            </label>
            <select
              id="obs-crop"
              value={cropCondition}
              onChange={(e) =>
                setCropCondition(e.target.value as MorningAfterObservation['cropCondition'])
              }
              className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-3 py-2 text-base font-semibold text-[#183D2B]"
            >
              <option value="good">{isHi ? 'सामान्य / स्वस्थ' : 'Looks normal / unaffected'}</option>
              <option value="mild_stress">{isHi ? 'हल्का ठंड/ओस तनाव' : 'Mild cold stress / wilted tips'}</option>
              <option value="needs_attention">{isHi ? 'बाहरी पत्तियों पर पाला' : 'Outer leaf frost scorching'}</option>
            </select>
          </div>

          <div>
            <label htmlFor="obs-nursery" className="block text-base font-bold text-[#183D2B]">
              {isHi ? 'नर्सरी की स्थिति' : 'Nursery Bed Condition'}
            </label>
            <select
              id="obs-nursery"
              value={nurseryCondition}
              onChange={(e) =>
                setNurseryCondition(e.target.value as MorningAfterObservation['nurseryCondition'])
              }
              className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-3 py-2 text-base font-semibold text-[#183D2B]"
            >
              <option value="good">{isHi ? 'सुरक्षित व सीधी पौध' : 'Protected & upright'}</option>
              <option value="mild_stress">{isHi ? 'पौध थोड़ी मुरझाई' : 'Slightly wilted / chilled'}</option>
              <option value="needs_attention">{isHi ? 'कवर खुला / ठंड का असर' : 'Cover slipped / cold impact'}</option>
            </select>
          </div>

          <div>
            <label htmlFor="obs-animal" className="block text-base font-bold text-[#183D2B]">
              {isHi ? 'पशुधन / मुर्गी स्थिति' : 'Livestock / Poultry'}
            </label>
            <select
              id="obs-animal"
              value={animalCondition}
              onChange={(e) =>
                setAnimalCondition(e.target.value as MorningAfterObservation['animalCondition'])
              }
              className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-3 py-2 text-base font-semibold text-[#183D2B]"
            >
              <option value="good">{isHi ? 'सक्रिय व सामान्य' : 'Active & feeding normally'}</option>
              <option value="mild_stress">{isHi ? 'हल्की कंपकंपी' : 'Mild shivering / cold discomfort'}</option>
              <option value="needs_attention">{isHi ? 'सुस्त या चारा कम खाया' : 'Lethargic / low intake'}</option>
            </select>
          </div>

          <div>
            <label htmlFor="obs-bedding" className="block text-base font-bold text-[#183D2B]">
              {isHi ? 'आश्रय व बिछावन' : 'Shelter & Bedding'}
            </label>
            <select
              id="obs-bedding"
              value={shelterBeddingCondition}
              onChange={(e) =>
                setShelterBeddingCondition(
                  e.target.value as MorningAfterObservation['shelterBeddingCondition']
                )
              }
              className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-3 py-2 text-base font-semibold text-[#183D2B]"
            >
              <option value="dry">{isHi ? 'सूखा और सुरक्षित' : 'Dry & wind-protected'}</option>
              <option value="damp">{isHi ? 'बिछावन गीला हो गया' : 'Bedding became damp'}</option>
              <option value="wind_exposed">{isHi ? 'हवा अंदर आ रही है' : 'Draft / cold wind entering'}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-base">
          <label className="min-h-[52px] rounded-xl border border-[#183D2B]/15 bg-[#F5F0E6] p-4 flex items-center gap-3 cursor-pointer font-semibold text-[#183D2B]">
            <input
              type="checkbox"
              checked={recommendedActionsCompleted}
              onChange={(e) => setRecommendedActionsCompleted(e.target.checked)}
              className="h-5 w-5 accent-[#183D2B] shrink-0"
            />
            <span>
              {isHi
                ? 'क्या कल रात सुझाए गए सुरक्षा कार्य पूरे किए गए?'
                : 'Were recommended cold protection steps completed last evening?'}
            </span>
          </label>

          <div className="rounded-xl border border-[#183D2B]/15 bg-[#F5F0E6] p-4 space-y-2.5">
            <label className="flex items-center gap-3 cursor-pointer font-semibold text-[#183D2B]">
              <input
                type="checkbox"
                checked={newProblemObserved}
                onChange={(e) => setNewProblemObserved(e.target.checked)}
                className="h-5 w-5 accent-[#183D2B] shrink-0"
              />
              <span>
                {isHi
                  ? 'सुबह कोई नई समस्या या पाले का असर दिखा?'
                  : 'New problem or cold damage observed this morning?'}
              </span>
            </label>
            {newProblemObserved && (
              <input
                type="text"
                value={newProblemNote}
                onChange={(e) => setNewProblemNote(e.target.value)}
                placeholder={
                  isHi
                    ? 'समस्या लिखें (उदा. मेड़ वाली सरसों की पत्तियाँ मुड़ी हैं)'
                    : 'Describe observed issue (e.g. outer mustard leaves scorched)'
                }
                className="w-full min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#FAF7F0] px-3.5 py-2 text-base text-[#183D2B]"
              />
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              isHi
                ? 'अतिरिक्त खेत टिप्पणी (वैकल्पिक, उदा. उत्तरी मेड़ पर अधिक ओस थी)'
                : 'Optional note (e.g. heavy dew on north plot edge)'
            }
            className="flex-1 min-h-[44px] rounded-lg border border-[#183D2B]/25 bg-[#F5F0E6] px-4 py-2 text-base text-[#183D2B]"
          />
          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#183D2B] px-6 py-2.5 text-base font-semibold text-[#F5F0E6] hover:bg-[#23543C] whitespace-nowrap"
          >
            <ClipboardCheck className="w-5 h-5 text-[#E8A72E]" aria-hidden="true" />
            <span>{isHi ? 'जांच सहेजें व योजना अपडेट करें' : 'Save Check & Adjust Plan'}</span>
          </button>
        </div>
      </form>

      {savedNotice && (
        <div
          role="status"
          className="rounded-lg bg-[#183D2B] px-4 py-3 text-base font-medium text-[#F5F0E6] flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-5 h-5 text-[#E8A72E] shrink-0" aria-hidden="true" />
          <span>{savedNotice}</span>
        </div>
      )}

      {morningObservations.length > 0 && (
        <div className="pt-3 border-t border-[#183D2B]/10 space-y-2.5">
          <p className="text-sm font-bold text-[#183D2B]/75">
            {isHi ? 'नवीनतम सुबह की जांच व अगली रात का सुझाव' : 'Latest Inspection & Next-Night Adjustment'}
          </p>
          <div className="rounded-xl bg-[#F5F0E6] border border-[#183D2B]/12 p-4 text-sm sm:text-base space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-sm text-[#183D2B]/70">
              <span>{new Date(morningObservations[0].recordedAt).toLocaleString()}</span>
              <span>
                {morningObservations[0].recommendedActionsCompleted === false
                  ? isHi
                    ? 'पिछले कार्य अधूरे थे'
                    : 'Previous actions incomplete'
                  : isHi
                  ? 'कार्य पूरे हुए'
                  : 'Actions completed'}
              </span>
            </div>
            <p className="font-semibold text-[#183D2B]">
              {t(morningObservations[0].nextNightAdjustment, language)}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
