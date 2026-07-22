"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { extractWikiLinks, slugify } from "@/lib/pages";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database";

const pageSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1, "タイトルを入力してください").max(200),
  slug: z.string().trim().max(200).optional(),
  kind: z.string().trim().min(1).max(50),
  icon: z.string().trim().max(16).optional(),
  body: z.string().max(1_000_000),
  is_favorite: z.boolean(),
});

export type PageActionState = { error?: string };

async function uniqueSlug(rawSlug: string, pageId?: string) {
  const supabase = await createClient();
  const base = slugify(rawSlug);
  let candidate = base;
  let index = 2;
  while (true) {
    let query = supabase.from("pages").select("id").eq("slug", candidate);
    if (pageId) query = query.neq("id", pageId);
    const { data } = await query.maybeSingle();
    if (!data) return candidate;
    candidate = `${base}-${index++}`;
  }
}

export async function savePage(_state: PageActionState, formData: FormData): Promise<PageActionState> {
  const parsed = pageSchema.safeParse({
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    slug: formData.get("slug") || undefined,
    kind: formData.get("kind") || "通常ページ",
    icon: formData.get("icon") || undefined,
    body: formData.get("body") || "",
    is_favorite: formData.get("is_favorite") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "入力内容を確認してください" };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "ログインが必要です" };
  if (process.env.WIKI_OWNER_USER_ID && user.id !== process.env.WIKI_OWNER_USER_ID) return { error: "このアカウントは利用できません" };

  const input = parsed.data;
  let properties: Record<string, Json> = {};
  try { properties = JSON.parse(String(formData.get("properties") || "{}")); } catch { return { error: "カスタムフィールドを保存できませんでした" }; }
  const slug = await uniqueSlug(input.slug || input.title, input.id);
  const values = { title: input.title, slug, kind: input.kind, icon: input.icon || null, body: input.body, properties, is_favorite: input.is_favorite };
  const result = input.id
    ? await supabase.from("pages").update(values).eq("id", input.id).select("id").single()
    : await supabase.from("pages").insert({ ...values, user_id: user.id, properties: {} }).select("id").single();
  if (result.error) return { error: result.error.message };

  const pageId = result.data.id;
  await supabase.from("page_tags").delete().eq("page_id", pageId);
  const tagIds = formData.getAll("tags").map(String).filter((id) => z.string().uuid().safeParse(id).success);
  if (tagIds.length) await supabase.from("page_tags").insert(tagIds.map((tag_id) => ({ user_id: user.id, page_id: pageId, tag_id })));
  await supabase.from("page_links").delete().eq("source_page_id", pageId);
  const titles = extractWikiLinks(input.body);
  if (titles.length) {
    const { data: targets } = await supabase.from("pages").select("id,title").in("title", titles);
    const targetMap = new Map((targets ?? []).map((page) => [page.title.toLocaleLowerCase(), page.id]));
    await supabase.from("page_links").insert(titles.map((title) => ({
      user_id: user.id,
      source_page_id: pageId,
      target_page_id: targetMap.get(title.toLocaleLowerCase()) ?? null,
      target_title: title,
    })));
  }
  revalidatePath("/");
  revalidatePath("/pages");
  redirect(`/pages/${encodeURIComponent(slug)}`);
}

export async function deletePage(formData: FormData) {
  const id = z.string().uuid().parse(formData.get("id"));
  const supabase = await createClient();
  const { error } = await supabase.from("pages").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/");
  revalidatePath("/pages");
  redirect("/pages");
}
