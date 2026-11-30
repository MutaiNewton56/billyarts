// Tiny in-memory rate limiter (per IP). Good enough for a single server.
import { AppError } from '../utils/AppError.js';

export function rateLimit({ windowMs, max, message = 'Too many attempts. Please wait a few minutes and try again.' }) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  }, windowMs).unref();

  return (req, _res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const entry = hits.get(key) ?? { count: 0, reset: now + windowMs };
    if (entry.reset < now) Object.assign(entry, { count: 0, reset: now + windowMs });
    entry.count++;
    hits.set(key, entry);
    if (entry.count > max) throw new AppError(429, message);
    next();
  };
}
