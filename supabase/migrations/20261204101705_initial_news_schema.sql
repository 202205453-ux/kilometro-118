-- Pulso UMSS: esquema inicial para noticias y ediciones editoriales.
-- El PDF Kilómetro 118 se usa como referencia de estructura; esta migración
-- no carga ni publica el contenido del documento.

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.editorial_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  role text not null check (role in ('admin', 'editor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.authors (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  biography text,
  avatar_path text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.editions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  issue_number integer check (issue_number is null or issue_number > 0),
  subtitle text,
  locality text,
  issue_date date,
  page_count integer not null default 1 check (page_count > 0),
  cover_image_path text,
  cover_image_alt text,
  editorial_credits jsonb not null default '[]'::jsonb
    check (jsonb_typeof(editorial_credits) = 'array'),
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id) on delete set null,
  title text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  subtitle text,
  excerpt text not null,
  content jsonb not null default '[]'::jsonb
    check (jsonb_typeof(content) = 'array'),
  format text not null default 'news'
    check (format in ('news', 'editorial', 'chronicle', 'reportage', 'interview', 'guide', 'profile', 'review')),
  language text not null default 'es'
    check (language in ('es', 'qu')),
  cover_image_path text,
  cover_image_alt text,
  cover_caption text,
  cover_credit text,
  status text not null default 'draft'
    check (status in ('draft', 'review', 'published', 'archived')),
  is_featured boolean not null default false,
  published_at timestamptz,
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.article_authors (
  article_id uuid not null references public.articles (id) on delete cascade,
  author_id uuid not null references public.authors (id) on delete restrict,
  author_order smallint not null default 0,
  contribution text,
  primary key (article_id, author_id)
);

create table public.edition_articles (
  edition_id uuid not null references public.editions (id) on delete cascade,
  article_id uuid not null references public.articles (id) on delete cascade,
  page_start integer not null check (page_start > 0),
  page_end integer not null check (page_end >= page_start),
  display_order smallint not null default 0,
  is_cover_story boolean not null default false,
  primary key (edition_id, article_id),
  unique (edition_id, page_start, display_order)
);

create table public.article_media (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles (id) on delete cascade,
  storage_path text not null,
  alt_text text not null,
  caption text,
  credit_line text,
  display_order smallint not null default 0,
  created_at timestamptz not null default now(),
  unique (article_id, display_order)
);

create index articles_published_at_idx
  on public.articles (published_at desc)
  where status = 'published';
create index articles_category_published_idx
  on public.articles (category_id, published_at desc)
  where status = 'published';
create index articles_featured_idx
  on public.articles (published_at desc)
  where is_featured and status = 'published';
create index editions_published_at_idx
  on public.editions (published_at desc)
  where status = 'published';
create index article_media_article_order_idx
  on public.article_media (article_id, display_order);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated, service_role;

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();
create trigger editorial_profiles_set_updated_at
  before update on public.editorial_profiles
  for each row execute function public.set_updated_at();
create trigger authors_set_updated_at
  before update on public.authors
  for each row execute function public.set_updated_at();
create trigger editions_set_updated_at
  before update on public.editions
  for each row execute function public.set_updated_at();
create trigger articles_set_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

alter table public.categories enable row level security;
alter table public.editorial_profiles enable row level security;
alter table public.authors enable row level security;
alter table public.editions enable row level security;
alter table public.articles enable row level security;
alter table public.article_authors enable row level security;
alter table public.edition_articles enable row level security;
alter table public.article_media enable row level security;

-- Grants and RLS work together: grants expose only the operations needed by
-- each role; policies then control which rows those roles can access.
revoke all on table
  public.categories,
  public.editorial_profiles,
  public.authors,
  public.editions,
  public.articles,
  public.article_authors,
  public.edition_articles,
  public.article_media
from public, anon, authenticated, service_role;

grant select on table
  public.categories,
  public.authors,
  public.editions,
  public.articles,
  public.article_authors,
  public.edition_articles,
  public.article_media
to anon, authenticated;

grant select on table public.editorial_profiles to authenticated;

grant insert, update, delete on table
  public.categories,
  public.authors,
  public.editions,
  public.article_authors,
  public.edition_articles,
  public.article_media
to authenticated;

grant delete on table public.articles to authenticated;
grant insert (
  category_id, title, slug, subtitle, excerpt, content, format, language,
  cover_image_path, cover_image_alt, cover_caption, cover_credit,
  status, is_featured, published_at
) on public.articles to authenticated;
grant update (
  category_id, title, slug, subtitle, excerpt, content, format, language,
  cover_image_path, cover_image_alt, cover_caption, cover_credit,
  status, is_featured, published_at, updated_at
) on public.articles to authenticated;

grant select, insert, update, delete on table
  public.categories,
  public.editorial_profiles,
  public.authors,
  public.editions,
  public.articles,
  public.article_authors,
  public.edition_articles,
  public.article_media
to service_role;

-- A profile row is provisioned by an administrator after the editor signs in.
-- App users can read their own role but cannot grant themselves access.
create policy "editorial_profiles_read_self"
  on public.editorial_profiles for select to authenticated
  using (user_id = (select auth.uid()));

create policy "categories_public_read_active"
  on public.categories for select to anon
  using (is_active);
create policy "categories_authenticated_read"
  on public.categories for select to authenticated
  using (
    is_active or exists (
      select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor')
    )
  );
create policy "categories_editor_insert"
  on public.categories for insert to authenticated
  with check (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );
create policy "categories_editor_update"
  on public.categories for update to authenticated
  using (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  )
  with check (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );
create policy "categories_editor_delete"
  on public.categories for delete to authenticated
  using (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );

create policy "authors_public_read_active"
  on public.authors for select to anon
  using (is_active);
create policy "authors_authenticated_read"
  on public.authors for select to authenticated
  using (
    is_active or exists (
      select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor')
    )
  );
create policy "authors_editor_insert"
  on public.authors for insert to authenticated
  with check (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );
create policy "authors_editor_update"
  on public.authors for update to authenticated
  using (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  )
  with check (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );
create policy "authors_editor_delete"
  on public.authors for delete to authenticated
  using (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );

create policy "editions_public_read_published"
  on public.editions for select to anon
  using (status = 'published' and published_at <= pg_catalog.now());
create policy "editions_authenticated_read"
  on public.editions for select to authenticated
  using (
    (status = 'published' and published_at <= pg_catalog.now()) or exists (
      select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor')
    )
  );
create policy "editions_editor_insert"
  on public.editions for insert to authenticated
  with check (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );
create policy "editions_editor_update"
  on public.editions for update to authenticated
  using (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  )
  with check (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );
create policy "editions_editor_delete"
  on public.editions for delete to authenticated
  using (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );

create policy "articles_public_read_published"
  on public.articles for select to anon
  using (status = 'published' and published_at <= pg_catalog.now());
create policy "articles_authenticated_read"
  on public.articles for select to authenticated
  using (
    (status = 'published' and published_at <= pg_catalog.now()) or exists (
      select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor')
    )
  );
create policy "articles_editor_insert"
  on public.articles for insert to authenticated
  with check (
    created_by = (select auth.uid()) and exists (
      select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor')
    )
  );
create policy "articles_editor_update"
  on public.articles for update to authenticated
  using (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  )
  with check (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );
create policy "articles_editor_delete"
  on public.articles for delete to authenticated
  using (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );

create policy "article_authors_read_visible_articles"
  on public.article_authors for select to anon, authenticated
  using (exists (select 1 from public.articles a where a.id = article_id));
create policy "article_authors_editor_insert"
  on public.article_authors for insert to authenticated
  with check (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );
create policy "article_authors_editor_update"
  on public.article_authors for update to authenticated
  using (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  )
  with check (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );
create policy "article_authors_editor_delete"
  on public.article_authors for delete to authenticated
  using (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );

create policy "edition_articles_read_visible_content"
  on public.edition_articles for select to anon, authenticated
  using (
    exists (select 1 from public.editions e where e.id = edition_id)
    and exists (select 1 from public.articles a where a.id = article_id)
  );
create policy "edition_articles_editor_insert"
  on public.edition_articles for insert to authenticated
  with check (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );
create policy "edition_articles_editor_update"
  on public.edition_articles for update to authenticated
  using (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  )
  with check (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );
create policy "edition_articles_editor_delete"
  on public.edition_articles for delete to authenticated
  using (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );

create policy "article_media_read_visible_articles"
  on public.article_media for select to anon, authenticated
  using (exists (select 1 from public.articles a where a.id = article_id));
create policy "article_media_editor_insert"
  on public.article_media for insert to authenticated
  with check (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );
create policy "article_media_editor_update"
  on public.article_media for update to authenticated
  using (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  )
  with check (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );
create policy "article_media_editor_delete"
  on public.article_media for delete to authenticated
  using (
    exists (select 1 from public.editorial_profiles ep
      where ep.user_id = (select auth.uid()) and ep.role in ('admin', 'editor'))
  );

insert into public.categories (name, slug, sort_order)
values
  ('Campus', 'campus', 1),
  ('Investigación', 'investigacion', 2),
  ('Cultura', 'cultura', 3),
  ('Comunidad', 'comunidad', 4),
  ('Deportes', 'deportes', 5),
  ('Convocatorias', 'convocatorias', 6)
on conflict (slug) do nothing;

comment on table public.editions is
  'Publicaciones completas con número, fecha, localidad, portada y créditos editoriales.';
comment on table public.edition_articles is
  'Ordena los artículos dentro de una edición y permite varios artículos en la misma página.';
comment on table public.article_media is
  'Fotografías asociadas a artículos, con texto alternativo, pie y crédito.';
comment on column public.articles.content is
  'Arreglo JSON de bloques editoriales; admite párrafos, subtítulos, citas y listas.';
comment on table public.editorial_profiles is
  'Roles editoriales asignados manualmente por un administrador; el usuario no puede cambiar su propio rol.';
