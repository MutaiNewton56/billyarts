// Private files are only streamed to Billy or the client who owns the request.
import * as attachments from '../services/attachments.service.js';
import * as requests from '../services/requests.service.js';
import { privatePath } from '../services/storage.service.js';
import { AppError } from '../utils/AppError.js';

export async function getFile(req, res) {
  const file = await attachments.get(req.params.id);
  if (!file) throw AppError.notFound();
  const allowed = req.user.role === 'admin' || (await requests.isOwner(file.request_type, file.request_id, req.user.id));
  if (!allowed) throw AppError.notFound(); // don't reveal that it exists
  res.set('Cache-Control', 'private, max-age=3600');
  res.type(file.mime_type || 'application/octet-stream');
  res.sendFile(privatePath(file.path));
}
