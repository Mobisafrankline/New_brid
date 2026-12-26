import express from 'express';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createDatabase } from './db.mjs';
import { createApiRouter } from './api.mjs';

export async function buildApp({ isProduction = process.env.NODE_ENV === 'production', dbPath } = {}) {
  const app = express();
  const db = createDatabase(dbPath);

  app.use('/api', createApiRouter(db));

  if (isProduction) {
    const distDir = resolve(process.cwd(), 'dist');
    if (existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(resolve(distDir, 'index.html'));
      });
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  return { app, db };
}

const entryScript = process.argv[1] ? process.argv[1].replace(/\\/g, '/') : '';
if (entryScript && (import.meta.url === `file:///${entryScript}` || import.meta.url === `file://${entryScript}` || entryScript.endsWith('app.mjs'))) {
  const port = Number(process.env.PORT || 3000);
  const { app } = await buildApp({ isProduction: false });
  app.listen(port, () => {
    console.log(`New Brid Livestock Feeds dev server running at http://localhost:${port}`);
  });
}
