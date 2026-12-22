import express from 'express';
import next from 'next';
import path from 'path';
import { fileURLToPath } from 'url';
import { mountApiRoutes } from './server/app.js';
import { testConnection } from './server/db.js';
import { ensureRazorpayInvoiceSchema } from './server/initDb.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const nextApp = next({
    dev: !isProduction,
    dir: __dirname,
    hostname: '0.0.0.0',
    port: PORT,
  });
  const handle = nextApp.getRequestHandler();

  await nextApp.prepare();

  const app = express();
  app.set('trust proxy', 1);

  // Mount all Node.js + MySQL /api/* routes, /robots.txt, and /sitemap.xml first
  mountApiRoutes(app);

  // Hand all storefront, admin, and /_next/* requests to Next.js 15
  app.use((req, res) => {
    return handle(req, res);
  });

  app.listen(PORT, '0.0.0.0', async () => {
    const dbStatus = await testConnection();
    if (dbStatus.connected) {
      try {
        await ensureRazorpayInvoiceSchema();
      } catch (migErr) {
        console.error(
          '[TBD Wellness] Schema migration warning:',
          migErr instanceof Error ? migErr.message : migErr
        );
      }
    }
    console.log(
      `[TBD Wellness] Next.js + Express server listening on http://0.0.0.0:${PORT} (${
        isProduction ? 'production' : 'development'
      }) | MySQL: ${
        dbStatus.connected ? `connected (${dbStatus.database})` : `offline (${dbStatus.error})`
      }`
    );
  });
}

startServer().catch((err) => {
  console.error('[TBD Wellness] Failed to start server:', err);
  process.exit(1);
});
