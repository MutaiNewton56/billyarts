import * as users from '../services/users.service.js';
import * as requests from '../services/requests.service.js';
import { signSession, SESSION_MAX_AGE_MS } from '../utils/tokens.js';
import { COOKIE } from '../middleware/auth.js';
import { AppError } from '../utils/AppError.js';
import { isProd } from '../config/env.js';

function startSession(res, user) {
  res.cookie(COOKIE, signSession(user), {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    maxAge: SESSION_MAX_AGE_MS,
    path: '/',
  });
}

export async function register(req, res) {
  const { name, email, password, phone, claimTokens } = req.body;
  if (await users.findByEmailWithHash(email)) throw AppError.conflict('An account with this email already exists. Sign in instead.');
  const user = await users.create({ name, email, password, phone });
  const linked = await requests.claimByTokens(claimTokens, user.id);
  startSession(res, user);
  res.status(201).json({ success: true, data: { user, linked } });
}

export async function login(req, res) {
  const { email, password, claimTokens } = req.body;
  const user = await users.verifyLogin(email, password);
  if (!user) throw AppError.unauthorized('Email or password is incorrect.');
  const linked = await requests.claimByTokens(claimTokens, user.id);
  startSession(res, user);
  res.json({ success: true, data: { user, linked } });
}

export function logout(_req, res) {
  res.clearCookie(COOKIE, { path: '/' });
  res.json({ success: true });
}

export function me(req, res) {
  res.json({ success: true, data: { user: req.user ?? null } });
}

export async function changePassword(req, res) {
  const ok = await users.verifyLogin(req.user.email, req.body.current);
  if (!ok) throw AppError.badRequest('Your current password is incorrect.');
  await users.setPassword(req.user.id, req.body.password);
  res.json({ success: true });
}
