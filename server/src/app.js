import express from 'express';
import cors from 'cors';
import apiRoutes from './routes/api.routes.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { AppError } from './middleware/validate.js';
import { globalErrorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();
app.set('trust proxy', 1);

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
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
