-- StorySpark schema. Run in Supabase SQL Editor (free tier is fine).
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  pen_name text not null,
  handle text unique not null,
  bio text default '',
  avatar_url text,
  plan text not null default 'trial' check (plan in ('trial','free','premium','creator')),
  is_creator boolean not null default false,
  spark_coins int not null default 1000,
  created_at timestamptz not null default now()
);

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete cascade,
  slug text unique not null,
  title text not null,
  hook text not null default '',
  genre text not null check (genre in ('Romance','Campus','Drama','Revenge','Family','Gist','Thriller','Mystery','Horror','Comedy','Fantasy','Sci-Fi','Poetry')),
  status text not null default 'Ongoing' check (status in ('Ongoing','Completed')),
  tags text[] not null default '{}',
  cover_url text,
  content_warning text,
  created_at timestamptz not null default now()
);

create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  number int not null,
  title text not null,
  body text not null,
  image_urls text[] not null default '{}',
  premium boolean not null default false,
  publish_at timestamptz, -- null or past = live; future = scheduled
  created_at timestamptz not null default now(),
  unique (story_id, number)
);

create table if not exists public.likes (
  user_id uuid references public.profiles(id) on delete cascade,
  chapter_id uuid references public.chapters(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, chapter_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.comment_likes (
  user_id uuid references public.profiles(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  primary key (user_id, comment_id)
);

create table if not exists public.follows (
  follower_id uuid references public.profiles(id) on delete cascade,
  following_id uuid references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id)
);

create table if not exists public.bookmarks (
  user_id uuid references public.profiles(id) on delete cascade,
  story_id uuid references public.stories(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, story_id)
);

create table if not exists public.progress (
  user_id uuid references public.profiles(id) on delete cascade,
  story_id uuid references public.stories(id) on delete cascade,
  chapter_number int not null default 1,
  updated_at timestamptz not null default now(),
  primary key (user_id, story_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null,
  title text not null,
  body text not null default '',
  url text not null default '/',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.push_subscriptions (
  endpoint text primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  subscription jsonb not null,
  user_agent text,
  created_at timestamptz not null default now()
);

create table if not exists public.gifts (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid references public.profiles(id) on delete set null,
  creator_id uuid references public.profiles(id) on delete set null,
  story_id uuid references public.stories(id) on delete set null,
  gift_name text not null,
  coins int not null,
  message text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan text not null check (plan in ('premium','creator')),
  provider text, -- e.g. 'paystack' once payments launch
  provider_ref text,
  status text not null default 'trial',
  current_period_end timestamptz,
  created_at timestamptz not null default now()
);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.stories enable row level security;
alter table public.chapters enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.comment_likes enable row level security;
alter table public.follows enable row level security;
alter table public.bookmarks enable row level security;
alter table public.progress enable row level security;
alter table public.notifications enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.gifts enable row level security;
alter table public.subscriptions enable row level security;

-- Public read for catalogue + profiles
create policy "profiles public read" on public.profiles for select using (true);
create policy "stories public read" on public.stories for select using (true);
create policy "chapters public read live" on public.chapters for select
  using (publish_at is null or publish_at <= now()
         or exists (select 1 from public.stories s where s.id = story_id and s.author_id = auth.uid()));
create policy "comments public read" on public.comments for select using (true);
create policy "likes public read" on public.likes for select using (true);
create policy "follows public read" on public.follows for select using (true);
create policy "gifts public read" on public.gifts for select using (true);

-- Owner writes
create policy "own profile" on public.profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "own stories" on public.stories for all using (author_id = auth.uid()) with check (author_id = auth.uid());
create policy "own chapters" on public.chapters for all
  using (exists (select 1 from public.stories s where s.id = story_id and s.author_id = auth.uid()))
  with check (exists (select 1 from public.stories s where s.id = story_id and s.author_id = auth.uid()));
create policy "own likes" on public.likes for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own comments" on public.comments for insert with check (author_id = auth.uid());
create policy "edit own comments" on public.comments for update using (author_id = auth.uid());
create policy "delete own comments" on public.comments for delete using (author_id = auth.uid());
create policy "own comment likes" on public.comment_likes for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own follows" on public.follows for all using (follower_id = auth.uid()) with check (follower_id = auth.uid());
create policy "own bookmarks" on public.bookmarks for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own progress" on public.progress for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own notifications" on public.notifications for select using (user_id = auth.uid());
create policy "mark own notifications read" on public.notifications for update using (user_id = auth.uid());
create policy "own push subs" on public.push_subscriptions for all
  using (user_id = auth.uid() or user_id is null) with check (user_id = auth.uid() or user_id is null);
create policy "send gifts" on public.gifts for insert with check (sender_id = auth.uid());
create policy "own subscriptions" on public.subscriptions for select using (user_id = auth.uid());
-- Note: notifications inserts, gift coin deduction and subscription writes should
-- happen server-side with the service-role key (API routes), never from the browser.
