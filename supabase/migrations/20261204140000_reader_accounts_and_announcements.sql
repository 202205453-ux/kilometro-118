create table public.reader_bookmarks (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  article_slug text not null references public.articles (slug) on update cascade on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, article_slug)
);

create index reader_bookmarks_article_slug_idx on public.reader_bookmarks (article_slug);
alter table public.reader_bookmarks enable row level security;
revoke all on public.reader_bookmarks from public, anon, authenticated, service_role;
grant select, delete on public.reader_bookmarks to authenticated;
grant insert (article_slug) on public.reader_bookmarks to authenticated;
grant select, insert, update, delete on public.reader_bookmarks to service_role;

create policy "read_own_bookmarks" on public.reader_bookmarks for select to authenticated
using (user_id = (select auth.uid()));

create policy "create_own_bookmarks" on public.reader_bookmarks for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (select 1 from public.articles a
    where a.slug = article_slug and a.status = 'published' and a.published_at <= now())
);

create policy "delete_own_bookmarks" on public.reader_bookmarks for delete to authenticated
using (user_id = (select auth.uid()));

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 100),
  message text not null check (char_length(btrim(message)) between 1 and 280),
  placement text not null default 'home' check (placement in ('home', 'article')),
  link_url text check (char_length(link_url) between 1 and 2048),
  link_label text check (char_length(btrim(link_label)) between 1 and 45),
  image_path text,
  image_alt text check (char_length(image_alt) <= 220),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((link_url is null) = (link_label is null)),
  check (image_path is null or coalesce(char_length(btrim(image_alt)), 0) > 0)
);

create index announcements_active_placement_idx on public.announcements (placement, updated_at desc)
where is_active;

create trigger announcements_set_updated_at before update on public.announcements
for each row execute function public.set_updated_at();

alter table public.announcements enable row level security;
revoke all on public.announcements from public, anon, authenticated, service_role;
grant select on public.announcements to anon, authenticated;
grant insert, update, delete on public.announcements to authenticated;
grant select, insert, update, delete on public.announcements to service_role;

create policy "read_active_announcements" on public.announcements for select to anon, authenticated
using (is_active);

create policy "editor_manage_announcements" on public.announcements for all to authenticated
using (
  (select auth.uid()) in (select user_id from public.editorial_profiles where role in ('admin', 'editor'))
)
with check (
  (select auth.uid()) in (select user_id from public.editorial_profiles where role in ('admin', 'editor'))
);
