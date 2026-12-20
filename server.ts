import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { villageRepository } from './server/villageRepository';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const OFFICIAL_SACHET_PORTAL = 'https://sachet.ndma.gov.in/';
const SACHET_RSS_CANDIDATES = [
  'https://sachet.ndma.gov.in/cap_public_website/rss/rss_india.xml',
  'https://sachet.ndma.gov.in/cap_public_website/FetchRssFeed',
];

interface CachedSachetEntry {
  fetchedAt: string;
  expiresAt: number;
  etag?: string;
  alerts: Array<{
    id: string;
    title: string;
    publishedAt: string;
    summary: string;
    link: string;
  }>;
  reachable: boolean;
}

let sachetCache: CachedSachetEntry | null = null;

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return match ? decodeXmlEntities(match[1]) : '';
}

function parseRssAlerts(xmlText: string) {
  const items: CachedSachetEntry['alerts'] = [];
  const itemMatches = xmlText.match(/<item\b[\s\S]*?<\/item>/gi) || [];

  for (let i = 0; i < itemMatches.length; i += 1) {
    const rawItem = itemMatches[i];
    const title = extractTag(rawItem, 'title');
    const description = extractTag(rawItem, 'description');
    const link = extractTag(rawItem, 'link') || OFFICIAL_SACHET_PORTAL;
    const pubDate = extractTag(rawItem, 'pubDate') || new Date().toISOString();
    const guid = extractTag(rawItem, 'guid') || `sachet-${i}-${pubDate}`;

    if (title) {
      items.push({
        id: guid,
        title,
        summary: description || title,
        link,
        publishedAt: pubDate,
      });
    }
  }
  return items;
}

