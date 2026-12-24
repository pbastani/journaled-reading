create table if not exists profiles (
  user_id text primary key,
  display_name text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists verses (
  id text primary key,
  book integer not null,
  chapter integer not null,
  verse integer not null,
  book_title text not null,
  chapter_title text not null,
  body text not null
);

create index if not exists verses_place_idx on verses (book, chapter, verse);

create table if not exists reading_progress (
  user_id text primary key,
  verse_id text not null references verses (id),
  updated_at timestamptz not null default now()
);

create table if not exists journal_entries (
  id text primary key,
  user_id text not null,
  verse_id text not null references verses (id),
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists journal_entries_user_idx on journal_entries (user_id, created_at desc);

create table if not exists highlights (
  user_id text not null,
  verse_id text not null references verses (id),
  created_at timestamptz not null default now(),
  primary key (user_id, verse_id)
);

create table if not exists bookmarks (
  user_id text not null,
  verse_id text not null references verses (id),
  created_at timestamptz not null default now(),
  primary key (user_id, verse_id)
);
