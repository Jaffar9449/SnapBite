import express from 'express';
import cors from 'cors';
import apiRoutes from './routes/api.routes.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { getAllowedOrigins } from './middleware/originGuard.js';
import { AppError } from './middleware/validate.js';
import { globalErrorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();
app.set('trust proxy', 1);

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        // Non-CORS requests (e.g. GET /api/health); AI endpoints still enforce requireAllowedOrigin
        return callback(null, true);
      }

      const normalizedOrigin = origin.trim().replace(/\/+$/, '');
      if (getAllowedOrigins().includes(normalizedOrigin)) {
        return callback(null, true);
      }

      return callback(new AppError('Origin not allowed by CORS', 403, 'CORS_DENIED'));
    },
    exposedHeaders: ['X-SnapBite-Mode'],
  })
);

// Allow ~7.5MB JSON envelope so a 5MB binary image encoded as base64 reaches validateFoodRequest cleanly
app.use(express.json({ limit: '7.5mb' }));

app.use('/api', apiRateLimiter, apiRoutes);

app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
