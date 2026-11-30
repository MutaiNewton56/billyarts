// npm run db:seed: put Billy's starting portfolio in the gallery (only if it's empty).
import { pool, one } from '../src/config/db.js';
import { starterWorks as works } from '@billyarts/shared/portfolio.js';

try {
  const { n } = await one('select count(*)::int as n from works');
  if (n > 0) {
    console.log(`Gallery already has ${n} piece(s); nothing to do.`);
  } else {
    for (const w of works) {
      await one(
        'insert into works (title, category, medium, image_url, thumb_url, sort) values ($1, $2, $3, $4, $5, $6) returning id',
        [w.title, w.category, w.medium, w.image_url, w.thumb_url, w.sort],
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
