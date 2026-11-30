// End-to-end API tests. Run: TEST_DATABASE_URL=postgres://.../billy_test npm test -w server
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { hasTestDb, startApp, client, inDays, tinyJpeg } from './helpers.js';

const skip = hasTestDb ? false : 'set TEST_DATABASE_URL to an empty throwaway database to run API tests';
let ctx;

before(async () => {
  if (!skip) ctx = await startApp();
});
after(async () => {
  if (ctx) await ctx.stop();
});

const commissionForm = (overrides = {}) => {
  const fd = new FormData();
  const fields = {
    style: 'Charcoal portrait', size: 'A3', subjects: '2',
    description: 'My grandparents laughing together at their 50th anniversary.',
    needed_by: inDays(20), delivery: 'Collect in Nairobi', framing: 'No',
    name: 'Amina Wanjiru', email: 'Amina@Example.com', phone: '0712 345 678', contact_pref: 'WhatsApp',
    ...overrides,
  };
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  return fd;
};

test('health check', { skip }, async () => {
  const res = await client(ctx.base).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
});

test('commission: validation errors are field-specific', { skip }, async () => {
  const res = await client(ctx.base).post('/api/commissions', commissionForm({ size: 'A9', description: 'short', needed_by: '2020-01-01' }));
  assert.equal(res.status, 400);
  assert.ok(res.body.errors.size);
  assert.ok(res.body.errors.description);
  assert.ok(res.body.errors.needed_by);
});

test('commission: delivery needs an address', { skip }, async () => {
  const res = await client(ctx.base).post('/api/commissions', commissionForm({ delivery: 'Delivery within Kenya' }));
  assert.equal(res.status, 400);
  assert.ok(res.body.errors.address);
});

test('full client + admin flow', { skip }, async () => {
  const guest = client(ctx.base);
  const stranger = client(ctx.base);
  const billy = client(ctx.base);

  // 1. Guest submits a commission with a reference photo. The server prices it (A3, 2 people = 15,000).
  const form = commissionForm({ estimate: '1' }); // a client-sent estimate must be ignored
  form.append('references', tinyJpeg(), 'gran.jpg');
  const sub = await guest.post('/api/commissions', form);
  assert.equal(sub.status, 201, JSON.stringify(sub.body));
  assert.match(sub.body.data.ref, /^BR-C-[A-Z0-9]{4}$/);
  assert.equal(sub.body.data.estimate, 15000);
  assert.ok(sub.body.data.claimToken);
  const { id, ref, claimToken } = sub.body.data;

  // 2. Booking with a package + add-on is priced on the server (Gold 80,000 + drone 15,000)
  const book = await guest.post('/api/bookings', {
    package: 'wedding-gold', event_type: 'Wedding', event_date: inDays(40), start_time: '10:00', hours: 10,
    venue: 'Windsor Golf Hotel', town: 'Ridgeways', extras: ['Drone coverage'], name: 'Amina Wanjiru',
    email: 'amina@example.com', phone: '0712345678',
  });
  assert.equal(book.status, 201, JSON.stringify(book.body));
  assert.equal(book.body.data.estimate, 95000);

  // 3. Not signed in → can't list requests
  assert.equal((await guest.get('/api/me/requests')).status, 401);

  // 4. Register with the claim tokens → both requests are linked to the new account
  const reg = await guest.post('/api/auth/register', {
    name: 'Amina Wanjiru', email: 'amina@example.com', password: 'amina-password', phone: '', // phone is optional
    claimTokens: [claimToken, book.body.data.claimToken],
  });
  assert.equal(reg.status, 201, JSON.stringify(reg.body));
  assert.equal(reg.body.data.linked.length, 2);
  const mine = await guest.get('/api/me/requests');
  assert.equal(mine.body.data.commissions.length, 1);
  assert.equal(mine.body.data.bookings.length, 1);
  assert.equal(mine.body.data.commissions[0].admin_notes, undefined, 'private notes never reach clients');
  assert.equal(mine.body.data.commissions[0].claim_token_hash, undefined);

  // 4b. Too-short password is refused with a field error
  const weak = await client(ctx.base).post('/api/auth/register', { name: 'Weak Pw', email: 'weak@example.com', password: 'short' });
  assert.equal(weak.status, 400);
  assert.ok(weak.body.errors.password);

  // 5. Duplicate registration is refused
  assert.equal((await stranger.post('/api/auth/register', { name: 'X Y', email: 'AMINA@example.com', password: 'whatever123' })).status, 409);

  // 6. A different client can't see Amina's request, its photos, or post messages
  await stranger.post('/api/auth/register', { name: 'Kevin O', email: 'kevin@example.com', password: 'kevin-password' });
  assert.equal((await stranger.get(`/api/me/requests/commission/${id}`)).status, 404);
  const detail = await guest.get(`/api/me/requests/commission/${id}`);
  assert.equal(detail.status, 200);
  assert.equal(detail.body.data.attachments.length, 1);
  const fileUrl = detail.body.data.attachments[0].url;
  assert.equal((await guest.get(fileUrl)).status, 200);
  assert.equal((await stranger.get(fileUrl)).status, 404);
  assert.equal((await client(ctx.base).get(fileUrl)).status, 401);
  assert.equal((await stranger.post(`/api/me/requests/commission/${id}/messages`, { body: 'hi' })).status, 404);

  // 7. Client cannot reach admin routes
  assert.equal((await guest.get('/api/admin/requests')).status, 403);

  // 8. Wrong password / right password for Billy
  assert.equal((await billy.post('/api/auth/login', { email: 'billy@test.dev', password: 'nope-nope' })).status, 401);
  const login = await billy.post('/api/auth/login', { email: 'BILLY@test.dev', password: 'billy-password' });
  assert.equal(login.status, 200);
  assert.equal(login.body.data.user.role, 'admin');

  // 9. Client sends a message → Billy sees it as unread
  await guest.post(`/api/me/requests/commission/${id}/messages`, { body: 'Can it be ready earlier?' });
  let all = await billy.get('/api/admin/requests');
  assert.equal(all.body.data.unread[`commission:${id}`], 1);
  await billy.get(`/api/admin/requests/commission/${id}`); // opening it marks as read
  all = await billy.get('/api/admin/requests');
  assert.equal(all.body.data.unread[`commission:${id}`], undefined);

  // 10. Billy quotes, rejects a bad status, uploads progress, replies
  const bad = await billy.patch(`/api/admin/requests/commission/${id}`, { status: 'confirmed' }); // booking-only status
  assert.equal(bad.status, 400);
  const upd = await billy.patch(`/api/admin/requests/commission/${id}`, { status: 'quoted', quote_amount: 15000, deposit_amount: 7500, admin_notes: 'Use 6B for hair' });
  assert.equal(upd.status, 200);
  assert.equal(upd.body.data.quote_amount, 15000);
  const extra = await billy.patch(`/api/admin/requests/commission/${id}`, { user_id: 'x' });
  assert.equal(extra.status, 400, 'unknown fields are rejected');
  const up = new FormData();
  up.append('kind', 'final');
  up.append('files', tinyJpeg(), 'done.jpg');
  assert.equal((await billy.post(`/api/admin/requests/commission/${id}/attachments`, up)).status, 201);
  await billy.post(`/api/admin/requests/commission/${id}/messages`, { body: 'Yes, I can do that!' });

  const seen = await guest.get(`/api/me/requests/commission/${id}`);
  assert.equal(seen.body.data.request.status, 'quoted');
  assert.equal(seen.body.data.request.quote_amount, 15000);
  assert.equal(seen.body.data.request.admin_notes, undefined);
  assert.equal(seen.body.data.attachments.filter((a) => a.kind === 'final').length, 1);
  assert.equal(seen.body.data.messages.length, 2);

  // 11. Confirming a booking makes its date unavailable; blocked days too
  await billy.patch(`/api/admin/requests/booking/${book.body.data.id}`, { status: 'confirmed', deposit_paid: true });
  await billy.post('/api/admin/blocked-days', { day: inDays(50), note: 'Family trip' });
  const avail = await client(ctx.base).get('/api/availability');
  assert.deepEqual(avail.body.data, [inDays(40), inDays(50)]);

  // 12. Claim by reference + phone (a request made on another device)
  const other = await client(ctx.base).post('/api/commissions', commissionForm({ email: 'kevin@example.com', phone: '+254 700 111 222' }));
  const otherRef = other.body.data.ref;
  assert.equal((await stranger.post('/api/me/claim', { ref: otherRef, phone: '0700 000 000' })).status, 404);
  assert.equal((await stranger.post('/api/me/claim', { ref: otherRef, phone: '0700111222' })).status, 200);
  assert.equal((await stranger.get('/api/me/requests')).body.data.commissions.length, 1);

  // 13. Delete removes the request
  assert.equal((await billy.del(`/api/admin/requests/commission/${id}`)).status, 200);
  assert.equal((await guest.get(`/api/me/requests/commission/${id}`)).status, 404);
  assert.ok(ref);
});

