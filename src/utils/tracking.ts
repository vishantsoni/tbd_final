'use client';

// Unified client-side attribution tracker + safe Meta Pixel & GA4 loader.
// Never logs admin visits and strictly validates Pixel / GA4 IDs before loading scripts.

export interface AttributionPayload {
  sessionId: string;
  utmSource: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  fbclid?: string;
  gclid?: string;
  igshid?: string;
  referrer?: string;
  landingPage: string;
  capturedAt: number;
}

export interface TrackingConfig {
  metaPixelId?: string;
  ga4MeasurementId?: string;
  trackingEnabled?: boolean;
}

interface TrackingWindow extends Window {
  fbq?: ((...args: unknown[]) => void) & {
    callMethod?: (...args: unknown[]) => void;
    queue?: unknown[];
    loaded?: boolean;
    version?: string;
    push?: (...args: unknown[]) => void;
  };
  _fbq?: unknown;
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  __tbdPixelId?: string;
  __tbdGa4Id?: string;
}

const SESSION_KEY = 'tbd_visitor_session_v1';
const ATTR_KEY = 'tbd_attribution_v1';
const ATTR_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const SENT_KEY = 'tbd_visit_logged_sig_v1';
const PURCHASED_KEY = 'tbd_tracked_purchases_v1';

const PIXEL_ID_RE = /^\d{8,20}$/;
const GA4_ID_RE = /^G-[A-Z0-9]{4,20}$/;

function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 24);
  }
  return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

export function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return '';
  try {
    const existing = window.localStorage.getItem(SESSION_KEY);
    if (existing && /^[a-zA-Z0-9_-]{6,64}$/.test(existing)) {
      return existing;
    }
    const created = generateSessionId();
    window.localStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return generateSessionId();
  }
}

function normalizeSource(params: {
  utmSource?: string | null;
  fbclid?: string | null;
  gclid?: string | null;
  igshid?: string | null;
  referrer?: string | null;
}): string {
  const raw = String(params.utmSource || '').trim().toLowerCase();
  if (raw) {
    if (['ig', 'insta', 'instagram', 'meta_ig', 'instagram_ads'].includes(raw)) return 'instagram';
    if (['fb', 'facebook', 'meta_fb', 'facebook_ads'].includes(raw)) return 'facebook';
    if (['meta', 'meta_ads'].includes(raw)) {
      return params.referrer && /instagram/i.test(params.referrer) ? 'instagram' : 'facebook';
    }
    if (['google', 'google_ads', 'adwords'].includes(raw)) return 'google';
    if (['wa', 'whatsapp'].includes(raw)) return 'whatsapp';
    if (['yt', 'youtube'].includes(raw)) return 'youtube';
    return raw.slice(0, 80);
  }
  const refLower = String(params.referrer || '').toLowerCase();
  if (params.igshid || refLower.includes('instagram.com')) return 'instagram';
  if (params.fbclid) return refLower.includes('instagram') ? 'instagram' : 'facebook';
  if (refLower.includes('facebook.com') || refLower.includes('fb.me') || refLower.includes('fb.com')) {
    return 'facebook';
  }
  if (params.gclid || refLower.includes('google.')) return 'google';
  if (refLower.includes('whatsapp') || refLower.includes('wa.me')) return 'whatsapp';
  if (refLower.includes('youtube.') || refLower.includes('youtu.be')) return 'youtube';
  if (refLower.includes('twitter.') || refLower.includes('t.co') || refLower.includes('x.com')) return 'x';
  if (params.referrer) {
    try {
      const host = new URL(params.referrer).hostname.replace(/^www\./i, '').toLowerCase();
      if (typeof window !== 'undefined' && host === window.location.hostname.replace(/^www\./i, '').toLowerCase()) {
        return 'direct';
      }
      if (host) return host.slice(0, 80);
    } catch {
      // ignore invalid referrer
    }
  }
  return 'direct';
}

