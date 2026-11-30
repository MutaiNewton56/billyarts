import { z } from 'zod';
import { text, email, phone } from './common.js';

const claimTokens = z.array(z.string().max(100)).max(20).optional().default([]);

export const registerSchema = z.object({
  name: text(80, 2),
  email,
  password: z.string().min(8, 'Use at least 8 characters').max(200),
  phone: z.preprocess((v) => (v === '' || v == null ? undefined : v), phone.optional()), // optional: empty is fine
  claimTokens,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password').max(200),
  claimTokens,
});

export const claimSchema = z.object({
  ref: z.string().trim().toUpperCase().regex(/^BR-[CP]-[A-Z0-9]{4}$/, 'References look like BR-C-7K3Q'),
  phone,
});

export const changePasswordSchema = z.object({
  current: z.string().min(1),
  password: z.string().min(8, 'Use at least 8 characters').max(200),
});
