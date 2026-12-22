import express from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db.js';
import { requireAdminAuth } from '../middleware/auth.js';
import { getActor, logActivity } from '../utils/logger.js';

const router = express.Router();

// ---------------- ADMIN USERS ----------------
router.get('/admin-users', requireAdminAuth, async (_req, res) => {
  try {
    const rows = await query(
      `SELECT u.id, u.role_id, u.full_name, u.email, u.is_active, u.last_login_at, u.created_at,
              r.role_key, r.role_name
       FROM admin_users u
       JOIN admin_roles r ON r.id = u.role_id
       ORDER BY u.id ASC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/admin-users', requireAdminAuth, async (req, res) => {
  try {
    const { role_id = 2, full_name, email, password = '' } = req.body;
    if (!full_name || !email || String(password).length < 8) {
      return res.status(400).json({
        error: 'Full name, email, and a password of at least 8 characters are required',
      });
    }
    const hash = await bcrypt.hash(String(password), 10);
    const result = await query(
      'INSERT INTO admin_users (role_id, full_name, email, password_hash, is_active) VALUES (?, ?, ?, ?, 1)',
      [Number(role_id), String(full_name).trim(), String(email).trim().toLowerCase(), hash]
    );
    await logActivity({
      ...getActor(req),
      actionType: 'CREATE',
      entityType: 'admin_user',
      entityId: result.insertId,
      details: `Added admin user ${full_name} (${email})`,
    });
    const rows = await query(
      `SELECT u.id, u.role_id, u.full_name, u.email, u.is_active, u.created_at, r.role_name
       FROM admin_users u JOIN admin_roles r ON r.id = u.role_id WHERE u.id = ?`,
      [result.insertId]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/admin-users/:id', requireAdminAuth, async (req, res) => {
  try {
    const { is_active, role_id } = req.body;
    if (role_id != null) {
      await query('UPDATE admin_users SET role_id = ? WHERE id = ?', [Number(role_id), req.params.id]);
    }
    if (is_active != null) {
      await query('UPDATE admin_users SET is_active = ? WHERE id = ?', [
        is_active ? 1 : 0,
        req.params.id,
      ]);
    }
    const rows = await query(
      `SELECT u.id, u.role_id, u.full_name, u.email, u.is_active, r.role_name
       FROM admin_users u JOIN admin_roles r ON r.id = u.role_id WHERE u.id = ?`,
      [req.params.id]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/admin-users/:id', requireAdminAuth, async (req, res) => {
  try {
    if (Number(req.params.id) === 1) {
      return res.status(400).json({ error: 'Primary Executive Super Admin cannot be deleted' });
    }
    await query('DELETE FROM admin_users WHERE id = ?', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------- ROLES & PERMISSIONS ----------------
router.get('/roles', requireAdminAuth, async (_req, res) => {
  try {
    const rows = await query(
      `SELECT r.*, COUNT(u.id) AS user_count
       FROM admin_roles r
       LEFT JOIN admin_users u ON u.role_id = r.id
       GROUP BY r.id
       ORDER BY r.id ASC`
    );
    res.json(
      rows.map((r) => ({
        ...r,
        permissions:
          typeof r.permissions_json === 'string'
            ? JSON.parse(r.permissions_json)
            : r.permissions_json || [],
      }))
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/roles', requireAdminAuth, async (req, res) => {
  try {
    const { role_key, role_name, permissions = [] } = req.body;
    const permList = Array.isArray(permissions)
      ? permissions
      : String(permissions)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
    const result = await query(
      'INSERT INTO admin_roles (role_key, role_name, permissions_json) VALUES (?, ?, ?)',
      [role_key, role_name, JSON.stringify(permList)]
    );
    const rows = await query('SELECT * FROM admin_roles WHERE id = ?', [result.insertId]);
    res.status(201).json({ ...rows[0], permissions: permList });
  } catch (err) {
    res.status(err.code === 'ER_DUP_ENTRY' ? 409 : 500).json({ error: err.message });
  }
});

router.put('/roles/:id', requireAdminAuth, async (req, res) => {
  try {
    const existing = await query('SELECT * FROM admin_roles WHERE id = ? LIMIT 1', [req.params.id]);
    if (!existing.length) return res.status(404).json({ error: 'Role not found' });
    const cur = existing[0];
    const { role_key = cur.role_key, role_name = cur.role_name, permissions } = req.body;
    const permList =
      permissions === undefined
        ? typeof cur.permissions_json === 'string'
          ? JSON.parse(cur.permissions_json)
          : cur.permissions_json || []
        : Array.isArray(permissions)
        ? permissions
        : String(permissions)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);

    await query('UPDATE admin_roles SET role_key = ?, role_name = ?, permissions_json = ? WHERE id = ?', [
      role_key,
      role_name,
      JSON.stringify(permList),
      req.params.id,
    ]);
    await logActivity({
      ...getActor(req),
      actionType: 'UPDATE',
      entityType: 'role',
      entityId: req.params.id,
      details: `Updated role "${role_name}"`,
    });
    const rows = await query('SELECT * FROM admin_roles WHERE id = ?', [req.params.id]);
    res.json({ ...rows[0], permissions: permList });
  } catch (err) {
    res.status(err.code === 'ER_DUP_ENTRY' ? 409 : 500).json({ error: err.message });
  }
});

router.delete('/roles/:id', requireAdminAuth, async (req, res) => {
  try {
    if (Number(req.params.id) === 1) {
      return res.status(400).json({ error: 'Primary Executive Super Admin role cannot be deleted' });
    }
    const assigned = await query('SELECT COUNT(*) AS cnt FROM admin_users WHERE role_id = ?', [req.params.id]);
    if (Number(assigned[0]?.cnt || 0) > 0) {
      return res.status(400).json({ error: 'Reassign admin users before deleting this role' });
    }
    await query('DELETE FROM admin_roles WHERE id = ?', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------- ACTIVITY LOGS ----------------
router.get('/activity-logs', requireAdminAuth, async (_req, res) => {
  try {
    const rows = await query('SELECT * FROM activity_logs ORDER BY created_at DESC, id DESC LIMIT 100');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------- STORE SETTINGS ----------------
async function ensureHomepageStoreSettings() {
  await query(
    `INSERT IGNORE INTO store_settings (setting_key, setting_group, label, setting_value)
     VALUES
       ('hero_strip_mrp', 'Homepage', 'Hero Strip MRP (₹)', '270'),
       ('homepage_featured_product_id', 'Homepage', 'Homepage Featured Product', 'coreaa-daily-vitality'),
       ('shipping_charge', 'Checkout', 'Shipping Charge (₹)', '99'),
       ('free_shipping_threshold', 'Checkout', 'Free Shipping Above (₹)', '1000'),
       ('gst_included_in_price', 'Tax & GST', 'GST Included in Price', 'true'),
       ('gst_rate_percent', 'Tax & GST', 'GST Rate (%)', '18'),
       ('meta_pixel_id', 'Tracking & Ads', 'Meta Pixel ID (Facebook / Instagram)', ''),
       ('ga4_measurement_id', 'Tracking & Ads', 'Google Analytics 4 Measurement ID', ''),
       ('tracking_enabled', 'Tracking & Ads', 'Enable Ad & Visitor Tracking', 'true')`
  );
}

router.get('/settings/public', async (_req, res) => {
  try {
    await ensureHomepageStoreSettings();
    const rows = await query(
      `SELECT setting_key, setting_value
       FROM store_settings
       WHERE setting_key IN (
         'hero_strip_mrp',
         'homepage_featured_product_id',
         'shipping_charge',
         'free_shipping_threshold',
         'gst_included_in_price',
         'gst_rate_percent',
         'meta_pixel_id',
         'ga4_measurement_id',
         'tracking_enabled'
       )`
    );
    const map = {};
    for (const r of rows) {
      map[r.setting_key] = r.setting_value;
    }
    const parsedMrp = Number(map.hero_strip_mrp);
    const parsedShipping = Number(map.shipping_charge);
    const parsedThreshold = Number(map.free_shipping_threshold);
    const parsedGstRate = Number(map.gst_rate_percent);
    const gstIncludedRaw = String(map.gst_included_in_price ?? 'true').trim().toLowerCase();
    const trackingEnabledRaw = String(map.tracking_enabled ?? 'true').trim().toLowerCase();
    const rawPixel = String(map.meta_pixel_id || '').trim();
    const rawGa4 = String(map.ga4_measurement_id || '').trim().toUpperCase();

    res.json({
      heroStripMrp: Number.isFinite(parsedMrp) && parsedMrp > 0 ? parsedMrp : 270,
      homepageFeaturedProductId: String(map.homepage_featured_product_id || 'coreaa-daily-vitality'),
      shippingCharge: Number.isFinite(parsedShipping) && parsedShipping >= 0 ? parsedShipping : 99,
      freeShippingThreshold:
        Number.isFinite(parsedThreshold) && parsedThreshold >= 0 ? parsedThreshold : 1000,
      gstIncludedInPrice: gstIncludedRaw !== 'false' && gstIncludedRaw !== '0',
      gstRatePercent:
        Number.isFinite(parsedGstRate) && parsedGstRate >= 0 && parsedGstRate <= 100
          ? parsedGstRate
          : 18,
      metaPixelId: /^\d{8,20}$/.test(rawPixel) ? rawPixel : '',
      ga4MeasurementId: /^G-[A-Z0-9]{4,20}$/.test(rawGa4) ? rawGa4 : '',
      trackingEnabled: trackingEnabledRaw !== 'false' && trackingEnabledRaw !== '0',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/settings', requireAdminAuth, async (_req, res) => {
  try {
    await ensureHomepageStoreSettings();
    const rows = await query('SELECT * FROM store_settings ORDER BY setting_group ASC, setting_key ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/settings', requireAdminAuth, async (req, res) => {
  try {
    const updates = Array.isArray(req.body?.settings) ? req.body.settings : [];
    for (const item of updates) {
      if (!item || typeof item.setting_key !== 'string' || !item.setting_key.trim()) continue;
      const key = item.setting_key.trim();
      let nextValue = String(item.setting_value ?? '').trim();

      if (key === 'hero_strip_mrp') {
        const numeric = Number(nextValue);
        if (!Number.isFinite(numeric) || numeric <= 0) {
          return res.status(400).json({ error: 'Hero Strip MRP must be a positive number' });
        }
        nextValue = String(Math.round(numeric));
      } else if (key === 'shipping_charge') {
        const numeric = Number(nextValue);
        if (!Number.isFinite(numeric) || numeric < 0) {
          return res.status(400).json({ error: 'Shipping charge must be 0 or greater' });
        }
        nextValue = String(Number(numeric.toFixed(2)));
      } else if (key === 'free_shipping_threshold') {
        const numeric = Number(nextValue);
        if (!Number.isFinite(numeric) || numeric < 0) {
          return res.status(400).json({ error: 'Free shipping threshold must be 0 or greater' });
        }
        nextValue = String(Number(numeric.toFixed(2)));
      } else if (key === 'gst_rate_percent') {
        const numeric = Number(nextValue);
        if (!Number.isFinite(numeric) || numeric < 0 || numeric > 100) {
          return res.status(400).json({ error: 'GST rate must be between 0% and 100%' });
        }
        nextValue = String(Number(numeric.toFixed(2)));
      } else if (key === 'gst_included_in_price' || key === 'tracking_enabled') {
        const lowered = nextValue.toLowerCase();
        nextValue = lowered === 'false' || lowered === '0' ? 'false' : 'true';
      } else if (key === 'meta_pixel_id') {
        if (nextValue && !/^\d{8,20}$/.test(nextValue)) {
          return res
            .status(400)
            .json({ error: 'Meta Pixel ID must contain only digits (8 to 20 digits)' });
        }
      } else if (key === 'ga4_measurement_id') {
        nextValue = nextValue.toUpperCase();
        if (nextValue && !/^G-[A-Z0-9]{4,20}$/.test(nextValue)) {
          return res
            .status(400)
            .json({ error: 'GA4 Measurement ID must look like G-XXXXXXXXXX' });
        }
      }

      await query(
        `INSERT INTO store_settings (setting_key, setting_group, label, setting_value)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), label = VALUES(label)`,
        [
          key,
          item.setting_group || 'General',
          item.label || key,
          nextValue,
        ]
      );
    }
    await logActivity({
      ...getActor(req),
      actionType: 'UPDATE',
      entityType: 'settings',
      details: `Updated ${updates.length} store setting(s)`,
    });
    const rows = await query('SELECT * FROM store_settings ORDER BY setting_group ASC, setting_key ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
