import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { getPool } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config();

let schemaMigrationPromise = null;

async function tableExists(conn, dbName, table) {
  const [rows] = await conn.query(
    `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?`,
    [dbName, table]
  );
  return rows.length > 0;
}

async function getColumnInfo(conn, dbName, table, column) {
  const [rows] = await conn.query(
    `SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [dbName, table, column]
  );
  return rows[0] || null;
}

async function ensureColumn(conn, dbName, table, column, definitionSql) {
  const info = await getColumnInfo(conn, dbName, table, column);
  if (!info) {
    await conn.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definitionSql}`);
    return true;
  }
  return false;
}

async function ensureIndex(conn, dbName, table, indexName, indexSql) {
  const [rows] = await conn.query(
    `SELECT INDEX_NAME FROM INFORMATION_SCHEMA.STATISTICS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND INDEX_NAME = ?`,
    [dbName, table, indexName]
  );
  if (!rows.length) {
    await conn.query(`ALTER TABLE \`${table}\` ADD ${indexSql}`);
    return true;
  }
  return false;
}

async function ensureMigrationsTable(conn) {
  await conn.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version VARCHAR(64) PRIMARY KEY,
      description VARCHAR(255) NOT NULL,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

// Strictly additive, idempotent, non-destructive versioned migrations.
// NEVER put DROP TABLE, TRUNCATE, DELETE, or data-overwriting statements here.
const MIGRATIONS = [
  {
    version: '001_razorpay_invoice_and_settings',
    description: 'Ensure Razorpay, invoice breakdown, journal SEO columns, and default store_settings keys exist without touching existing rows',
    up: async (conn, dbName) => {
      const hasOrders = await tableExists(conn, dbName, 'orders');
      const hasOrderItems = await tableExists(conn, dbName, 'order_items');
      const hasPayments = await tableExists(conn, dbName, 'payments');

      if (hasOrders) {
        const payMethodCol = await getColumnInfo(conn, dbName, 'orders', 'payment_method');
        if (payMethodCol && String(payMethodCol.DATA_TYPE).toLowerCase() !== 'varchar') {
          await conn.query(
            `ALTER TABLE orders MODIFY COLUMN payment_method VARCHAR(40) NOT NULL DEFAULT 'Razorpay'`
          );
        }

        await ensureColumn(conn, dbName, 'orders', 'customer_phone', 'VARCHAR(30) NULL AFTER customer_email');
        await ensureColumn(conn, dbName, 'orders', 'billing_address', 'TEXT NULL AFTER customer_city');
        await ensureColumn(conn, dbName, 'orders', 'shipping_address', 'TEXT NULL AFTER billing_address');
        await ensureColumn(conn, dbName, 'orders', 'order_notes', 'TEXT NULL AFTER shipping_address');
        await ensureColumn(conn, dbName, 'orders', 'original_subtotal', 'DECIMAL(10,2) NULL AFTER coupon_code');
        await ensureColumn(
          conn,
          dbName,
          'orders',
          'product_discount',
          'DECIMAL(10,2) NOT NULL DEFAULT 0.00 AFTER original_subtotal'
        );
        await ensureColumn(
          conn,
          dbName,
          'orders',
          'other_charges',
          'DECIMAL(10,2) NOT NULL DEFAULT 0.00 AFTER shipping_amount'
        );
        await ensureColumn(
          conn,
          dbName,
          'orders',
          'razorpay_order_id',
          'VARCHAR(120) NULL AFTER fulfillment_status'
        );
        await ensureColumn(
          conn,
          dbName,
          'orders',
          'razorpay_payment_id',
          'VARCHAR(120) NULL AFTER razorpay_order_id'
        );
        await ensureColumn(
          conn,
          dbName,
          'orders',
          'razorpay_signature',
          'VARCHAR(255) NULL AFTER razorpay_payment_id'
        );

        await ensureIndex(
          conn,
          dbName,
          'orders',
          'uq_orders_razorpay_order_id',
          'UNIQUE INDEX uq_orders_razorpay_order_id (razorpay_order_id)'
        );
        await ensureIndex(
          conn,
          dbName,
          'orders',
          'uq_orders_razorpay_payment_id',
          'UNIQUE INDEX uq_orders_razorpay_payment_id (razorpay_payment_id)'
        );
      }

      if (hasOrderItems) {
        await ensureColumn(conn, dbName, 'order_items', 'sku', 'VARCHAR(64) NULL AFTER product_id');
        await ensureColumn(
          conn,
          dbName,
          'order_items',
          'product_image',
          'VARCHAR(255) NULL AFTER product_name'
        );
        await ensureColumn(
          conn,
          dbName,
          'order_items',
          'original_unit_price',
          'DECIMAL(10,2) NULL AFTER quantity'
        );
        await ensureColumn(
          conn,
          dbName,
          'order_items',
          'discount_amount',
          'DECIMAL(10,2) NOT NULL DEFAULT 0.00 AFTER original_unit_price'
        );
      }

      if (hasPayments) {
        const methodCol = await getColumnInfo(conn, dbName, 'payments', 'method');
        if (methodCol && String(methodCol.DATA_TYPE).toLowerCase() !== 'varchar') {
          await conn.query(
            `ALTER TABLE payments MODIFY COLUMN method VARCHAR(40) NOT NULL DEFAULT 'Razorpay'`
          );
        }
        await ensureColumn(
          conn,
          dbName,
          'payments',
          'razorpay_order_id',
          'VARCHAR(120) NULL AFTER provider_reference'
        );
        await ensureColumn(
          conn,
          dbName,
          'payments',
          'razorpay_payment_id',
          'VARCHAR(120) NULL AFTER razorpay_order_id'
        );
      }

      const hasStoreSettings = await tableExists(conn, dbName, 'store_settings');
      if (hasStoreSettings) {
        await conn.query(
          `INSERT IGNORE INTO store_settings (setting_key, setting_group, label, setting_value)
           VALUES
             ('hero_strip_mrp', 'Homepage', 'Hero Strip MRP (₹)', '270'),
             ('homepage_featured_product_id', 'Homepage', 'Homepage Featured Product', 'coreaa-daily-vitality'),
             ('shipping_charge', 'Checkout', 'Shipping Charge (₹)', '99'),
             ('free_shipping_threshold', 'Checkout', 'Free Shipping Above (₹)', '1000'),
             ('gst_included_in_price', 'Tax & GST', 'GST Included in Price', 'true'),
             ('gst_rate_percent', 'Tax & GST', 'GST Rate (%)', '18')`
        );
      }

      const hasJournal = await tableExists(conn, dbName, 'journal_articles');
      if (hasJournal) {
        const journalCols = [
          ['slug', 'VARCHAR(160) NULL AFTER id'],
          ['status', "VARCHAR(24) NOT NULL DEFAULT 'Published' AFTER is_featured"],
          ['meta_title', 'VARCHAR(180) NULL AFTER status'],
          ['meta_description', 'VARCHAR(320) NULL AFTER meta_title'],
          ['keywords', 'VARCHAR(320) NULL AFTER meta_description'],
        ];
        for (const [colName, colDef] of journalCols) {
          await ensureColumn(conn, dbName, 'journal_articles', colName, colDef);
        }
        await conn.query(
          `UPDATE journal_articles SET slug = id WHERE slug IS NULL OR slug = ''`
        );
      }
    },
  },
  {
    version: '002_orders_soft_delete_bin',
    description: 'Add soft-delete columns (deleted_at, deleted_by) and index to orders for Order Bin support',
    up: async (conn, dbName) => {
      const hasOrders = await tableExists(conn, dbName, 'orders');
      if (!hasOrders) return;

      await ensureColumn(conn, dbName, 'orders', 'deleted_at', 'DATETIME NULL DEFAULT NULL');
      await ensureColumn(conn, dbName, 'orders', 'deleted_by', 'VARCHAR(160) NULL DEFAULT NULL');
      await ensureIndex(
        conn,
        dbName,
        'orders',
        'idx_orders_deleted_at',
        'INDEX idx_orders_deleted_at (deleted_at)'
      );
    },
  },
  {
    version: '003_attribution_and_tracking',
    description: 'Create site_visits table, add nullable UTM/ad-attribution columns to orders, and seed Meta Pixel / GA4 setting keys without altering existing rows',
    up: async (conn, dbName) => {
      await conn.query(`
        CREATE TABLE IF NOT EXISTS site_visits (
          id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
          session_id VARCHAR(64) NOT NULL,
          utm_source VARCHAR(80) NOT NULL DEFAULT 'direct',
          utm_medium VARCHAR(80) NULL DEFAULT NULL,
          utm_campaign VARCHAR(160) NULL DEFAULT NULL,
          utm_content VARCHAR(160) NULL DEFAULT NULL,
          utm_term VARCHAR(160) NULL DEFAULT NULL,
          fbclid VARCHAR(255) NULL DEFAULT NULL,
          gclid VARCHAR(255) NULL DEFAULT NULL,
          referrer VARCHAR(500) NULL DEFAULT NULL,
          landing_page VARCHAR(500) NULL DEFAULT NULL,
          device_type VARCHAR(24) NULL DEFAULT NULL,
          user_agent VARCHAR(300) NULL DEFAULT NULL,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_site_visits_created_at (created_at),
          INDEX idx_site_visits_source (utm_source),
          INDEX idx_site_visits_session (session_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      const hasOrders = await tableExists(conn, dbName, 'orders');
      if (hasOrders) {
        const orderCols = [
          ['utm_source', 'VARCHAR(80) NULL DEFAULT NULL'],
          ['utm_medium', 'VARCHAR(80) NULL DEFAULT NULL'],
          ['utm_campaign', 'VARCHAR(160) NULL DEFAULT NULL'],
          ['utm_content', 'VARCHAR(160) NULL DEFAULT NULL'],
          ['utm_term', 'VARCHAR(160) NULL DEFAULT NULL'],
          ['fbclid', 'VARCHAR(255) NULL DEFAULT NULL'],
          ['gclid', 'VARCHAR(255) NULL DEFAULT NULL'],
          ['referrer', 'VARCHAR(500) NULL DEFAULT NULL'],
          ['landing_page', 'VARCHAR(500) NULL DEFAULT NULL'],
          ['session_id', 'VARCHAR(64) NULL DEFAULT NULL'],
        ];
        for (const [col, def] of orderCols) {
          await ensureColumn(conn, dbName, 'orders', col, def);
        }
        await ensureIndex(
          conn,
          dbName,
          'orders',
          'idx_orders_utm_source',
          'INDEX idx_orders_utm_source (utm_source)'
        );
      }

      const hasStoreSettings = await tableExists(conn, dbName, 'store_settings');
      if (hasStoreSettings) {
        await conn.query(
          `INSERT IGNORE INTO store_settings (setting_key, setting_group, label, setting_value)
           VALUES
             ('meta_pixel_id', 'Tracking & Ads', 'Meta Pixel ID (Facebook / Instagram)', ''),
             ('ga4_measurement_id', 'Tracking & Ads', 'Google Analytics 4 Measurement ID', ''),
             ('tracking_enabled', 'Tracking & Ads', 'Enable Ad & Visitor Tracking', 'true')`
        );
      }
    },
  },
];

export async function applyIncrementalMigrations(conn, dbName) {
  await ensureMigrationsTable(conn);

  const [appliedRows] = await conn.query('SELECT version FROM schema_migrations');
  const applied = new Set(appliedRows.map((r) => String(r.version)));

  const newlyApplied = [];
  for (const migration of MIGRATIONS) {
    if (applied.has(migration.version)) {
      continue;
    }
    await migration.up(conn, dbName);
    await conn.query(
      'INSERT IGNORE INTO schema_migrations (version, description) VALUES (?, ?)',
      [migration.version, migration.description]
    );
    newlyApplied.push(migration.version);
  }

  return {
    totalMigrations: MIGRATIONS.length,
    alreadyApplied: applied.size,
    newlyApplied,
    skippedAll: newlyApplied.length === 0,
  };
}

export async function ensureRazorpayInvoiceSchema() {
  if (!schemaMigrationPromise) {
    schemaMigrationPromise = (async () => {
      const pool = getPool();
      const conn = await pool.getConnection();
      try {
        const [dbRows] = await conn.query('SELECT DATABASE() AS dbName');
        const dbName = dbRows?.[0]?.dbName || process.env.DB_NAME || '';
        const summary = await applyIncrementalMigrations(conn, dbName);
        if (summary.newlyApplied.length > 0) {
          console.log(
            `[TBD Wellness] Applied DB migration(s): ${summary.newlyApplied.join(', ')}`
          );
        } else {
          console.log(
            `[TBD Wellness] DB schema up to date (${summary.alreadyApplied} migration(s) already applied — no changes made).`
          );
        }
        return { ok: true, database: dbName, ...summary };
      } finally {
        conn.release();
      }
    })().catch((err) => {
      schemaMigrationPromise = null;
      throw err;
    });
  }
  return schemaMigrationPromise;
}

// Safe bootstrap for a brand-new empty database ONLY:
// Checks if tables exist first; if live tables already exist, ONLY runs pending versioned migrations.
export async function ensureDatabaseSchema({ forceBootstrapSql = false } = {}) {
  const dbName = process.env.DB_NAME || '';
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    database: dbName,
    charset: 'utf8mb4',
    multipleStatements: true,
    connectTimeout: 10000,
  });

  try {
    const hasCoreTables = await tableExists(conn, dbName, 'orders');
    if (!hasCoreTables || forceBootstrapSql) {
      // schema.sql uses CREATE TABLE IF NOT EXISTS + INSERT IGNORE exclusively
      const schemaPath = path.resolve(__dirname, 'schema.sql');
      const sql = fs.readFileSync(schemaPath, 'utf8');
      await conn.query(sql);
    }
    const summary = await applyIncrementalMigrations(conn, dbName);
    return { ok: true, bootstrapped: !hasCoreTables || forceBootstrapSql, ...summary };
  } finally {
    await conn.end();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const mode = process.argv.includes('--bootstrap') ? 'bootstrap' : 'migrate';
  const task =
    mode === 'bootstrap'
      ? ensureDatabaseSchema({ forceBootstrapSql: false })
      : ensureRazorpayInvoiceSchema().then(async (res) => {
          const pool = getPool();
          await pool.end();
          return res;
        });

  task
    .then((res) => {
      console.log(
        res.newlyApplied?.length
          ? `Applied ${res.newlyApplied.length} migration(s): ${res.newlyApplied.join(', ')}`
          : 'Database schema is already up to date. Existing live data was untouched.'
      );
      process.exit(0);
    })
    .catch((err) => {
      console.error('Failed to run safe DB migration:', err.message);
      process.exit(1);
    });
}
