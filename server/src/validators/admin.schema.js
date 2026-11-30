import { z } from 'zod';
import { text, optionalText, isoDate, uuid } from './common.js';

const money = z.coerce.number().min(0).max(100_000_000).nullable().optional();

// `status` is checked against the request type's pipeline in the controller.
export const requestUpdateSchema = z
  .object({
    status: z.string().optional(),
    quote_amount: money,
    deposit_amount: money,
    deposit_paid: z.boolean().optional(),
    paid_in_full: z.boolean().optional(),
    admin_notes: z.string().max(5000).nullable().optional(),
    gallery_url: z.union([z.url('Enter a full link starting with https://'), z.literal(''), z.null()]).optional().transform((v) => (v === '' ? null : v)),
  })
  .strict();

export const messageSchema = z.object({ body: text(4000) });

export const attachmentKindSchema = z.object({ kind: z.enum(['progress', 'final']).default('progress') });

export const blockDaySchema = z.object({ day: isoDate, note: optionalText(200) });
export const dayParam = z.object({ day: isoDate });

export const workCreateSchema = z.object({
  title: text(120),
  category: z.enum(['art', 'photo']),
  medium: optionalText(120),
});

export const workUpdateSchema = z
  .object({
    title: text(120).optional(),
    category: z.enum(['art', 'photo']).optional(),
    medium: z.string().trim().max(120).nullable().optional().transform((v) => (v === '' ? null : v)),
    published: z.boolean().optional(),
  })
  .strict();

export const reorderSchema = z.object({ ids: z.array(uuid).min(1).max(500) });
