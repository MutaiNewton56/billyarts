# server/: billyarts API

Express 5 + PostgreSQL. Everything is under `/api`.

```
server/
├── src/
│   ├── server.js            start-up (checks the database, then listens)
│   ├── app.js               middleware, routes, serving the built client in production
│   ├── config/              env.js (checked .env), db.js (Postgres pool), paths.js (upload folders)
│   ├── db/
│   │   ├── migrate.js       runs migrations in order, records them in schema_migrations
│   │   └── migrations/      001_initial_schema.sql, …  (add new numbered files, never edit old ones)
│   ├── routes/              URL → middleware → controller (index.js lists them all)
│   ├── controllers/         read the request, call services, send JSON
│   ├── services/            all SQL and file storage lives here
│   ├── validators/          zod schemas for every input
│   ├── middleware/          auth (cookie session), validate, upload, rateLimit, error handler
│   └── utils/               AppError, tokens, ref numbers, dates, phone numbers
├── scripts/                 migrate, seed, create-admin, reset-password, secret
├── tests/                   API tests (node:test)
└── uploads/                 photos (created automatically, not in git)
```

## API

| Method & path | Who | Purpose |
| --- | --- | --- |
| `GET /api/health` | anyone | Health check |
| `GET /api/gallery` | anyone | Published portfolio |
| `GET /api/availability` | anyone | Days that can't be booked (`["2026-12-24", …]`) |
| `POST /api/commissions` | anyone | Submit a drawing request (multipart, up to 6 `references` photos) |
| `POST /api/bookings` | anyone | Submit a photography booking (JSON) |
| `POST /api/auth/register` · `/login` · `/logout` | anyone | Accounts (session cookie) |
| `GET /api/auth/me` | anyone | Current user or `null` |
| `GET /api/me/requests` | client | My requests |
| `GET /api/me/requests/:type/:id` | client (owner) | Detail + photos + messages |
| `POST /api/me/requests/:type/:id/messages` | client (owner) | Message Billy |
| `POST /api/me/claim` | client | Attach a request by reference + phone |
| `GET /api/files/:id` | owner or Billy | A private photo |
| `/api/admin/*` | Billy | Requests (list, detail, update, delete, photos, messages), blocked days, gallery |

Responses are `{ success: true, data }` or `{ success: false, message, errors? }` (`errors` maps field → message).

## Security in brief

- Passwords are bcrypt-hashed; sessions are a signed JWT in an **httpOnly, SameSite** cookie.
- Every input is validated with zod; unknown fields in admin updates are rejected.
- Prices are computed on the server from `@billyarts/shared/pricing.js`.
- Clients only ever see their own requests; private notes and claim tokens are never sent to them.
- Private photos are served only through `/api/files/:id` after an ownership check.
- Login, register and submit endpoints are rate-limited; helmet sets secure headers.

## Tests

The tests create tables in a **throwaway** database and wipe it each run:

```bash
createdb billy_test     # or create an empty database in Supabase/Neon
TEST_DATABASE_URL=postgres://localhost/billy_test npm test -w server
```

## Database changes

Add `src/db/migrations/002_what_changed.sql`, then run `npm run db:migrate`. If you add a status,
update `shared/statuses.js` and the CHECK constraint in the same migration.
