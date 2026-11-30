# billyarts

Website, client accounts and studio dashboard for **billyarts**, the studio of Billy Rotich,
realism artist and photographer in Nairobi.

| Folder | What it is |
| --- | --- |
| `client/` | The website and dashboard: React 19, React Router, Vite, Tailwind |
| `server/` | The API: Express 5, PostgreSQL, email + password accounts, photo uploads |
| `shared/` | Prices, statuses and form options used by **both** sides |

## First-time setup

You need **Node.js 20+** and a **PostgreSQL** database (local, or free on Supabase or Neon).

```bash
npm install                                   # installs client, server and shared

cp server/.env.example server/.env            # then edit server/.env:
#   DATABASE_URL=postgres://…                 your database
#   JWT_SECRET=…                              paste the output of: npm run secret -w server

npm run db:migrate                            # creates the tables
npm run db:seed                               # adds Billy's starting gallery
npm run create-admin -- --email billyjordan94@gmail.com --password "choose-a-strong-one"

npm run dev                                   # website on :5173, API on :5000
```

Open http://localhost:5173. Billy signs in at **/login** and lands in **/studio**.

## Everyday commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Run client + server with live reload |
| `npm run build` | Build the website into `client/dist/` |
| `npm start` | Production: the server serves the API **and** the built website |
| `npm test` | API tests (needs `TEST_DATABASE_URL`, see `server/README.md`) |
| `npm run db:migrate` | Apply new database changes |
| `npm run create-admin -- --email … --password …` | Create Billy's login or reset it |
| `npm run reset-password -w server -- --email … --password …` | Reset a client's password |

## How it fits together

```
Browser (client/)                     Server (server/)                    PostgreSQL
─────────────────                     ────────────────                    ──────────
React pages ── axios /api/* ──────▶  routes → validators (zod)            users
                                       → controllers → services ──────▶    commissions
                 cookie: billy_session    (auth: JWT in httpOnly cookie)    bookings
                                                                           attachments
<img src="/uploads/gallery/…"> ◀────  public gallery images (disk)         messages
<img src="/api/files/:id">     ◀────  private photos (owner or Billy only) works, blocked_dates
```

- **Prices are calculated by the server** from `shared/pricing.js`, so a client can't change them.
- **Clients don't need an account to send a request.** After sending, they can create one; the request is
  linked automatically (or later with its reference + phone number).
- **Billy's dashboard** (`/studio`): Today, Commissions, Bookings, Calendar, Gallery. Quotes are pre-filled
  from the price list and sent to the client on WhatsApp in one tap.

## Where to change things

| To change… | Edit |
| --- | --- |
| **Prices**, packages, add-ons, deposit % | `shared/pricing.js` |
| Form choices (sizes, styles, event types…) | `shared/form-options.js` |
| Status names and the hints clients see | `shared/statuses.js` |
| Phone, WhatsApp, email, Instagram, M-Pesa | `client/src/config/site.js` |
| WhatsApp message wording | `client/src/pages/studio/whatsapp.js` |
| Colours & fonts | `client/src/styles/tokens.css` (+ `@theme` in `client/src/index.css`) |
| Gallery pieces | the **Gallery** tab in `/studio` (no code) |
| Database tables | add a new file in `server/src/db/migrations/` then `npm run db:migrate` |

More detail: [`client/README.md`](client/README.md) · [`server/README.md`](server/README.md)

## Deploying (one server)

1. Create a PostgreSQL database (Supabase / Neon / Render). Set `DATABASE_SSL=true` if the host requires it.
2. On the host (Render, Railway, a VPS…): build command `npm install && npm run build`, start command `npm start`.
3. Environment variables: everything in `server/.env.example`, with `NODE_ENV=production` and `CLIENT_URL=https://your-domain`.
4. Run `npm run db:migrate` and `npm run create-admin …` once.
5. Uploaded photos are stored in `server/uploads/`. Use a host with a persistent disk, and back it up.
