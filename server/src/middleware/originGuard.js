import { AppError } from './validate.js';

export function getAllowedOrigins() {
  return (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

function extractOriginFromHeader(headerValue) {
  if (typeof headerValue !== 'string' || !headerValue.trim()) return null;
  try {
    return new URL(headerValue.trim()).origin;
  } catch {
    return null;
  }
}

/**
 * Rejects requests to protected API routes unless Origin or Referer
 * matches a configured CLIENT_ORIGIN. Keeps GET /api/health open for
 * platform health checks.
 */
export function requireAllowedOrigin(req, _res, next) {
  const allowedOrigins = getAllowedOrigins();
  const requestOrigin = extractOriginFromHeader(req.headers.origin);
  const refererOrigin = extractOriginFromHeader(req.headers.referer);

  if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
    return next();
  }

  if (!requestOrigin && refererOrigin && allowedOrigins.includes(refererOrigin)) {
    return next();
  }

  return next(
    new AppError('Access denied: requests are only allowed from the SnapBite frontend.', 403, 'ORIGIN_FORBIDDEN')
  );
}
