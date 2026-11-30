// A signed-in client's own requests.
import * as requests from '../services/requests.service.js';
import * as attachments from '../services/attachments.service.js';
import * as messages from '../services/messages.service.js';
import { AppError } from '../utils/AppError.js';

export async function myRequests(req, res) {
  const [commissions, bookings] = await Promise.all([
    requests.listForUser('commission', req.user.id),
    requests.listForUser('booking', req.user.id),
  ]);
  res.json({ success: true, data: { commissions: commissions.map(requests.forClient), bookings: bookings.map(requests.forClient) } });
}

async function ownRequest(req) {
  const { type, id } = req.params;
  const row = await requests.get(type, id);
  if (!row || row.user_id !== req.user.id) throw AppError.notFound('Request not found.');
  return row;
}

export async function requestDetail(req, res) {
  const row = await ownRequest(req);
  const { type, id } = req.params;
  const [files, msgs] = await Promise.all([attachments.listFor(type, id), messages.list(type, id)]);
  await messages.markRead(type, id, 'billy');
  res.json({ success: true, data: { request: requests.forClient(row), attachments: files.map(attachments.toPublic), messages: msgs } });
}

export async function sendMessage(req, res) {
  await ownRequest(req);
  const msg = await messages.add(req.params.type, req.params.id, 'client', req.body.body);
  res.status(201).json({ success: true, data: msg });
}

export async function claim(req, res) {
  const linked = await requests.claimByRefAndPhone(req.body.ref, req.body.phone, req.user.id);
  if (!linked) throw AppError.notFound('We couldn’t match that reference and phone number.');
  res.json({ success: true, data: { ref: linked.ref } });
}
