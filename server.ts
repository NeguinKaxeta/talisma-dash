import express from 'express';
import path from 'path';
import { startOfMonth, endOfMonth } from 'date-fns';
import { generateMetrics } from './src/data/metrics';

/**
 * Servidor Express — para desenvolvimento local (`npm run dev`) e para
 * hosts tradicionais (Heroku, Cloud Run, VPS). Na Vercel, as rotas /api
 * são servidas pelas Serverless Functions em /api/*.ts; este servidor
 * NÃO é usado lá.
 */
async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json());

  // GET /api/metrics — dados estruturados do dashboard
  app.get('/api/metrics', (req, res) => {
    const startDate = req.query.start ? new Date(req.query.start as string) : startOfMonth(new Date());
    const endDate = req.query.end ? new Date(req.query.end as string) : endOfMonth(new Date());
    res.json(generateMetrics(startDate, endDate));
  });

  // POST /api/webhooks/n8n — recebe pushes do n8n
  app.post('/api/webhooks/n8n', (req, res) => {
    const expectedKey = process.env.N8N_API_KEY;
    if (expectedKey && req.headers['x-n8n-api-key'] !== expectedKey) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    console.log('[n8n] payload recebido:', req.body);
    // TODO: persistir em banco de dados / cache.
    res.status(200).json({ status: 'success', received: true });
  });

  if (!isProd) {
    // Dev: Vite como middleware (SPA + HMR)
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Prod: serve a build estática
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n  ➜  Talismã Dashboard rodando em http://localhost:${PORT}\n`);
  });
}

startServer();
