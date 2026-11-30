// npm run db:seed: put Billy's starting portfolio in the gallery (only if it's empty).
import { pool, one } from '../src/config/db.js';

const works = [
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
];

try {
  const { n } = await one('select count(*)::int as n from works');
  if (n > 0) {
    console.log(`Gallery already has ${n} piece(s); nothing to do.`);
  } else {
    for (const [i, [title, category, medium, img]] of works.entries()) {
      await one(
        'insert into works (title, category, medium, image_url, thumb_url, sort) values ($1, $2, $3, $4, $5, $6) returning id',
        [title, category, medium, `/images/${img}.jpg`, `/images/${img}-sm.jpg`, i + 1],
      );
    }
    console.log(`✓ Added ${works.length} pieces to the gallery.`);
  }
} catch (err) {
  console.error(`✗ ${err.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
