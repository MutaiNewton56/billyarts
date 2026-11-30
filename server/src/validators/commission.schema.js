import { z } from 'zod';
import { artStyles, artSizes, deliveryMethods, occasions, budgets } from '@billyarts/shared/form-options.js';
import { text, optionalText, email, phone, futureDate, optionalOneOf, boolish } from './common.js';

const values = (list) => list.map((x) => (typeof x === 'string' ? x : x.value));
const needsAddress = new Set(deliveryMethods.filter((d) => d.needsAddress).map((d) => d.value));

export const commissionSchema = z
  .object({
    style: z.enum(values(artStyles), 'Choose a style'),
    size: z.enum(values(artSizes), 'Choose a size'),
    subjects: z.coerce.number().int().min(1).max(20).default(1),
    description: text(2000, 20),
    occasion: optionalOneOf(occasions),
    needed_by: futureDate(1),
    delivery: z.enum(values(deliveryMethods), 'Choose how to receive it'),
    address: optionalText(300),
    framing: boolish.default(false),
    budget: optionalOneOf(budgets),
    name: text(80, 2),
    email,
    phone,
    contact_pref: optionalOneOf(['WhatsApp', 'Email', 'Call']),
  })
  .refine((d) => !needsAddress.has(d.delivery) || (d.address && d.address.length > 4), {
    path: ['address'],
    message: 'Add a delivery address',
  });
