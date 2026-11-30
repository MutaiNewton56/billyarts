-- billyarts: initial schema
-- Applied by `npm run db:migrate`. Never edit a migration that has run;
-- add a new numbered file instead (002_..., 003_...).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Users: clients and admins (Billy). Passwords are bcrypt hashes.
-- ---------------------------------------------------------------------
create table users (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  email         text not null,
  password_hash text not null,
  name          text not null,
  phone         text,
  role          text not null default 'client' check (role in ('client', 'admin'))
);
create unique index users_email_key on users (lower(email));

-- ---------------------------------------------------------------------
-- Commissions (artwork requests)
-- ---------------------------------------------------------------------
create table commissions (
  id               uuid primary key default gen_random_uuid(),
  ref              text unique not null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  user_id          uuid references users (id) on delete set null,
  claim_token_hash text,
  status           text not null default 'new'
                   check (status in ('new','quoted','deposit_paid','in_progress','ready','delivered','cancelled')),
  -- the brief
  style            text not null,
  size             text not null,
  subjects         int  not null default 1 check (subjects between 1 and 20),
  description      text not null,
  occasion         text,
  needed_by        date not null,
  delivery         text not null,
  address          text,
  framing          boolean not null default false,
  budget           text,
  estimate         numeric(12,2),
  -- the client
  name             text not null,
  email            text not null,
  phone            text not null,
  contact_pref     text,
  -- Billy's side
  quote_amount     numeric(12,2),
  deposit_amount   numeric(12,2),
  deposit_paid     boolean not null default false,
  paid_in_full     boolean not null default false,
  admin_notes      text
);
create index commissions_user_idx on commissions (user_id);

-- ---------------------------------------------------------------------
-- Photography bookings
-- ---------------------------------------------------------------------
create table bookings (
  id               uuid primary key default gen_random_uuid(),
  ref              text unique not null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  user_id          uuid references users (id) on delete set null,
  claim_token_hash text,
  status           text not null default 'new'
                   check (status in ('new','quoted','confirmed','shot','delivered','cancelled')),
  package          text,
  estimate         numeric(12,2),
  event_type       text not null,
  event_name       text,
  event_date       date not null,
  start_time       time not null,
  hours            int  not null check (hours between 1 and 24),
  guests           text,
  venue            text not null,
  town             text not null,
  extras           text[] not null default '{}',
  notes            text,
  name             text not null,
  organisation     text,
  email            text not null,
  phone            text not null,
  heard            text,
  quote_amount     numeric(12,2),
  deposit_amount   numeric(12,2),
  deposit_paid     boolean not null default false,
  paid_in_full     boolean not null default false,
  gallery_url      text,
  admin_notes      text
);
create index bookings_user_idx on bookings (user_id);
create index bookings_date_idx on bookings (event_date);

-- keep updated_at fresh
create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
create trigger commissions_touch before update on commissions for each row execute function touch_updated_at();
create trigger bookings_touch    before update on bookings    for each row execute function touch_updated_at();

-- ---------------------------------------------------------------------
-- Files attached to a request (client references, Billy's progress/final)
-- `path` is relative to the server's UPLOAD_DIR.
-- ---------------------------------------------------------------------
create table attachments (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  request_type text not null check (request_type in ('commission', 'booking')),
  request_id   uuid not null,
  kind         text not null check (kind in ('reference', 'progress', 'final')),
  path         text not null,
  file_name    text,
  mime_type    text,
  size_bytes   int
);
create index attachments_req_idx on attachments (request_type, request_id);

-- ---------------------------------------------------------------------
-- Messages between Billy and a client, per request
-- ---------------------------------------------------------------------
create table messages (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  request_type text not null check (request_type in ('commission', 'booking')),
  request_id   uuid not null,
  sender       text not null check (sender in ('billy', 'client')),
  body         text not null check (length(body) between 1 and 4000),
  read_at      timestamptz
);
create index messages_req_idx on messages (request_type, request_id, created_at);

-- ---------------------------------------------------------------------
-- Portfolio shown on the home page
-- ---------------------------------------------------------------------
create table works (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title      text not null,
  category   text not null check (category in ('art', 'photo')),
  medium     text,
  image_url  text not null,
  thumb_url  text not null,
  file_path  text,            -- set when the image was uploaded (so it can be deleted)
  sort       int  not null default 0,
  published  boolean not null default true
);

-- ---------------------------------------------------------------------
-- Days Billy is unavailable for bookings
-- ---------------------------------------------------------------------
create table blocked_dates (
  day  date primary key,
  note text
);
