import { createClient } from "@/lib/supabase/server";
import type { FieldDefinition, PageType, Tag } from "@/types/database";

const DEFAULT_PAGE_TYPES = [
  { name: "通常ページ", slug: "page", icon: "📄" },
  { name: "キャラクター", slug: "character", icon: "👤" },
  { name: "モンスター", slug: "monster", icon: "🐉" },
  { name: "アイテム", slug: "item", icon: "💎" },
  { name: "地名", slug: "place", icon: "🗺️" },
  { name: "世界観", slug: "lore", icon: "🌌" },
  { name: "ゲーム", slug: "game", icon: "🎮" },
  { name: "技術メモ", slug: "tech", icon: "💻" },
  { name: "その他", slug: "other", icon: "📦" },
] as const;

export async function getWikiMetadata(): Promise<{ pageTypes: PageType[]; fields: FieldDefinition[]; tags: Tag[] }> {
  const supabase = await createClient();
  let [typesResult, fieldsResult, tagsResult] = await Promise.all([
    supabase.from("page_types").select("*").order("position"),
    supabase.from("field_definitions").select("*").order("position"),
    supabase.from("tags").select("*").order("name"),
  ]);
  if (typesResult.error) {
    throw new Error("ページ種類を読み込めません。フェーズ2のSupabaseマイグレーションが適用されているか確認してください。", { cause: typesResult.error });
  }
  if (!typesResult.data?.length) {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { error } = await supabase.from("page_types").upsert(
        DEFAULT_PAGE_TYPES.map((type, index) => ({ ...type, user_id: user.id, position: index * 10 })),
        { onConflict: "user_id,name", ignoreDuplicates: true },
      );
      if (error) throw new Error("標準ページ種類を初期登録できませんでした。", { cause: error });
      typesResult = await supabase.from("page_types").select("*").order("position");
    }
  }
  if (fieldsResult.error || tagsResult.error) {
    throw new Error("フェーズ2のメタデータを読み込めませんでした。", { cause: fieldsResult.error ?? tagsResult.error });
  }
  return { pageTypes: typesResult.data ?? [], fields: fieldsResult.data ?? [], tags: tagsResult.data ?? [] };
}

export async function getPageTags(pageId: string): Promise<Tag[]> {
  const supabase = await createClient();
  const { data: joins } = await supabase.from("page_tags").select("tag_id").eq("page_id", pageId);
  const ids = (joins ?? []).map((row) => row.tag_id);
  if (!ids.length) return [];
  const { data } = await supabase.from("tags").select("*").in("id", ids).order("name");
  return data ?? [];
}
