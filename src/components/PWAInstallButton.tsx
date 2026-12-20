import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { LanguageCode } from '../types/khetkavach';

interface PWAInstallButtonProps {
  language: LanguageCode;
  variant?: 'compact' | 'sidebar';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language,
  variant = 'compact',
}) => {
  const isHi = language === 'hi';
  const { canPromptInstall, isInstalled, isIOS, triggerInstall } = usePWAInstall();
  const [iosHelpOpen, setIosHelpOpen] = useState(false);

  if (isInstalled) return null;
  if (!canPromptInstall && !isIOS) return null;

  const handleClick = async () => {
    if (canPromptInstall) {
      await triggerInstall();
    } else if (isIOS) {
      setIosHelpOpen((o) => !o);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'sidebar'
            ? 'w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#E8A72E] px-3.5 py-2.5 text-sm font-bold text-[#183D2B] hover:bg-[#E8A72E]/90 transition-colors'
            : 'min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#183D2B]/25 bg-[#FAF7F0] px-3.5 py-2 text-sm font-bold text-[#183D2B] hover:border-[#E8A72E] transition-colors whitespace-nowrap'
        }
      >
        {canPromptInstall ? (
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        ) : (
          <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
        )}
        <span>{isHi ? 'फ़ोन में ऐप इंस्टॉल करें' : 'Install App'}</span>
      </button>

      {iosHelpOpen && (
        <div
          role="dialog"
          aria-label={isHi ? 'ऐप जोड़ने का तरीका' : 'Install instructions'}
          className="absolute right-0 mt-2 w-72 rounded-xl border border-[#183D2B]/20 bg-[#FAF7F0] p-4 shadow-xl text-sm text-[#183D2B] z-50"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="font-bold">
              {isHi ? 'होम स्क्रीन पर जोड़ें' : 'Add to Home Screen'}
            </p>
            <button
              type="button"
              onClick={() => setIosHelpOpen(false)}
              aria-label={isHi ? 'बंद करें' : 'Close'}
              className="min-h-[44px] min-w-[44px] -mt-2 -mr-2 inline-flex items-center justify-center rounded-lg hover:bg-[#183D2B]/8"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-[#183D2B]/85">
            {isHi
              ? 'Safari में नीचे शेयर (Share) आइकन दबाएं और "Add to Home Screen" चुनें।'
              : 'Tap Share in Safari, then choose "Add to Home Screen".'}
          </p>
        </div>
      )}
    </div>
  );
};
