import crypto from 'node:crypto';

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I

/** Short, human-friendly reference like BR-C-7K3Q (commission) or BR-P-9XMA (photography). */
export function makeRef(type) {
  let s = '';
  for (let i = 0; i < 4; i++) s += CHARS[crypto.randomInt(CHARS.length)];
  return `BR-${type === 'commission' ? 'C' : 'P'}-${s}`;
}
