alter table verses add column if not exists work text not null default 'vasishtha';
alter table verses add column if not exists work_title text not null default 'Yoga Vasishtha';

create table if not exists reading_places (
  user_id text not null,
  work text not null,
  verse_id text not null references verses (id),
  updated_at timestamptz not null default now(),
  primary key (user_id, work)
);
