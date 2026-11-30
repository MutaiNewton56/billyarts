import { z } from 'zod';
import { eventTypes, guestCounts, heardFrom } from '@billyarts/shared/form-options.js';
import { allPackages, photoExtras } from '@billyarts/shared/pricing.js';
import { text, optionalText, email, phone, futureDate, optionalOneOf } from './common.js';

export const bookingSchema = z.object({
  package: optionalOneOf(allPackages.map((p) => p.id)),
  event_type: z.enum(eventTypes.map((e) => e.value), 'Choose the type of event'),
  event_name: optionalText(120),
  event_date: futureDate(1),
  start_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Add a start time'),
  hours: z.coerce.number().int().min(1).max(24),
  guests: optionalOneOf(guestCounts),
  venue: text(120, 2),
  town: text(120, 2),
  extras: z.array(z.enum(photoExtras.map((x) => x.value))).max(10).default([]),
  notes: optionalText(2000),
  name: text(80, 2),
  organisation: optionalText(120),
  email,
  phone,
  heard: optionalOneOf(heardFrom),
});
