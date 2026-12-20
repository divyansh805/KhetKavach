import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Trash2 } from 'lucide-react';
import { ConfirmModal } from '../../components/ConfirmModal';
import { FarmSetupForm } from '../../components/FarmSetupForm';
import { useFarmContext } from '../../context/FarmContext';

export const FarmProfilePage: React.FC = () => {
  const { isDemoMode, enterDemoMode, resetFarmWorkspace, language, isProfileEmpty } = useFarmContext();
  const navigate = useNavigate();
  const isHi = language === 'hi';
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#183D2B]/12 pb-5">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#183D2B]">
            {isHi ? 'à¤–à¥‡à¤¤, à¤¸à¤‚à¤¸à¤¾à¤§à¤¨ à¤”à¤° à¤¸à¥‡à¤Ÿà¤¿à¤‚à¤—à¥à¤¸' : 'Farm Profile, Resources & Settings'}
          </h2>
          <p className="mt-1 text-base text-[#183D2B]/80">
            {isHi
              ? 'à¤…à¤ªà¤¨à¤¾ à¤¸à¥à¤¥à¤¾à¤¨, à¤«à¤¸à¤²à¥‡à¤‚ (à¤¬à¥€à¤˜à¤¾/à¤à¤•à¤¡à¤¼/à¤¹à¥‡à¤•à¥à¤Ÿà¥‡à¤¯à¤°), à¤ªà¤¶à¥à¤§à¤¨/à¤®à¥à¤°à¥à¤—à¥€ à¤”à¤° à¤‰à¤ªà¤²à¤¬à¥à¤§ à¤¸à¤¾à¤®à¤—à¥à¤°à¥€ à¤¦à¤°à¥à¤œ à¤•à¤°à¥‡à¤‚à¥¤'
              : 'Configure your location, crops (Bigha/Acre/Hectare), livestock/poultry, inventory, and regional preferences.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!isDemoMode && (
            <button
              type="button"
              onClick={() => {
                enterDemoMode();
                navigate('/app/planner');
              }}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#183D2B]/20 bg-[#FAF7F0] px-4 py-2 text-sm font-semibold text-[#183D2B] hover:border-[#E8A72E]"
            >
              <Sparkles className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
              <span>{isHi ? 'à¤¡à¥‡à¤®à¥‹ à¤®à¥‹à¤¡ à¤¦à¥‡à¤–à¥‡à¤‚' : 'Try Demo Mode'}</span>
            </button>
          )}

          {!isProfileEmpty && (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#183D2B]/25 px-4 py-2 text-sm font-semibold text-[#183D2B] hover:bg-[#E8A72E]/20"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>{isHi ? 'à¤ªà¥à¤°à¥‹à¤«à¤¼à¤¾à¤‡à¤² à¤°à¥€à¤¸à¥‡à¤Ÿ' : 'Clear Profile'}</span>
            </button>
          )}
        </div>
      </div>

      <FarmSetupForm
        onSavedSuccess={() => {}}
        submitLabelHi="à¤¸à¤¹à¥‡à¤œà¥‡à¤‚ à¤”à¤° à¤†à¤œ à¤•à¥€ à¤¶à¥€à¤¤ à¤¤à¥ˆà¤¯à¤¾à¤°à¥€ à¤–à¥‹à¤²à¥‡à¤‚"
        submitLabelEn="Save & Open Winter Planner"
      />

      <ConfirmModal
        open={confirmClearOpen}
        title={isHi ? 'à¤ªà¥à¤°à¥‹à¤«à¤¼à¤¾à¤‡à¤² à¤°à¥€à¤¸à¥‡à¤Ÿ à¤•à¤°à¥‡à¤‚?' : 'Clear Farm Profile?'}
        description={
          isHi
            ? 'à¤¯à¤¹ à¤•à¥à¤°à¤¿à¤¯à¤¾ à¤†à¤ªà¤•à¤¾ à¤µà¤°à¥à¤¤à¤®à¤¾à¤¨ à¤–à¥‡à¤¤ à¤µà¤¿à¤µà¤°à¤£ à¤”à¤° à¤¸à¥à¤¥à¤¾à¤¨à¥€à¤¯ à¤¯à¥‹à¤œà¤¨à¤¾à¤à¤‚ à¤¹à¤Ÿà¤¾ à¤¦à¥‡à¤—à¥€à¥¤'
            : 'This will reset your farm profile and locally saved plans to a clean empty state.'
        }
        confirmLabel={isHi ? 'à¤¹à¤¾à¤, à¤°à¥€à¤¸à¥‡à¤Ÿ à¤•à¤°à¥‡à¤‚' : 'Yes, Reset'}
        cancelLabel={isHi ? 'à¤°à¤¦à¥à¤¦ à¤•à¤°à¥‡à¤‚' : 'Cancel'}
        destructive
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          resetFarmWorkspace();
          setConfirmClearOpen(false);
        }}
      />
    </div>
  );
};

