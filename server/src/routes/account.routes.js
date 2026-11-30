// A signed-in client's own requests.
import { Router } from 'express';
import * as account from '../controllers/account.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { typeParams } from '../validators/common.js';
import { messageSchema } from '../validators/admin.schema.js';
import { claimSchema } from '../validators/auth.schema.js';

const r = Router();
r.use(requireAuth);

r.get('/requests', account.myRequests);
r.get('/requests/:type/:id', validate(typeParams, 'params'), account.requestDetail);
r.post('/requests/:type/:id/messages', validate(typeParams, 'params'), validate(messageSchema), account.sendMessage);
r.post('/claim', rateLimit({ windowMs: 15 * 60 * 1000, max: 10 }), validate(claimSchema), account.claim);

export default r;
