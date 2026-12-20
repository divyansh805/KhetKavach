import React from 'react';
import { CloudOff, RefreshCw, Wifi } from 'lucide-react';
import type { LanguageCode } from '../types/khetkavach';

interface OfflineSyncBannerProps {
  isOnline: boolean;
  pendingCount: number;
  failedCount: number;
  isSyncing: boolean;
  onRetrySync?: () => void;
  language: LanguageCode;
}

export const OfflineSyncBanner: React.FC<OfflineSyncBannerProps> = ({
  isOnline,
  pendingCount,
  failedCount,
  isSyncing,
  onRetrySync,
  language,
}) => {
  const isHi = language === 'hi';

  if (isOnline && pendingCount === 0 && failedCount === 0 && !isSyncing) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`rounded-xl border px-4 py-3 text-sm sm:text-base flex flex-wrap items-center justify-between gap-3 ${
        !isOnline
          ? 'border-[#E8A72E] bg-[#E8A72E]/22 text-[#183D2B]'
          : failedCount > 0
          ? 'border-[#E8A72E] bg-[#E8A72E]/18 text-[#183D2B]'
          : 'border-[#183D2B]/20 bg-[#FAF7F0] text-[#183D2B]'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {!isOnline ? (
          <CloudOff className="w-5 h-5 text-[#183D2B] shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <Wifi className="w-5 h-5 text-[#183D2B] shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <div>
          {!isOnline ? (
            <p className="font-bold">
              {isHi
                ? 'ऑफ़लाइन मोड: पुराना कैश डेटा दिख रहा है।'
                : 'Offline Mode: Showing locally saved farm plan & cached data.'}
            </p>
          ) : isSyncing ? (
            <p className="font-bold">
              {isHi ? 'प्रतीक्षारत बदलाव सिंक हो रहे हैं...' : 'Syncing queued updates to server...'}
            </p>
          ) : failedCount > 0 ? (
            <p className="font-bold">
              {isHi
                ? `${failedCount} बदलाव सिंक नहीं हो सके।`
                : `${failedCount} queued update(s) failed to sync.`}
            </p>
          ) : (
            <p className="font-bold">
              {isHi
                ? `${pendingCount} बदलाव सिंक के लिए प्रतीक्षारत हैं।`
                : `${pendingCount} update(s) waiting to sync.`}
            </p>
          )}
          <p className="text-sm text-[#183D2B]/80">
            {!isOnline
              ? isHi
                ? 'नया मौसम व गाँव सहयोग के साझा दावे इंटरनेट आने पर ही पक्के होंगे। कार्य-स्थिति फोन में सहेजी जा रही है।'
                : 'Fresh weather & shared village claims require internet. Local progress stays saved on this device.'
              : isHi
              ? 'नेटवर्क वापस आने पर सभी प्रतीक्षारत प्रविष्टियाँ सर्वर में सुरक्षित जुड़ जाएंगी।'
              : 'Queued items sync automatically once connection is stable.'}
          </p>
        </div>
      </div>

      {isOnline && (pendingCount > 0 || failedCount > 0) && onRetrySync && (
        <button
          type="button"
          onClick={onRetrySync}
          disabled={isSyncing}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#183D2B] px-4 py-2 text-sm font-bold text-[#F5F0E6] hover:bg-[#23543C] disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{isHi ? 'अभी सिंक करें' : 'Sync Now'}</span>
        </button>
      )}
    </div>
  );
};
