import type { SachetAlertResponse } from '../types/khetkavach';

const OFFICIAL_SACHET_PORTAL = 'https://sachet.ndma.gov.in/';

/**
 * Fetches official NDMA Sachet status strictly via our server proxy (/api/sachet).
 * Never scrapes HTML blindly in the browser and never invents official warnings.
 */
export async function fetchNdmaSachetAlerts(params: {
  state?: string;
  district?: string;
}): Promise<SachetAlertResponse> {
  const qs = new URLSearchParams();
  if (params.state) qs.set('state', params.state);
  if (params.district) qs.set('district', params.district);

  try {
    const response = await fetch(`/api/sachet?${qs.toString()}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = (await response.json()) as SachetAlertResponse;
    return data;
  } catch {
    return {
      status: 'unavailable',
      sourceLabel: 'NDMA Sachet (National Disaster Management Authority)',
      officialPortalUrl: OFFICIAL_SACHET_PORTAL,
      fetchedAt: new Date().toISOString(),
      alerts: [],
      note: {
        en: 'Official NDMA Sachet feed could not be reached from this session. Use the official portal link below to check live government advisories directly.',
        hi: 'इस सत्र में आधिकारिक NDMA Sachet फ़ीड से संपर्क नहीं हो सका। सीधी सरकारी चेतावनी जांचने के लिए नीचे दिए गए आधिकारिक पोर्टल लिंक का उपयोग करें।',
      },
    };
  }
}

export interface VoiceBriefingApiResponse {
  mode: 'aws-polly' | 'browser-fallback';
  configured: boolean;
  audioBase64?: string;
  contentType?: string;
  message: string;
}

export async function requestPollyVoiceBriefing(payload: {
  text: string;
  language: 'hi' | 'en';
}): Promise<VoiceBriefingApiResponse> {
  try {
    const response = await fetch('/api/polly-briefing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return (await response.json()) as VoiceBriefingApiResponse;
  } catch {
    return {
      mode: 'browser-fallback',
      configured: false,
      message: 'Amazon Polly backend unavailable; using browser speech playback.',
    };
  }
}

export interface TelegramDispatchResponse {
  delivered: boolean;
  configured: boolean;
  message: string;
}

export async function sendTelegramBriefing(payload: {
  chatId: string;
  messageText: string;
}): Promise<TelegramDispatchResponse> {
  try {
    const response = await fetch('/api/telegram-alert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return (await response.json()) as TelegramDispatchResponse;
  } catch {
    return {
      delivered: false,
      configured: false,
      message: 'Unable to reach Telegram dispatch endpoint.',
    };
  }
}