async function fetchSachetFromOfficialFeed() {
  const now = Date.now();
  if (sachetCache && now < sachetCache.expiresAt) {
    return sachetCache;
  }

  for (const feedUrl of SACHET_RSS_CANDIDATES) {
    try {
      const headers: Record<string, string> = {
        Accept: 'application/rss+xml, application/xml, text/xml',
        'User-Agent': 'KhetKavach-Preparedness-Client/1.0',
      };
      if (sachetCache?.etag) {
        headers['If-None-Match'] = sachetCache.etag;
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(feedUrl, { headers, signal: controller.signal });
      clearTimeout(timeout);

      if (res.status === 304 && sachetCache) {
        sachetCache = {
          ...sachetCache,
          fetchedAt: new Date().toISOString(),
          expiresAt: now + 15 * 60 * 1000,
        };
        return sachetCache;
      }

      if (!res.ok) continue;

      const xmlText = await res.text();
      if (!xmlText.includes('<rss') && !xmlText.includes('<feed') && !xmlText.includes('<item')) {
        continue;
      }

      const alerts = parseRssAlerts(xmlText);
      const etag = res.headers.get('etag') || undefined;
      sachetCache = {
        fetchedAt: new Date().toISOString(),
        expiresAt: now + 15 * 60 * 1000,
        etag,
        alerts,
        reachable: true,
      };
      return sachetCache;
    } catch {
      // try next candidate cleanly
    }
  }

  return {
    fetchedAt: new Date().toISOString(),
    expiresAt: now + 5 * 60 * 1000,
    alerts: [],
    reachable: false,
  };
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'khetkavach-server',
      pollyConfigured: Boolean(
        process.env.AWS_REGION && process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
      ),
      telegramConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN),
    });
  });

  // Verified NDMA Sachet Official Alert Proxy with ETag caching & zero invented alerts
  app.get('/api/sachet', async (req, res) => {
    const state = String(req.query.state || '').trim().toLowerCase();
    const district = String(req.query.district || '').trim().toLowerCase();

    const feedResult = await fetchSachetFromOfficialFeed();

    if (!feedResult.reachable) {
      return res.json({
        status: 'unavailable',
        sourceLabel: 'NDMA Sachet (Official CAP / RSS Feed)',
        officialPortalUrl: OFFICIAL_SACHET_PORTAL,
        fetchedAt: feedResult.fetchedAt,
        alerts: [],
        note: {
          en: 'Official NDMA Sachet RSS feed is currently unreachable from this host. No alert was invented; verify directly on the official Sachet portal.',
          hi: 'इस समय आधिकारिक NDMA Sachet फ़ीड से संपर्क नहीं हो सका। कोई मनगढ़ंत चेतावनी नहीं दिखाई जा रही है; कृपया आधिकारिक पोर्टल पर जांचें।',
        },
      });
    }

    const winterKeywords = ['cold', 'frost', 'fog', 'wave', 'chill', 'शीत', 'कोहरा', 'पाला'];
    const filtered = feedResult.alerts.filter((a) => {
      const hay = `${a.title} ${a.summary}`.toLowerCase();
      const matchesArea =
        (!district || hay.includes(district)) && (!state || hay.includes(state));
      const matchesWinter = winterKeywords.some((kw) => hay.includes(kw));
      if (district && hay.includes(district)) return true;
      if (state && hay.includes(state) && matchesWinter) return true;
      return matchesArea && matchesWinter;
    });

    if (filtered.length === 0) {
      return res.json({
        status: 'no_active_alerts',
        sourceLabel: 'NDMA Sachet (Official CAP / RSS Feed)',
        officialPortalUrl: OFFICIAL_SACHET_PORTAL,
        fetchedAt: feedResult.fetchedAt,
        alerts: [],
        note: {
          en: `Verified NDMA Sachet feed checked: no active cold/frost warning matched ${
            district || state || 'your selected region'
          }.`,
          hi: `आधिकारिक NDMA Sachet फ़ीड जांचा गया: ${
            district || state || 'चयनित क्षेत्र'
          } के लिए कोई सक्रिय शीत/पाला सरकारी चेतावनी नहीं मिली।`,
        },
      });
    }

    return res.json({
      status: 'verified_alerts',
      sourceLabel: 'NDMA Sachet (Official CAP / RSS Feed)',
      officialPortalUrl: OFFICIAL_SACHET_PORTAL,
      fetchedAt: feedResult.fetchedAt,
      alerts: filtered.slice(0, 5),
      note: {
        en: 'Official NDMA Sachet advisories retrieved cleanly from the public feed.',
        hi: 'आधिकारिक NDMA Sachet चेतावनियां सार्वजनिक फ़ीड से प्राप्त हुई हैं।',
      },
    });
  });

  // Amazon Polly Hindi/English Briefing Endpoint (transparent browser fallback when AWS credentials are unset)
  app.post('/api/polly-briefing', async (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const language = req.body?.language === 'en' ? 'en' : 'hi';

    if (!text) {
      return res.status(400).json({ error: 'Briefing text is required.' });
    }

    const hasAwsCreds = Boolean(
      process.env.AWS_REGION && process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
    );

    if (!hasAwsCreds) {
      return res.json({
        mode: 'browser-fallback',
        configured: false,
        message:
          'Amazon Polly credentials are not configured on this server; falling back cleanly to browser speech synthesis.',
      });
    }

    try {
      const pollyMod = (await Function('return import("@aws-sdk/client-polly")')()) as {
        PollyClient: new (cfg: Record<string, unknown>) => {
          send: (cmd: unknown) => Promise<{ AudioStream?: AsyncIterable<Uint8Array> }>;
        };
        SynthesizeSpeechCommand: new (args: Record<string, unknown>) => unknown;
      };
      const client = new pollyMod.PollyClient({ region: process.env.AWS_REGION });
      const cmd = new pollyMod.SynthesizeSpeechCommand({
        OutputFormat: 'mp3',
        Text: text.slice(0, 2800),
        VoiceId: language === 'hi' ? 'Aditi' : 'Kajal',
        LanguageCode: language === 'hi' ? 'hi-IN' : 'en-IN',
      });
      const response = await client.send(cmd);
      if (!response.AudioStream) {
        throw new Error('Empty audio stream from Polly.');
      }
      const chunks: Buffer[] = [];
      for await (const chunk of response.AudioStream) {
        chunks.push(Buffer.from(chunk));
      }
      const audioBase64 = Buffer.concat(chunks).toString('base64');
      return res.json({
        mode: 'aws-polly',
        configured: true,
        contentType: 'audio/mpeg',
        audioBase64,
        message: 'Synthesized cleanly via Amazon Polly.',
      });
    } catch {
      return res.json({
        mode: 'browser-fallback',
        configured: false,
        message: 'Amazon Polly SDK unavailable; using browser speech fallback.',
      });
    }
  });

  // Telegram Bot Delivery Endpoint (honest confirmation only when TELEGRAM_BOT_TOKEN is configured)
  app.post('/api/telegram-alert', async (req, res) => {
    const chatId = typeof req.body?.chatId === 'string' ? req.body.chatId.trim() : '';
    const messageText =
      typeof req.body?.messageText === 'string' ? req.body.messageText.trim() : '';

    if (!chatId || !messageText) {
      return res.status(400).json({
        delivered: false,
        configured: Boolean(process.env.TELEGRAM_BOT_TOKEN),
        message: 'Both Telegram Chat ID and briefing text are required.',
      });
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    if (!botToken) {
      return res.json({
        delivered: false,
        configured: false,
        message:
          'TELEGRAM_BOT_TOKEN is not configured on the server. Alert was not sent.',
      });
    }

    try {
      const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: messageText.slice(0, 3900),
        }),
      });
      const tgJson = (await tgRes.json()) as { ok?: boolean; description?: string };
      if (!tgRes.ok || !tgJson.ok) {
        return res.status(502).json({
          delivered: false,
          configured: true,
          message: tgJson.description || 'Telegram API rejected delivery.',
        });
      }
      return res.json({
        delivered: true,
        configured: true,
        message: 'Tonight farm briefing delivered to Telegram.',
      });
    } catch (err) {
      return res.status(502).json({
        delivered: false,
        configured: true,
        message: err instanceof Error ? err.message : 'Telegram network error.',
      });
    }
  });

  // Village Cooperation Atomic File-Backed Endpoints (with Idempotency + Write Lock)
  app.get('/api/village/state', async (_req, res) => {
    try {
      const snapshot = await villageRepository.getState();
      return res.json(snapshot);
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Unable to load village store.',
      });
    }
  });

  app.post('/api/village/requests', async (req, res) => {
    const idemp =
      (req.headers['x-idempotency-key'] as string | undefined) ||
      (typeof req.body?.idempotencyKey === 'string' ? req.body.idempotencyKey : undefined);
    const result = await villageRepository.publishRequest({
      farmerName: String(req.body?.farmerName || 'Self-reported farmer'),
      village: String(req.body?.village || ''),
      lat: typeof req.body?.lat === 'number' ? req.body.lat : undefined,
      lon: typeof req.body?.lon === 'number' ? req.body.lon : undefined,
      resourceKey: req.body?.resourceKey,
      resourceLabel: req.body?.resourceLabel,
      quantity: Number(req.body?.quantity),
      unit: req.body?.unit,
      requiredByDate: req.body?.requiredByDate,
      notes: req.body?.notes,
      contactMethod: req.body?.contactMethod,
      urgency: req.body?.urgency,
      idempotencyKey: idemp,
    });
    if (!result.ok) {
      return res.status(result.statusCode).json({
        ok: false,
        code: result.code,
        error: result.error,
      });
    }
    return res.status(result.statusCode).json({
      ok: true,
      replayed: Boolean(result.replayed),
      ...result.data,
    });
  });

  app.post('/api/village/offers', async (req, res) => {
    const idemp =
      (req.headers['x-idempotency-key'] as string | undefined) ||
      (typeof req.body?.idempotencyKey === 'string' ? req.body.idempotencyKey : undefined);
    const result = await villageRepository.publishOffer({
      donorName: String(req.body?.donorName || 'Self-reported farmer'),
      village: String(req.body?.village || 'Local Village'),
      lat: typeof req.body?.lat === 'number' ? req.body.lat : undefined,
      lon: typeof req.body?.lon === 'number' ? req.body.lon : undefined,
      resourceKey: req.body?.resourceKey,
      resourceLabel: req.body?.resourceLabel,
      quantity: Number(req.body?.quantity),
      unit: req.body?.unit,
      sharingTerms: req.body?.sharingTerms,
      verifiedSafeNote: req.body?.verifiedSafeNote,
      contactMethod: req.body?.contactMethod,
      idempotencyKey: idemp,
    });
    if (!result.ok) {
      return res.status(result.statusCode).json({
        ok: false,
        code: result.code,
        error: result.error,
      });
    }
    return res.status(result.statusCode).json({
      ok: true,
      replayed: Boolean(result.replayed),
      ...result.data,
    });
  });

  app.post('/api/village/claims', async (req, res) => {
    const idemp =
      (req.headers['x-idempotency-key'] as string | undefined) ||
      (typeof req.body?.idempotencyKey === 'string' ? req.body.idempotencyKey : undefined);
    const result = await villageRepository.claimListingAtomic({
      listingId: String(req.body?.listingId || ''),
      quantity: Number(req.body?.quantity),
      recipientName: String(req.body?.recipientName || 'Self-reported farmer'),
      recipientVillage: String(req.body?.recipientVillage || 'Local Village'),
      recipientDistrict:
        typeof req.body?.recipientDistrict === 'string' ? req.body.recipientDistrict : undefined,
      distanceKm: typeof req.body?.distanceKm === 'number' ? req.body.distanceKm : null,
      requiredByDate: req.body?.requiredByDate,
      notes: req.body?.notes,
      contactMethod: req.body?.contactMethod,
      idempotencyKey: idemp,
    });
    if (!result.ok) {
      return res.status(result.statusCode).json({
        ok: false,
        code: result.code,
        error: result.error,
      });
    }
    return res.status(result.statusCode).json({
      ok: true,
      replayed: Boolean(result.replayed),
      ...result.data,
    });
  });

  app.patch('/api/village/matches/:id/status', async (req, res) => {
    const idemp =
      (req.headers['x-idempotency-key'] as string | undefined) ||
      (typeof req.body?.idempotencyKey === 'string' ? req.body.idempotencyKey : undefined);
    const result = await villageRepository.updateMatchStatusAtomic({
      matchId: req.params.id,
      nextStatus: req.body?.nextStatus,
      idempotencyKey: idemp,
    });
    if (!result.ok) {
      return res.status(result.statusCode).json({
        ok: false,
        code: result.code,
        error: result.error,
      });
    }
    return res.status(result.statusCode).json({
      ok: true,
      replayed: Boolean(result.replayed),
      ...result.data,
    });
  });

  app.patch('/api/village/listings/:id/status', async (req, res) => {
    const result = await villageRepository.updateListingStatus(
      req.params.id,
      req.body?.nextStatus
    );
    if (!result.ok) {
      return res.status(result.statusCode).json({ ok: false, error: result.error });
    }
    return res.json({ ok: true, ...result.data });
  });

  app.patch('/api/village/shortages/:id/status', async (req, res) => {
    const result = await villageRepository.updateShortageStatus(
      req.params.id,
      req.body?.nextStatus
    );
    if (!result.ok) {
      return res.status(result.statusCode).json({ ok: false, error: result.error });
    }
    return res.json({ ok: true, ...result.data });
  });

  // Vite dev middleware or production static assets
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });

    // When HMR/WebSockets are disabled in the preview runtime, serve a clean
    // no-op /@vite/client shim so CSS style injection and module loading work
    // without triggering failing WebSocket connections.
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
const linkSheetsMap = new Map();
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    decline() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url) {
  return url;
}
export class ErrorOverlay extends HTMLElement {}
`);
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KhetKavach server listening on port ${PORT}`);
  });
}

createApp();
