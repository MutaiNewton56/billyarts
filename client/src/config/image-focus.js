// Where the important part (usually faces) sits in each photo, used whenever a photo is cropped
// (object-position: "x% y%"). Lower y = keep more of the top. Faces must never be cut off.
// New photos without an entry use DEFAULT_FOCUS, which favours the top of the frame.
export const DEFAULT_FOCUS = '50% 20%';

export const imageFocus = {
  billy: '50% 22%',
  'photo-portrait-red': '50% 25%',
  'photo-portrait-suit': '50% 28%',
  'photo-event-elder': '50% 40%',
  'photo-heritage': '50% 55%',
  'photo-street-bw': '50% 8%',
  'wedding-walk': '50% 10%',
  'wedding-couple': '50% 8%',
  'wedding-bridal-bw': '50% 15%',
  'wedding-reception': '50% 50%',
  'outdoor-blue': '50% 0%', // wide banner: anchor to the top so no head is clipped
  'outdoor-gowns': '50% 20%',
  'outdoor-orange': '50% 38%',
  'outdoor-white': '50% 18%',
};

/** style={focus('/images/wedding-couple-sm.jpg')} → { objectPosition: '50% 8%' } */
export function focus(src) {
  const name = String(src || '').split('/').pop().replace(/(-sm)?\.\w+$/, '');
  // Drawings keep a centred crop, as they were before; only photos use the focal points.
  if (name.startsWith('art-')) return { objectPosition: '50% 50%' };
  return { objectPosition: imageFocus[name] || DEFAULT_FOCUS };
}
