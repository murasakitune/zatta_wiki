import { createClient } from "@/lib/supabase/server";
import type { Page } from "@/types/database";

export async function listPages(): Promise<Page[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("pages").select("*").order("updated_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getPageBySlug(slug: string): Promise<Page | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("pages").select("*").eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data;
}

export async function getBacklinks(page: Page): Promise<Page[]> {
  const supabase = await createClient();
  const { data: links, error } = await supabase
    .from("page_links")
    .select("source_page_id")
    .or(`target_page_id.eq.${page.id},target_title.ilike.${page.title.replaceAll(",", "")}`);
  if (error) throw error;
  const ids = [...new Set((links ?? []).map((link) => link.source_page_id))];
  if (!ids.length) return [];
  const { data, error: pageError } = await supabase.from("pages").select("*").in("id", ids);
  if (pageError) throw pageError;
  return data;
}

export function extractWikiLinks(markdown: string): string[] {
  return [...new Set([...markdown.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)].map((match) => match[1].trim()).filter(Boolean))];
}

export function slugify(value: string) {
  return value
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase("ja")
    .replace(/[\\/?#%]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || crypto.randomUUID();
}
