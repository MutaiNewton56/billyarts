import { Router } from 'express';
import * as auth from '../controllers/auth.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { registerSchema, loginSchema, changePasswordSchema } from '../validators/auth.schema.js';

const r = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });

r.post('/register', limiter, validate(registerSchema), auth.register);
r.post('/login', limiter, validate(loginSchema), auth.login);
r.post('/logout', auth.logout);
r.get('/me', optionalAuth, auth.me); // { user: null } when signed out
r.post('/password', requireAuth, limiter, validate(changePasswordSchema), auth.changePassword);

export default r;
