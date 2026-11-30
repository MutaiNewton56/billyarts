/** Digits only, Kenyan numbers normalised to 2547… so "0712 345 678" matches "+254712345678". */
export function normalizePhone(phone) {
  let d = String(phone || '').replace(/\D/g, '');
  if (d.startsWith('0')) d = '254' + d.slice(1);
  if (d.length === 9 && /^[71]/.test(d)) d = '254' + d;
  return d;
}
