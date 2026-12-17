import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { getWords } from './words.js';

export function createApp({ loadWords = getWords, requestLimit = 60 } = {}) {
  const app = express();

  // O Render fica atrás de um proxy: sem isto, o rate limit veria um único IP.
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || '*',
      methods: ['GET'],
      exposedHeaders: ['X-Words-Source'],
    }),
  );

  // Fora do rate limit, para o health check do Render nunca ser bloqueado.
  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  app.use(
    '/ask',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: requestLimit,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { error: 'Muitas requisições. Tente novamente em alguns minutos.' },
    }),
  );

  app.get('/ask', async (_req, res) => {
    const { words, source } = await loadWords();
    res.set('Cache-Control', 'no-store');
    res.set('X-Words-Source', source);
    res.json(words);
  });

  app.use((_req, res) => res.status(404).json({ error: 'Rota não encontrada.' }));

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Não foi possível gerar as palavras.' });
  });

  return app;
}

// A Vercel executa o app como uma função e procura a exportação padrão.
export default createApp();
