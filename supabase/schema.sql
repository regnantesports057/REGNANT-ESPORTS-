-- REGNANT ESPORTS only. Run in a BRAND-NEW Supabase project.
create extension if not exists pgcrypto;

create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin','owner')),
  created_at timestamptz not null default now()
);
create or replace function public.is_rgt_admin()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.admin_profiles where user_id=auth.uid()) $$;

create table if not exists public.tournaments (
 id uuid primary key default gen_random_uuid(), title text not null, game text, event_date date,
 description text, poster_path text, published boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.tournament_results (
 id uuid primary key default gen_random_uuid(),
 tournament_id uuid not null references public.tournaments(id) on delete cascade,
 title text, description text, image_paths text[] not null default '{}',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.social_links (
 id uuid primary key default gen_random_uuid(), platform text not null unique,
 url text not null default '', enabled boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.management_profiles (
 id uuid primary key default gen_random_uuid(), name text not null, ign text, designation text,
 description text, photo_path text, instagram_url text, email text,
 display_order integer not null default 0, published boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.roster_players (
 id uuid primary key default gen_random_uuid(), name text not null, ign text, role text,
 team_name text, photo_path text, instagram_url text,
 display_order integer not null default 0, published boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.updates (
 id uuid primary key default gen_random_uuid(), title text not null, description text not null,
 publication_date date not null default current_date, image_path text,
 published boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.site_settings (
 id integer primary key default 1 check (id=1), about_text text not null default '',
 contact_email text not null default '', contact_text text not null default '',
 updated_at timestamptz not null default now()
);
insert into public.site_settings(id) values(1) on conflict(id) do nothing;
insert into public.social_links(platform,url) values
 ('Instagram','https://instagram.com/'),('YouTube','https://youtube.com/'),
 ('Discord','https://discord.com/'),('WhatsApp','https://whatsapp.com/'),
 ('Twitter / X','https://x.com/'),('Facebook','https://facebook.com/')
on conflict(platform) do nothing;

create index if not exists tournament_results_tournament_idx on public.tournament_results(tournament_id);
create index if not exists tournaments_published_idx on public.tournaments(published);
create index if not exists updates_published_date_idx on public.updates(published,publication_date desc);
create index if not exists roster_order_idx on public.roster_players(display_order);
create index if not exists management_order_idx on public.management_profiles(display_order);

alter table public.admin_profiles enable row level security;
alter table public.tournaments enable row level security;
alter table public.tournament_results enable row level security;
alter table public.social_links enable row level security;
alter table public.management_profiles enable row level security;
alter table public.roster_players enable row level security;
alter table public.updates enable row level security;
alter table public.site_settings enable row level security;

-- Only an authenticated user whose UUID is in admin_profiles can manage content.
create policy "admins manage admin profiles" on public.admin_profiles for all to authenticated
using (public.is_rgt_admin()) with check (public.is_rgt_admin());
create policy "public read published tournaments" on public.tournaments for select to anon,authenticated using (published or public.is_rgt_admin());
create policy "admins manage tournaments" on public.tournaments for all to authenticated using(public.is_rgt_admin()) with check(public.is_rgt_admin());
create policy "public read results for published tournaments" on public.tournament_results for select to anon,authenticated
using (exists(select 1 from public.tournaments t where t.id=tournament_id and t.published) or public.is_rgt_admin());
create policy "admins manage results" on public.tournament_results for all to authenticated using(public.is_rgt_admin()) with check(public.is_rgt_admin());
create policy "public read socials" on public.social_links for select to anon,authenticated using(enabled or public.is_rgt_admin());
create policy "admins manage socials" on public.social_links for all to authenticated using(public.is_rgt_admin()) with check(public.is_rgt_admin());
create policy "public read management" on public.management_profiles for select to anon,authenticated using(published or public.is_rgt_admin());
create policy "admins manage management" on public.management_profiles for all to authenticated using(public.is_rgt_admin()) with check(public.is_rgt_admin());
create policy "public read roster" on public.roster_players for select to anon,authenticated using(published or public.is_rgt_admin());
create policy "admins manage roster" on public.roster_players for all to authenticated using(public.is_rgt_admin()) with check(public.is_rgt_admin());
create policy "public read updates" on public.updates for select to anon,authenticated using(published or public.is_rgt_admin());
create policy "admins manage updates" on public.updates for all to authenticated using(public.is_rgt_admin()) with check(public.is_rgt_admin());
create policy "public read site settings" on public.site_settings for select to anon,authenticated using(true);
create policy "admins manage site settings" on public.site_settings for all to authenticated using(public.is_rgt_admin()) with check(public.is_rgt_admin());

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('rgt-media','rgt-media',true,12582912,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict(id) do nothing;
create policy "public read RGT media" on storage.objects for select to anon,authenticated using(bucket_id='rgt-media');
create policy "RGT admins upload media" on storage.objects for insert to authenticated
with check(bucket_id='rgt-media' and public.is_rgt_admin());
create policy "RGT admins update media" on storage.objects for update to authenticated
using(bucket_id='rgt-media' and public.is_rgt_admin()) with check(bucket_id='rgt-media' and public.is_rgt_admin());
create policy "RGT admins delete media" on storage.objects for delete to authenticated
using(bucket_id='rgt-media' and public.is_rgt_admin());

-- Create an Auth user in Supabase Dashboard > Authentication > Users.
-- Then replace USER_UUID below with that user's UUID and run:
-- insert into public.admin_profiles(user_id,role) values('USER_UUID','owner');
