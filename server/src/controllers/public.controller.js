import * as works from '../services/works.service.js';
import * as availability from '../services/availability.service.js';

export async function gallery(_req, res) {
  res.json({ success: true, data: await works.listPublished() });
}

export async function unavailable(_req, res) {
  res.json({ success: true, data: await availability.unavailableDates() });
}
