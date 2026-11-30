import { z } from 'zod';
import { REQUEST_TYPES } from '@billyarts/shared/statuses.js';
import { todayISO } from '../utils/dates.js';

export const text = (max, min = 1) => z.string().trim().min(min, min > 1 ? `Must be at least ${min} characters` : 'Required').max(max, `Must be at most ${max} characters`);
export const optionalText = (max) => z.string().trim().max(max).optional().transform((v) => v || null);
export const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email'));
export const phone = z.string().trim().regex(/^[0-9+() \-]{7,20}$/, 'Enter a valid phone number');
export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
export const futureDate = (minDaysAhead = 1) =>
  isoDate.refine((d) => d > todayISO() || (minDaysAhead === 0 && d === todayISO()), 'Choose a date in the future');
export const uuid = z.uuid('Invalid id');

/** Optional choice from a list: '' or missing → null. */
export const optionalOneOf = (values) =>
  z.preprocess((v) => (v === '' || v == null ? null : v), z.enum(values).nullable()).optional().transform((v) => v ?? null);

/** Multipart forms send booleans as strings. */
export const boolish = z.preprocess((v) => v === true || v === 'true' || v === 'Yes' || v === 'on' || v === '1', z.boolean());

export const typeParams = z.object({ type: z.enum(REQUEST_TYPES), id: uuid });
export const idParam = z.object({ id: uuid });
