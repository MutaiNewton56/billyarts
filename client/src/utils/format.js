import { site } from '../config/site.js';

export const money = (n) => (n == null || n === '' ? '' : `KSh ${Number(n).toLocaleString('en-KE')}`);

/** Kenyan numbers → international format for WhatsApp links. */
export function waNumber(phone) {
  let d = String(phone || '').replace(/\D/g, '');
  if (d.startsWith('0')) d = '254' + d.slice(1);
  if (d.length === 9 && /^[71]/.test(d)) d = '254' + d;
  return d;
}

export const waLink = (phone, text = '') => `https://wa.me/${waNumber(phone)}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
export const billyWhatsApp = (text) => `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const firstName = (n) => String(n || '').split(' ')[0];
export const capitalise = (s) => s.charAt(0).toUpperCase() + s.slice(1);
