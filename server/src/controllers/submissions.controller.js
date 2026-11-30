// Public: a client submits a commission request or a booking.
import { artPrice, findPackage, photoExtras } from '@billyarts/shared/pricing.js';
import * as requests from '../services/requests.service.js';
import * as attachments from '../services/attachments.service.js';

export async function submitCommission(req, res) {
  const data = { ...req.body, estimate: artPrice(req.body.size, req.body.subjects) }; // priced by the server, not the browser
  const { row, claimToken } = await requests.create('commission', data, req.user?.id ?? null);

  let failed = 0;
  for (const file of req.files ?? []) {
    try {
      await attachments.add('commission', row.id, 'reference', file);
    } catch (err) {
      console.error('reference upload failed', err);
      failed++;
    }
  }
  res.status(201).json({ success: true, data: { id: row.id, ref: row.ref, estimate: row.estimate, claimToken, failedPhotos: failed } });
}

export async function submitBooking(req, res) {
  const pkg = req.body.package ? findPackage(req.body.package) : null;
  const addOns = req.body.extras.reduce((t, x) => t + (photoExtras.find((p) => p.value === x)?.price ?? 0), 0);
  const data = { ...req.body, estimate: pkg ? pkg.price + addOns : null };
  const { row, claimToken } = await requests.create('booking', data, req.user?.id ?? null);
  res.status(201).json({ success: true, data: { id: row.id, ref: row.ref, estimate: row.estimate, claimToken } });
}