export function getStoredAttribution(): AttributionPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ATTR_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AttributionPayload;
    if (!parsed || typeof parsed !== 'object') return null;
    if (Date.now() - Number(parsed.capturedAt || 0) > ATTR_TTL_MS) {
      window.localStorage.removeItem(ATTR_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function captureAndPersistAttribution(): AttributionPayload | null {
  if (typeof window === 'undefined') return null;
  if (window.location.pathname.startsWith('/admin')) return null;

  const sessionId = getOrCreateSessionId();
  const params = new URLSearchParams(window.location.search);
  const utmSourceParam = params.get('utm_source');
  const utmMedium = params.get('utm_medium') || undefined;
  const utmCampaign = params.get('utm_campaign') || undefined;
  const utmContent = params.get('utm_content') || undefined;
  const utmTerm = params.get('utm_term') || undefined;
  const fbclid = params.get('fbclid') || undefined;
  const gclid = params.get('gclid') || undefined;
  const igshid = params.get('igshid') || undefined;

  const rawRef = document.referrer || '';
  let externalReferrer: string | undefined;
  if (rawRef) {
    try {
      const refHost = new URL(rawRef).hostname.replace(/^www\./i, '').toLowerCase();
      const myHost = window.location.hostname.replace(/^www\./i, '').toLowerCase();
      if (refHost && refHost !== myHost) {
        externalReferrer = rawRef.slice(0, 500);
      }
    } catch {
      // ignore
    }
  }

  const hasNewSignal = Boolean(
    utmSourceParam || utmCampaign || utmMedium || fbclid || gclid || igshid || externalReferrer
  );
  const existing = getStoredAttribution();

  if (existing && !hasNewSignal) {
    return existing;
  }

  const payload: AttributionPayload = {
    sessionId,
    utmSource: normalizeSource({
      utmSource: utmSourceParam,
      fbclid,
      gclid,
      igshid,
      referrer: externalReferrer,
    }),
    utmMedium: utmMedium || (fbclid || gclid ? 'paid_social_or_cpc' : undefined),
    utmCampaign,
    utmContent,
    utmTerm,
    fbclid,
    gclid,
    igshid,
    referrer: externalReferrer,
    landingPage: `${window.location.pathname}${window.location.search}`.slice(0, 500),
    capturedAt: Date.now(),
  };

  try {
    window.localStorage.setItem(ATTR_KEY, JSON.stringify(payload));
  } catch {
    // storage disabled
  }
  return payload;
}

export async function logVisitOncePerSession(config?: TrackingConfig): Promise<void> {
  if (typeof window === 'undefined') return;
  if (config?.trackingEnabled === false) return;
  if (window.location.pathname.startsWith('/admin')) return;

  const attr = captureAndPersistAttribution();
  if (!attr) return;

  const sig = `${attr.sessionId}:${attr.utmSource}:${attr.utmCampaign || ''}:${attr.fbclid || ''}:${attr.gclid || ''}`;
  try {
    if (window.sessionStorage.getItem(SENT_KEY) === sig) {
      return;
    }
    window.sessionStorage.setItem(SENT_KEY, sig);
  } catch {
    // continue gracefully
  }

  try {
    await fetch('/api/track/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(attr),
      keepalive: true,
    });
  } catch {
    // never disrupt browsing
  }
}

export function initExternalTrackers(config: TrackingConfig): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (config.trackingEnabled === false) return;
  if (window.location.pathname.startsWith('/admin')) return;

  const w = window as TrackingWindow;

  // 1. Safe Meta Pixel Loader (strict digits-only ID check)
  const pixelId = String(config.metaPixelId || '').trim();
  if (PIXEL_ID_RE.test(pixelId) && w.__tbdPixelId !== pixelId) {
    w.__tbdPixelId = pixelId;
    if (!w.fbq) {
      const n: NonNullable<TrackingWindow['fbq']> = function (...args: unknown[]) {
        if (n.callMethod) {
          n.callMethod(...args);
        } else {
          n.queue = n.queue || [];
          n.queue.push(args);
        }
      };
      n.push = n;
      n.loaded = true;
      n.version = '2.0';
      n.queue = [];
      w.fbq = n;
      if (!w._fbq) w._fbq = n;

      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      script.dataset.tbdMetaPixel = 'true';
      document.head.appendChild(script);
    }
    w.fbq('init', pixelId);
    w.fbq('track', 'PageView');
  }

  // 2. Safe Google Analytics 4 Loader (strict G-XXXX format check)
  const ga4Id = String(config.ga4MeasurementId || '').trim().toUpperCase();
  if (GA4_ID_RE.test(ga4Id) && w.__tbdGa4Id !== ga4Id) {
    w.__tbdGa4Id = ga4Id;
    w.dataLayer = w.dataLayer || [];
    if (!w.gtag) {
      w.gtag = function (...args: unknown[]) {
        w.dataLayer = w.dataLayer || [];
        w.dataLayer.push(args);
      };
    }
    if (!document.querySelector('script[data-tbd-ga4="true"]')) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
      script.dataset.tbdGa4 = 'true';
      document.head.appendChild(script);
    }
    w.gtag('js', new Date());
    w.gtag('config', ga4Id, { send_page_view: true });
  }
}

