-- Phase 1: authentication, page CRUD, Markdown wiki links and backlink index.
create extension if not exists pg_trgm;

create table public.pages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  slug text not null check (char_length(slug) between 1 and 200),
  kind text not null default '通常ページ',
  icon text,
  body text not null default '',
  -- Reserved for phase 2 custom fields. Keeping data on the page makes field additions migration-free.
  properties jsonb not null default '{}'::jsonb,
  is_favorite boolean not null default false,
  search_vector tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(body, '')), 'B')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, slug)
);

create table public.page_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source_page_id uuid not null references public.pages(id) on delete cascade,
  target_page_id uuid references public.pages(id) on delete set null,
  target_title text not null,
  created_at timestamptz not null default now(),
  unique (source_page_id, target_title)
);

create index pages_user_updated_idx on public.pages(user_id, updated_at desc);
create index pages_search_idx on public.pages using gin(search_vector);
create index pages_title_trgm_idx on public.pages using gin(title gin_trgm_ops);
create index page_links_target_idx on public.page_links(user_id, target_page_id);
create index page_links_missing_idx on public.page_links(user_id, target_title) where target_page_id is null;

create function public.set_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger pages_set_updated_at before update on public.pages for each row execute function public.set_updated_at();

alter table public.pages enable row level security;
alter table public.page_links enable row level security;

create policy "owner can read pages" on public.pages for select to authenticated using ((select auth.uid()) = user_id);
create policy "owner can insert pages" on public.pages for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "owner can update pages" on public.pages for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner can delete pages" on public.pages for delete to authenticated using ((select auth.uid()) = user_id);

create policy "owner can read links" on public.page_links for select to authenticated using ((select auth.uid()) = user_id);
create policy "owner can insert links" on public.page_links for insert to authenticated with check (
  (select auth.uid()) = user_id and exists (select 1 from public.pages p where p.id = source_page_id and p.user_id = (select auth.uid()))
);
create policy "owner can update links" on public.page_links for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner can delete links" on public.page_links for delete to authenticated using ((select auth.uid()) = user_id);

-- Backfill unresolved red links whenever their target page is created.
create function public.resolve_page_links() returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.page_links set target_page_id = new.id
  where user_id = new.user_id and target_page_id is null and lower(target_title) = lower(new.title);
  return new;
end;
$$;
create trigger resolve_links_after_page_insert after insert on public.pages for each row execute function public.resolve_page_links();
