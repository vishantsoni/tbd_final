import express from 'express';
import { query } from '../db.js';
import { requireAdminAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/analytics/sales', requireAdminAuth, async (_req, res) => {
  try {
    const [summary] = await query(
      `SELECT
         COUNT(*) AS total_orders,
         COALESCE(SUM(CASE WHEN fulfillment_status != 'Cancelled' THEN total_amount ELSE 0 END), 0) AS net_revenue,
         COALESCE(AVG(CASE WHEN fulfillment_status != 'Cancelled' THEN total_amount ELSE NULL END), 0) AS avg_order_value,
         SUM(CASE WHEN fulfillment_status = 'Delivered' THEN 1 ELSE 0 END) AS delivered_orders,
         SUM(CASE WHEN fulfillment_status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_orders
       FROM orders
       WHERE deleted_at IS NULL`
    );
    const byStatus = await query(
      `SELECT fulfillment_status AS status, COUNT(*) AS count, COALESCE(SUM(total_amount), 0) AS revenue
       FROM orders
       WHERE deleted_at IS NULL
       GROUP BY fulfillment_status`
    );
    const byPayment = await query(
      `SELECT payment_method AS method, COUNT(*) AS count, COALESCE(SUM(total_amount), 0) AS revenue
       FROM orders
       WHERE deleted_at IS NULL
       GROUP BY payment_method`
    );
    res.json({ summary, byStatus, byPayment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/analytics/products', requireAdminAuth, async (_req, res) => {
  try {
    const rows = await query(
      `SELECT p.id, p.sku, p.name, c.name AS category_name, p.sale_price, p.cost_price, p.stock, p.rating,
              COALESCE(SUM(oi.quantity), 0) AS units_sold,
              COALESCE(SUM(oi.line_total), 0) AS gross_revenue
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       LEFT JOIN order_items oi ON oi.product_id = p.id
       GROUP BY p.id
       ORDER BY gross_revenue DESC, p.rating DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/analytics/customers', requireAdminAuth, async (_req, res) => {
  try {
    const [summary] = await query(
      `SELECT COUNT(*) AS total_customers,
              SUM(CASE WHEN is_subscriber = 1 THEN 1 ELSE 0 END) AS active_subscribers,
              COALESCE(SUM(lifetime_spend), 0) AS total_ltv,
              COALESCE(AVG(lifetime_spend), 0) AS avg_ltv
       FROM customers`
    );
    const byCity = await query(
      `SELECT city, COUNT(*) AS customers, COALESCE(SUM(lifetime_spend), 0) AS spend
       FROM customers GROUP BY city ORDER BY spend DESC`
    );
    const topCustomers = await query(
      `SELECT c.id, c.full_name, c.email, c.city, c.total_orders, c.lifetime_spend, g.group_name
       FROM customers c LEFT JOIN customer_groups g ON g.id = c.group_id
       ORDER BY c.lifetime_spend DESC LIMIT 10`
    );
    res.json({ summary, byCity, topCustomers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/analytics/inventory', requireAdminAuth, async (_req, res) => {
  try {
    const [summary] = await query(
      `SELECT COUNT(*) AS total_skus,
              COALESCE(SUM(stock), 0) AS total_units,
              SUM(CASE WHEN stock <= low_stock_threshold THEN 1 ELSE 0 END) AS low_stock_skus,
              COALESCE(SUM(stock * cost_price), 0) AS cost_valuation,
              COALESCE(SUM(stock * sale_price), 0) AS retail_valuation
       FROM products`
    );
    const byCategory = await query(
      `SELECT c.name AS category_name, COUNT(p.id) AS skus,
              COALESCE(SUM(p.stock), 0) AS total_units,
              COALESCE(SUM(p.stock * p.sale_price), 0) AS retail_value
       FROM categories c LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id ORDER BY retail_value DESC`
    );
    const lowStockItems = await query(
      `SELECT id, sku, name, stock, low_stock_threshold, sale_price
       FROM products WHERE stock <= low_stock_threshold ORDER BY stock ASC`
    );
    res.json({ summary, byCategory, lowStockItems });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------- TRAFFIC & AD ATTRIBUTION TRACKING ----------------
export function sanitizeTrackingText(value, maxLen = 160) {
  if (value == null) return null;
  const cleaned = String(value).replace(/[\r\n\t]/g, ' ').trim();
  if (!cleaned) return null;
  return cleaned.slice(0, maxLen);
}

export function normalizeAttributionSource({ utmSource, fbclid, gclid, igshid, referrer }) {
  const raw = String(utmSource || '').trim().toLowerCase();
  if (raw) {
    if (['ig', 'insta', 'instagram', 'meta_ig', 'instagram_ads'].includes(raw)) return 'instagram';
    if (['fb', 'facebook', 'meta_fb', 'facebook_ads'].includes(raw)) return 'facebook';
    if (['meta', 'meta_ads'].includes(raw)) {
      if (referrer && /instagram/i.test(referrer)) return 'instagram';
      return 'facebook';
    }
    if (['google', 'google_ads', 'adwords'].includes(raw)) return 'google';
    if (['wa', 'whatsapp'].includes(raw)) return 'whatsapp';
    if (['yt', 'youtube'].includes(raw)) return 'youtube';
    return raw.slice(0, 80);
  }
  const refLower = String(referrer || '').toLowerCase();
  if (igshid || refLower.includes('instagram.com')) return 'instagram';
  if (fbclid) return refLower.includes('instagram') ? 'instagram' : 'facebook';
  if (refLower.includes('facebook.com') || refLower.includes('fb.me') || refLower.includes('fb.com')) {
    return 'facebook';
  }
  if (gclid || refLower.includes('google.')) return 'google';
  if (refLower.includes('whatsapp') || refLower.includes('wa.me')) return 'whatsapp';
  if (refLower.includes('youtube.') || refLower.includes('youtu.be')) return 'youtube';
  if (refLower.includes('twitter.') || refLower.includes('t.co') || refLower.includes('x.com')) return 'x';
  if (referrer) {
    try {
      const host = new URL(referrer).hostname.replace(/^www\./i, '').toLowerCase();
      if (host) return host.slice(0, 80);
    } catch {
      // ignore malformed referrer
    }
  }
  return 'direct';
}

function detectDeviceType(ua = '') {
  const s = String(ua).toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(s)) return 'tablet';
  if (/mobi|android|iphone|ipod/.test(s)) return 'mobile';
  return 'desktop';
}

router.post('/track/visit', async (req, res) => {
  try {
    const body = req.body || {};
    const sessionId = sanitizeTrackingText(body.sessionId, 64);
    if (!sessionId || !/^[a-zA-Z0-9_-]{6,64}$/.test(sessionId)) {
      return res.status(400).json({ error: 'Invalid sessionId' });
    }

    const landingPage = sanitizeTrackingText(body.landingPage, 500) || '/';
    if (landingPage.startsWith('/admin')) {
      return res.json({ ok: true, skipped: true });
    }

    const referrer = sanitizeTrackingText(body.referrer, 500);
    const fbclid = sanitizeTrackingText(body.fbclid, 255);
    const gclid = sanitizeTrackingText(body.gclid, 255);
    const igshid = sanitizeTrackingText(body.igshid, 120);
    const utmSource = normalizeAttributionSource({
      utmSource: body.utmSource,
      fbclid,
      gclid,
      igshid,
      referrer,
    });
    const utmMedium = sanitizeTrackingText(
      body.utmMedium || (fbclid || gclid ? 'paid_social_or_cpc' : null),
      80
    );
    const utmCampaign = sanitizeTrackingText(body.utmCampaign, 160);
    const utmContent = sanitizeTrackingText(body.utmContent, 160);
    const utmTerm = sanitizeTrackingText(body.utmTerm, 160);
    const ua = sanitizeTrackingText(req.headers['user-agent'] || '', 300);
    const deviceType = detectDeviceType(ua || '');

    await query(
      `INSERT INTO site_visits (
        session_id, utm_source, utm_medium, utm_campaign, utm_content, utm_term,
        fbclid, gclid, referrer, landing_page, device_type, user_agent
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sessionId,
        utmSource,
        utmMedium,
        utmCampaign,
        utmContent,
        utmTerm,
        fbclid,
        gclid,
        referrer,
        landingPage,
        deviceType,
        ua,
      ]
    );

    res.status(201).json({ ok: true, source: utmSource });
  } catch (err) {
    // Non-fatal: never break storefront navigation if tracking fails
    res.status(500).json({ error: err.message });
  }
});

router.get('/analytics/attribution', requireAdminAuth, async (req, res) => {
  try {
    const rawDays = String(req.query.days || '30').trim().toLowerCase();
    const isAll = rawDays === 'all';
    const days = isAll ? null : Math.max(1, Math.min(365, Number(rawDays) || 30));

    const visitWhere = isAll ? '1=1' : 'created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)';
    const visitParams = isAll ? [] : [days];
    const orderWhere = isAll
      ? 'deleted_at IS NULL'
      : 'deleted_at IS NULL AND created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)';
    const orderParams = isAll ? [] : [days];

    const [visitSummary] = await query(
      `SELECT
         COUNT(*) AS total_visits,
         COUNT(DISTINCT session_id) AS unique_sessions,
         SUM(CASE WHEN utm_source IN ('instagram', 'facebook', 'google', 'youtube') OR fbclid IS NOT NULL OR gclid IS NOT NULL THEN 1 ELSE 0 END) AS paid_or_social_visits
       FROM site_visits
       WHERE ${visitWhere}`,
      visitParams
    );

    const [orderSummary] = await query(
      `SELECT
         COUNT(*) AS total_orders,
         SUM(CASE WHEN utm_source IS NOT NULL AND utm_source != '' THEN 1 ELSE 0 END) AS tracked_orders,
         COALESCE(SUM(CASE WHEN fulfillment_status != 'Cancelled' THEN total_amount ELSE 0 END), 0) AS total_revenue
       FROM orders
       WHERE ${orderWhere}`,
      orderParams
    );

    const visitBySourceRows = await query(
      `SELECT
         COALESCE(NULLIF(LOWER(utm_source), ''), 'direct') AS source,
         COUNT(*) AS visits,
         COUNT(DISTINCT session_id) AS unique_visitors
       FROM site_visits
       WHERE ${visitWhere}
       GROUP BY source
       ORDER BY visits DESC`,
      visitParams
    );

    const orderBySourceRows = await query(
      `SELECT
         COALESCE(NULLIF(LOWER(utm_source), ''), 'direct') AS source,
         COUNT(*) AS orders,
         COALESCE(SUM(CASE WHEN fulfillment_status != 'Cancelled' THEN total_amount ELSE 0 END), 0) AS revenue
       FROM orders
       WHERE ${orderWhere}
       GROUP BY source`,
      orderParams
    );

    const sourceMap = new Map();
    for (const r of visitBySourceRows) {
      sourceMap.set(r.source, {
        source: r.source,
        visits: Number(r.visits || 0),
        uniqueVisitors: Number(r.unique_visitors || 0),
        orders: 0,
        revenue: 0,
      });
    }
    for (const r of orderBySourceRows) {
      const existing = sourceMap.get(r.source) || {
        source: r.source,
        visits: 0,
        uniqueVisitors: 0,
        orders: 0,
        revenue: 0,
      };
      existing.orders = Number(r.orders || 0);
      existing.revenue = Number(r.revenue || 0);
      sourceMap.set(r.source, existing);
    }

    const bySource = Array.from(sourceMap.values())
      .map((s) => ({
        ...s,
        conversionRate:
          s.uniqueVisitors > 0 ? Number(((s.orders / s.uniqueVisitors) * 100).toFixed(2)) : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue || b.orders - a.orders || b.visits - a.visits);

    const campaignVisits = await query(
      `SELECT
         COALESCE(NULLIF(LOWER(utm_source), ''), 'direct') AS source,
         COALESCE(NULLIF(utm_campaign, ''), '(none)') AS campaign,
         COALESCE(NULLIF(utm_medium, ''), '-') AS medium,
         COUNT(*) AS visits,
         COUNT(DISTINCT session_id) AS unique_visitors
       FROM site_visits
       WHERE ${visitWhere} AND (utm_campaign IS NOT NULL AND utm_campaign != '' OR fbclid IS NOT NULL OR gclid IS NOT NULL)
       GROUP BY source, campaign, medium`,
      visitParams
    );

    const campaignOrders = await query(
      `SELECT
         COALESCE(NULLIF(LOWER(utm_source), ''), 'direct') AS source,
         COALESCE(NULLIF(utm_campaign, ''), '(none)') AS campaign,
         COALESCE(NULLIF(utm_medium, ''), '-') AS medium,
         COUNT(*) AS orders,
         COALESCE(SUM(CASE WHEN fulfillment_status != 'Cancelled' THEN total_amount ELSE 0 END), 0) AS revenue
       FROM orders
       WHERE ${orderWhere} AND (utm_campaign IS NOT NULL AND utm_campaign != '' OR fbclid IS NOT NULL OR gclid IS NOT NULL)
       GROUP BY source, campaign, medium`,
      orderParams
    );

    const campMap = new Map();
    for (const r of campaignVisits) {
      const key = `${r.source}|${r.campaign}|${r.medium}`;
      campMap.set(key, {
        source: r.source,
        campaign: r.campaign,
        medium: r.medium,
        visits: Number(r.visits || 0),
        uniqueVisitors: Number(r.unique_visitors || 0),
        orders: 0,
        revenue: 0,
      });
    }
    for (const r of campaignOrders) {
      const key = `${r.source}|${r.campaign}|${r.medium}`;
      const existing = campMap.get(key) || {
        source: r.source,
        campaign: r.campaign,
        medium: r.medium,
        visits: 0,
        uniqueVisitors: 0,
        orders: 0,
        revenue: 0,
      };
      existing.orders = Number(r.orders || 0);
      existing.revenue = Number(r.revenue || 0);
      campMap.set(key, existing);
    }

    const byCampaign = Array.from(campMap.values()).sort(
      (a, b) => b.revenue - a.revenue || b.orders - a.orders || b.visits - a.visits
    );

    const recentVisits = await query(
      `SELECT id, session_id, utm_source, utm_medium, utm_campaign, landing_page, referrer, device_type, created_at
       FROM site_visits
       ORDER BY id DESC
       LIMIT 25`
    );

    const totalVisits = Number(visitSummary?.total_visits || 0);
    const uniqueSessions = Number(visitSummary?.unique_sessions || 0);
    const totalOrders = Number(orderSummary?.total_orders || 0);

    res.json({
      days: isAll ? 'all' : days,
      summary: {
        totalVisits,
        uniqueSessions,
        paidOrSocialVisits: Number(visitSummary?.paid_or_social_visits || 0),
        totalOrders,
        trackedOrders: Number(orderSummary?.tracked_orders || 0),
        totalRevenue: Number(orderSummary?.total_revenue || 0),
        conversionRate:
          uniqueSessions > 0 ? Number(((totalOrders / uniqueSessions) * 100).toFixed(2)) : 0,
      },
      bySource,
      byCampaign,
      recentVisits,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
