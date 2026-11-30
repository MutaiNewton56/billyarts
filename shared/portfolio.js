// Billy's starting portfolio. `npm run db:seed` copies it into the database,
// and the home page shows it whenever the gallery can't be loaded or is empty.
export const starterWorks = [
  ['Laughter, in Graphite', 'art', 'Charcoal & graphite on paper', 'art-portrait-framed'],
  ['Morning Light', 'photo', 'Portrait photography', 'photo-portrait-red'],
  ['The Elder of the Plains', 'art', 'Graphite & pastel', 'art-elephant'],
  ['Hands That Remember', 'photo', 'Event & cultural photography', 'photo-heritage'],
  ['Highland Ram', 'art', 'Graphite & watercolour ground', 'art-ram'],
  ['Colours of the Gathering', 'photo', 'Event photography', 'photo-event-elder'],
  ['Delivered — A Portrait Comes Home', 'art', 'Commissioned portrait, framed', 'art-portrait-client'],
  ['Standing Witness', 'photo', 'Street & documentary', 'photo-street-bw'],
  ['Walking Her Down the Aisle', 'photo', 'Wedding photography', 'wedding-walk'],
  ['Burgundy Hour', 'photo', 'Studio portrait', 'photo-portrait-suit'],
  ['In Royal Blue', 'photo', 'Outdoor bridal party', 'outdoor-blue'],
].map(([title, category, medium, img], i) => ({
  id: `starter-${i + 1}`,
  title,
  category,
  medium,
  image_url: `/images/${img}.jpg`,
  thumb_url: `/images/${img}-sm.jpg`,
  sort: i + 1,
}));
