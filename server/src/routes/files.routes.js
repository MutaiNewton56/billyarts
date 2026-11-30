import { Router } from 'express';
import { getFile } from '../controllers/files.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParam } from '../validators/common.js';

const r = Router();
r.get('/:id', requireAuth, validate(idParam, 'params'), getFile);
export default r;
