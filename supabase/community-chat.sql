-- supabase/community-chat.sql
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- Creates the community chat table. Visitors can READ messages; only the
-- portfolio's server route (using the secret key) can WRITE, so spam and
-- bad-word filtering can't be bypassed.

create table if not exists public.chat_messages (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  nickname    text not null check (char_length(nickname) between 2 and 20),
  avatar_seed text not null check (char_length(avatar_seed) between 1 and 40),
  body        text not null check (char_length(body) between 1 and 280),
  city        text check (city is null or char_length(city) <= 60),
  country     text check (country is null or char_length(country) <= 2),
  device      text check (device in ('mobile', 'desktop'))
);

create index if not exists chat_messages_created_at_idx
  on public.chat_messages (created_at desc);

alter table public.chat_messages enable row level security;

drop policy if exists "Anyone can read chat messages" on public.chat_messages;
create policy "Anyone can read chat messages"
  on public.chat_messages for select
  to anon, authenticated
  using (true);

-- No insert/update/delete policies on purpose: writes only via the server.

-- Push new messages to open chats in real time
alter publication supabase_realtime add table public.chat_messages;
