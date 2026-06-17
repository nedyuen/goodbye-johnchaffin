-- =============================================================
-- Farewell, John! — Supabase setup
-- Run this in the Supabase SQL editor (Project > SQL Editor)
-- =============================================================

-- ------------------------------------------------------------
-- 1. TABLES
-- ------------------------------------------------------------

create table if not exists questions (
  id              uuid primary key default gen_random_uuid(),
  question_text   text not null,
  is_active       boolean not null default true
);

create table if not exists messages (
  id                   uuid primary key default gen_random_uuid(),
  name                 text not null,
  team_relationship    text,
  message              text,
  fun_question_id      uuid references questions(id),
  fun_question_answer  text,
  is_private           boolean not null default false,
  heart_count          integer not null default 0,
  applause_count       integer not null default 0,
  laugh_count          integer not null default 0,
  created_at           timestamptz not null default now(),
  -- at least one of message or fun_question_answer must be non-empty
  constraint messages_content_check check (
    (message is not null and trim(message) <> '')
    or
    (fun_question_answer is not null and trim(fun_question_answer) <> '')
  )
);

create table if not exists photos (
  id              uuid primary key default gen_random_uuid(),
  uploader_name   text not null,
  image_url       text not null,
  caption         text,
  created_at      timestamptz not null default now()
);

create table if not exists site_config (
  key   text primary key,
  value text
);

-- Seed the collection deadline (update date as needed)
insert into site_config (key, value)
values ('collection_deadline', '2026-07-18')
on conflict (key) do nothing;

-- ------------------------------------------------------------
-- 2. PUBLIC-SAFE VIEW
-- display_name mirrors name for public messages;
-- private rows get name replaced with 'Someone' for extra anonymity.
-- ------------------------------------------------------------

create or replace view messages_public_feed as
select
  m.id,
  m.is_private,
  m.created_at,
  m.heart_count,
  m.applause_count,
  m.laugh_count,
  case when m.is_private then 'Someone'   else m.name             end as display_name,
  case when m.is_private then null        else m.team_relationship end as team_relationship,
  case when m.is_private then null        else m.message           end as message,
  case when m.is_private then null        else m.fun_question_id   end as fun_question_id,
  case when m.is_private then null        else m.fun_question_answer end as fun_question_answer,
  case when m.is_private then null        else q.question_text     end as fun_question_text
from messages m
left join questions q on q.id = m.fun_question_id;

-- ------------------------------------------------------------
-- 3. STORAGE BUCKET
-- ------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('memory-wall-photos', 'memory-wall-photos', true)
on conflict (id) do nothing;

-- ------------------------------------------------------------
-- 4. ROW LEVEL SECURITY
-- ------------------------------------------------------------

alter table questions    enable row level security;
alter table messages     enable row level security;
alter table photos       enable row level security;
alter table site_config  enable row level security;

-- questions: anyone can read active questions
create policy "questions_select_active"
  on questions for select
  using (is_active = true);

-- messages: anyone can insert
create policy "messages_insert_anon"
  on messages for insert
  with check (true);

-- messages: anon can only SELECT non-private rows
-- (the view handles the full feed; direct table access is restricted)
create policy "messages_select_public"
  on messages for select
  using (is_private = false);

-- photos: anyone can insert and select
create policy "photos_insert_anon"
  on photos for insert
  with check (true);

create policy "photos_select_anon"
  on photos for select
  using (true);

-- site_config: anyone can read
create policy "site_config_select_anon"
  on site_config for select
  using (true);

-- storage: anon can upload and view photos in the bucket
create policy "storage_insert_anon"
  on storage.objects for insert
  with check (bucket_id = 'memory-wall-photos');

create policy "storage_select_anon"
  on storage.objects for select
  using (bucket_id = 'memory-wall-photos');

-- ------------------------------------------------------------
-- 5. REACTION FUNCTION (security definer — bypasses RLS for update)
-- ------------------------------------------------------------

create or replace function increment_reaction(
  p_message_id uuid,
  p_reaction   text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_reaction = 'heart' then
    update messages set heart_count = heart_count + 1 where id = p_message_id;
  elsif p_reaction = 'applause' then
    update messages set applause_count = applause_count + 1 where id = p_message_id;
  elsif p_reaction = 'laugh' then
    update messages set laugh_count = laugh_count + 1 where id = p_message_id;
  else
    raise exception 'Unknown reaction: %', p_reaction;
  end if;
end;
$$;

-- Grant execute to anon so the frontend RPC call works
grant execute on function increment_reaction(uuid, text) to anon;

-- ------------------------------------------------------------
-- 6. SEED QUESTIONS
-- ------------------------------------------------------------

insert into questions (question_text) values
  ('What was your first impression of John?'),
  ('What''s the most memorable thing you''ve done with John?'),
  ('Describe John in one word.'),
  ('What''s the thing you''ll miss most about John?'),
  ('What''s a piece of advice John gave you that stuck?'),
  ('What''s John''s most-used phrase or catchphrase?'),
  ('If John had a theme song, what would it be?'),
  ('What''s something John is really good at that people might not know?'),
  ('Describe John using only emojis.'),
  ('What''s the funniest moment you''ve shared with John?'),
  ('What will the team be like without John?'),
  ('If you had to give John a superhero name, what would it be?'),
  ('What''s one thing you learned from working with John?'),
  ('Where do you picture John five years from now?'),
  ('What''s your favorite John story (the one you''d tell at a dinner party)?')
on conflict do nothing;
