import { existsSync } from 'node:fs';
import { join } from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import { env, isProd } from './config/env.js';
import { galleryDir, clientDist } from './config/paths.js';
import api from './routes/index.js';
import { notFound, errorHandler } from './middleware/error.js';

const app = express();

app.set('trust proxy', 1); // correct client IPs behind Render/Railway/Nginx (used by rate limits)

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        'img-src': ["'self'", 'data:', 'blob:'],
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'https://fonts.gstatic.com', 'data:'],
      },
    },
    crossOriginResourcePolicy: { policy: 'same-site' },
  }),
);

app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
if (env.NODE_ENV !== 'test') app.use(morgan(isProd ? 'combined' : 'dev'));

// Public gallery images
app.use('/uploads/gallery', express.static(galleryDir, { maxAge: '30d', fallthrough: false }));

// API
app.use('/api', api);
app.use('/api', notFound);

// In production, the server also serves the built React app (client/dist)
if (isProd && existsSync(clientDist)) {
  app.use(express.static(clientDist, { maxAge: '1h', index: false }));
  app.get('/{*splat}', (_req, res) => res.sendFile(join(clientDist, 'index.html')));
}

app.use(errorHandler);

export default app;
