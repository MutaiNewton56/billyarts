// Billy's studio dashboard.
import { statusKeys } from '@billyarts/shared/statuses.js';
import * as requests from '../services/requests.service.js';
import * as attachments from '../services/attachments.service.js';
import * as messages from '../services/messages.service.js';
import * as works from '../services/works.service.js';
import * as availability from '../services/availability.service.js';
import { AppError } from '../utils/AppError.js';

/* ---------- Requests ---------- */
export async function listRequests(_req, res) {
  const [commissions, bookings, unread] = await Promise.all([requests.listAll('commission'), requests.listAll('booking'), messages.unreadFromClients()]);
  const strip = (r) => ({ ...r, claim_token_hash: undefined });
  res.json({ success: true, data: { commissions: commissions.map(strip), bookings: bookings.map(strip), unread } });
}

async function found(type, id) {
  const row = await requests.get(type, id);
  if (!row) throw AppError.notFound('Request not found.');
  return row;
}

export async function requestDetail(req, res) {
  const { type, id } = req.params;
  const row = await found(type, id);
  const [files, msgs] = await Promise.all([attachments.listFor(type, id), messages.list(type, id)]);
  await messages.markRead(type, id, 'client');
  res.json({ success: true, data: { request: { ...row, claim_token_hash: undefined }, attachments: files.map(attachments.toPublic), messages: msgs } });
}

export async function updateRequest(req, res) {
  const { type, id } = req.params;
  await found(type, id);
  if (req.body.status !== undefined && !statusKeys(type).includes(req.body.status)) {
    throw AppError.badRequest('Unknown status.', { status: `Must be one of: ${statusKeys(type).join(', ')}` });
  }
  const row = await requests.update(type, id, req.body);
  res.json({ success: true, data: { ...row, claim_token_hash: undefined } });
}

export async function deleteRequest(req, res) {
  const { type, id } = req.params;
  await found(type, id);
  await attachments.removeAllFor(type, id);
  await messages.removeAllFor(type, id);
  await requests.remove(type, id);
  res.json({ success: true });
}

export async function uploadAttachments(req, res) {
  const { type, id } = req.params;
  await found(type, id);
  if (!req.files?.length) throw AppError.badRequest('Choose at least one photo.');
  const saved = [];
  for (const f of req.files) saved.push(attachments.toPublic(await attachments.add(type, id, req.body.kind, f)));
  res.status(201).json({ success: true, data: saved });
}

export async function deleteAttachment(req, res) {
  if (!(await attachments.remove(req.params.id))) throw AppError.notFound();
  res.json({ success: true });
}

export async function sendMessage(req, res) {
  const { type, id } = req.params;
  await found(type, id);
  res.status(201).json({ success: true, data: await messages.add(type, id, 'billy', req.body.body) });
}

/* ---------- Availability ---------- */
export async function listBlocked(_req, res) {
  res.json({ success: true, data: await availability.listBlocked() });
}
export async function blockDay(req, res) {
  res.status(201).json({ success: true, data: await availability.block(req.body.day, req.body.note) });
}
export async function unblockDay(req, res) {
  await availability.unblock(req.params.day);
  res.json({ success: true });
}

/* ---------- Gallery ---------- */
export async function listWorks(_req, res) {
  res.json({ success: true, data: await works.listAll() });
}
export async function createWork(req, res) {
  if (!req.file) throw AppError.badRequest('Choose a photo.');
  res.status(201).json({ success: true, data: await works.create(req.body, req.file) });
}
export async function updateWork(req, res) {
  const row = await works.update(req.params.id, req.body);
  if (!row) throw AppError.notFound();
  res.json({ success: true, data: row });
}
export async function deleteWork(req, res) {
  if (!(await works.remove(req.params.id))) throw AppError.notFound();
  res.json({ success: true });
}
export async function reorderWorks(req, res) {
  await works.reorder(req.body.ids);
  res.json({ success: true });
}
