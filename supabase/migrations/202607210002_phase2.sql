-- Phase 2: configurable page types, custom fields and tags.
create table public.page_types (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  name text not null, slug text not null, icon text, description text not null default '', position integer not null default 0,
  created_at timestamptz not null default now(), unique(user_id, name), unique(user_id, slug)
);
create table public.field_definitions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  page_type_id uuid not null references public.page_types(id) on delete cascade,
  key text not null check (key ~ '^[a-zA-Z][a-zA-Z0-9_]*$'), label text not null,
  field_type text not null check (field_type in ('text','number','date','boolean','select','multiselect','page')),
  options jsonb not null default '[]', required boolean not null default false, position integer not null default 0,
  created_at timestamptz not null default now(), unique(page_type_id, key)
);
create table public.tags (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  name text not null, color text not null default '#52735f', created_at timestamptz not null default now(), unique(user_id, name)
);
create table public.page_tags (
  user_id uuid not null references auth.users(id) on delete cascade, page_id uuid not null references public.pages(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade, created_at timestamptz not null default now(), primary key(page_id, tag_id)
);
create index field_definitions_type_idx on public.field_definitions(page_type_id, position);
create index page_tags_tag_idx on public.page_tags(user_id, tag_id);

alter table public.page_types enable row level security;
alter table public.field_definitions enable row level security;
alter table public.tags enable row level security;
alter table public.page_tags enable row level security;

create policy "owner manages page types" on public.page_types for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "owner manages fields" on public.field_definitions for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "owner manages tags" on public.tags for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "owner manages page tags" on public.page_tags for all to authenticated using ((select auth.uid())=user_id) with check (
  (select auth.uid())=user_id and exists(select 1 from public.pages p where p.id=page_id and p.user_id=(select auth.uid()))
  and exists(select 1 from public.tags t where t.id=tag_id and t.user_id=(select auth.uid()))
);

-- Seed defaults once per user from the application; this function keeps the operation idempotent.
create function public.ensure_default_page_types() returns void language plpgsql security invoker set search_path=public as $$
begin
  insert into page_types(user_id,name,slug,icon,position) values
    (auth.uid(),'通常ページ','page','📄',0),(auth.uid(),'キャラクター','character','👤',10),
    (auth.uid(),'モンスター','monster','🐉',20),(auth.uid(),'アイテム','item','💎',30),
    (auth.uid(),'地名','place','🗺️',40),(auth.uid(),'世界観','lore','🌌',50),
    (auth.uid(),'ゲーム','game','🎮',60),(auth.uid(),'技術メモ','tech','💻',70),(auth.uid(),'その他','other','📦',80)
  on conflict(user_id,name) do nothing;
end $$;
