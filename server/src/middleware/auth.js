// Reads the session cookie and attaches `req.user`.
import { verifySession } from '../utils/tokens.js';
import { AppError } from '../utils/AppError.js';
import * as users from '../services/users.service.js';

export const COOKIE = 'billy_session';

async function loadUser(req) {
  const token = req.cookies?.[COOKIE];
  if (!token) return null;
  const payload = verifySession(token);
  if (!payload) return null;
  return users.findById(payload.sub); // fresh from DB so role changes apply immediately
}

/** Sets req.user when signed in; never blocks. */
export async function optionalAuth(req, _res, next) {
  req.user = await loadUser(req);
  next();
}

export async function requireAuth(req, _res, next) {
  req.user = await loadUser(req);
  if (!req.user) throw AppError.unauthorized();
  next();
}

export async function requireAdmin(req, _res, next) {
  req.user = await loadUser(req);
  if (!req.user) throw AppError.unauthorized();
  if (req.user.role !== 'admin') throw AppError.forbidden();
  next();
}
