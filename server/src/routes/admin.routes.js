// Billy only.
import { Router } from 'express';
import * as admin from '../controllers/admin.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadImages, uploadImage } from '../middleware/upload.js';
import { typeParams, idParam } from '../validators/common.js';
import {
  requestUpdateSchema, messageSchema, attachmentKindSchema, blockDaySchema, dayParam,
  workCreateSchema, workUpdateSchema, reorderSchema,
} from '../validators/admin.schema.js';

const r = Router();
r.use(requireAdmin);

// Requests
r.get('/requests', admin.listRequests);
r.get('/requests/:type/:id', validate(typeParams, 'params'), admin.requestDetail);
r.patch('/requests/:type/:id', validate(typeParams, 'params'), validate(requestUpdateSchema), admin.updateRequest);
r.delete('/requests/:type/:id', validate(typeParams, 'params'), admin.deleteRequest);
r.post('/requests/:type/:id/attachments', validate(typeParams, 'params'), uploadImages('files', 10), validate(attachmentKindSchema), admin.uploadAttachments);
r.post('/requests/:type/:id/messages', validate(typeParams, 'params'), validate(messageSchema), admin.sendMessage);
r.delete('/attachments/:id', validate(idParam, 'params'), admin.deleteAttachment);

// Availability
r.get('/blocked-days', admin.listBlocked);
r.post('/blocked-days', validate(blockDaySchema), admin.blockDay);
r.delete('/blocked-days/:day', validate(dayParam, 'params'), admin.unblockDay);

// Gallery
r.get('/works', admin.listWorks);
r.post('/works', uploadImage('image'), validate(workCreateSchema), admin.createWork);
r.post('/works/reorder', validate(reorderSchema), admin.reorderWorks);
r.patch('/works/:id', validate(idParam, 'params'), validate(workUpdateSchema), admin.updateWork);
r.delete('/works/:id', validate(idParam, 'params'), admin.deleteWork);

export default r;