test('gallery: Billy uploads, hides, reorders; public sees only published', { skip }, async () => {
  const billy = client(ctx.base);
  await billy.post('/api/auth/login', { email: 'billy@test.dev', password: 'billy-password' });
  const mk = async (title) => {
    const fd = new FormData();
    fd.append('title', title);
    fd.append('category', 'art');
    fd.append('image', tinyJpeg(), 'p.jpg');
    const r = await billy.post('/api/admin/works', fd);
    assert.equal(r.status, 201, JSON.stringify(r.body));
    return r.body.data;
  };
  const a = await mk('First');
  const b = await mk('Second');
  assert.match(a.image_url, /^\/uploads\/gallery\//);
  assert.equal((await client(ctx.base).get(a.image_url)).status, 200, 'uploaded image is publicly served');

  await billy.post('/api/admin/works/reorder', { ids: [b.id, a.id] });
  await billy.patch(`/api/admin/works/${a.id}`, { published: false });
  const pub = await client(ctx.base).get('/api/gallery');
  assert.deepEqual(pub.body.data.map((w) => w.title), ['Second']);

  await billy.del(`/api/admin/works/${b.id}`);
  assert.equal((await client(ctx.base).get(b.image_url)).status, 404, 'deleted image file is gone');
});

test('logout ends the session', { skip }, async () => {
  const c = client(ctx.base);
  await c.post('/api/auth/login', { email: 'billy@test.dev', password: 'billy-password' });
  assert.equal((await c.get('/api/auth/me')).body.data.user.email, 'billy@test.dev');
  await c.post('/api/auth/logout');
  assert.equal((await c.get('/api/auth/me')).body.data.user, null);
  assert.equal((await c.get('/api/me/requests')).status, 401);
});
