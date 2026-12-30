-- Supabase SQL Editor'de baver.karakoc2126@gmail.com ifadesini kendi yönetici e-postanızla değiştirin.
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Genel Tarih',
  summary text,
  content text not null,
  video_url text,
  created_at timestamptz not null default now()
);

alter table public.posts enable row level security;

create policy "Public can read posts" on public.posts
for select to anon, authenticated using (true);

create policy "Only site admin can publish posts" on public.posts
for insert to authenticated
with check ((auth.jwt() ->> 'email') = 'baver.karakoc2126@gmail.com');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', true, 524288000, array['video/mp4','video/webm','video/quicktime','video/x-m4v'])
on conflict (id) do nothing;

create policy "Public can view videos" on storage.objects
for select to anon, authenticated using (bucket_id = 'videos');

create policy "Only site admin can upload videos" on storage.objects
for insert to authenticated
with check (bucket_id = 'videos' and (auth.jwt() ->> 'email') = 'baver.karakoc2126@gmail.com');