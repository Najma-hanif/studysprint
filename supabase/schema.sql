-- StudySprint schema (docs/prd.md §6). Run once in Supabase → SQL Editor.

create table decks (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 95),
  created_at timestamptz not null default now()
);
create unique index decks_name_lower_key on decks (lower(name));

create table cards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references decks(id) on delete cascade,
  front text not null check (char_length(front) between 1 and 200),
  back text not null check (char_length(back) between 1 and 200),
  box int not null default 1 check (box between 1 and 5),
  created_at timestamptz not null default now()
);

-- Stretch goal: "delete" a deck = soft delete. Inactive decks are hidden everywhere.
alter table decks add column is_active boolean not null default true;

-- Lock both tables: no browser access. Only the server (secret key) can read and write.
alter table decks enable row level security;
alter table cards enable row level security;
