import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { publications as basePublications } from './src/data.ts';
import { getSyncedPublications } from './server/publicationsSync.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.get('/api/publications', async (req, res) => {
    const forceRefresh = req.query.refresh === '1';
    try {
      const result = await getSyncedPublications(basePublications, { forceRefresh });
      res.json(result);
    } catch (error) {
      console.error('[api/publications] Error:', error);
      res.status(200).json({
        publications: basePublications,
        syncedAt: new Date().toISOString(),
        sourceUrl: 'https://www.scnu-able.net/publications',
        fetchedCount: 0,
        addedCount: 0,
        fromCache: false,
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