export function trackPageView(path: string): void {
  if (typeof window === 'undefined' || path.startsWith('/admin')) return;
  const w = window as TrackingWindow;
  if (w.fbq && w.__tbdPixelId) {
    w.fbq('track', 'PageView');
  }
  if (w.gtag && w.__tbdGa4Id) {
    w.gtag('event', 'page_view', {
      page_path: path,
      page_location: window.location.href,
    });
  }
}

export function trackAddToCart(item: {
  id: string;
  name: string;
  price: number;
  quantity: number;
}): void {
  if (typeof window === 'undefined') return;
  const w = window as TrackingWindow;
  const value = Number((item.price * item.quantity).toFixed(2));
  if (w.fbq && w.__tbdPixelId) {
    w.fbq('track', 'AddToCart', {
      content_ids: [item.id],
      content_name: item.name,
      content_type: 'product',
      value,
      currency: 'INR',
    });
  }
  if (w.gtag && w.__tbdGa4Id) {
    w.gtag('event', 'add_to_cart', {
      currency: 'INR',
      value,
      items: [
        {
          item_id: item.id,
          item_name: item.name,
          price: item.price,
          quantity: item.quantity,
        },
      ],
    });
  }
}

export function trackInitiateCheckout(payload: { value: number; numItems: number }): void {
  if (typeof window === 'undefined') return;
  const w = window as TrackingWindow;
  if (w.fbq && w.__tbdPixelId) {
    w.fbq('track', 'InitiateCheckout', {
      value: Number(payload.value.toFixed(2)),
      currency: 'INR',
      num_items: payload.numItems,
    });
  }
  if (w.gtag && w.__tbdGa4Id) {
    w.gtag('event', 'begin_checkout', {
      currency: 'INR',
      value: Number(payload.value.toFixed(2)),
    });
  }
}

export function trackPurchase(payload: {
  orderId: string;
  value: number;
  items: Array<{ id?: string | null; name: string; price: number; qty: number }>;
}): void {
  if (typeof window === 'undefined' || !payload.orderId) return;
  try {
    const raw = window.localStorage.getItem(PURCHASED_KEY);
    const seen = raw ? (JSON.parse(raw) as string[]) : [];
    if (seen.includes(payload.orderId)) return;
    window.localStorage.setItem(PURCHASED_KEY, JSON.stringify([...seen.slice(-49), payload.orderId]));
  } catch {
    // ignore storage errors
  }

  const w = window as TrackingWindow;
  const value = Number(payload.value.toFixed(2));
  if (w.fbq && w.__tbdPixelId) {
    w.fbq('track', 'Purchase', {
      value,
      currency: 'INR',
      content_ids: payload.items.map((i) => i.id || i.name),
      content_type: 'product',
      num_items: payload.items.reduce((sum, i) => sum + Number(i.qty || 1), 0),
    });
  }
  if (w.gtag && w.__tbdGa4Id) {
    w.gtag('event', 'purchase', {
      transaction_id: payload.orderId,
      currency: 'INR',
      value,
      items: payload.items.map((i) => ({
        item_id: i.id || i.name,
        item_name: i.name,
        price: i.price,
        quantity: i.qty,
      })),
    });
  }
}
