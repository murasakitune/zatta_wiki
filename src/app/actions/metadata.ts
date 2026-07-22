"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { slugify } from "@/lib/pages";
import { createClient } from "@/lib/supabase/server";

async function userClient() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("ログインが必要です");
  return { supabase, user };
}

export async function seedPageTypes() {
  const { supabase, user } = await userClient();
  const defaults = [["通常ページ","page","📄"],["キャラクター","character","👤"],["モンスター","monster","🐉"],["アイテム","item","💎"],["地名","place","🗺️"],["世界観","lore","🌌"],["ゲーム","game","🎮"],["技術メモ","tech","💻"],["その他","other","📦"]];
  const { error } = await supabase.from("page_types").upsert(defaults.map(([name, slug, icon], position) => ({ user_id: user.id, name, slug, icon, position: position * 10 })), { onConflict: "user_id,name", ignoreDuplicates: true });
  if (error) throw error;
  revalidatePath("/settings"); revalidatePath("/pages/new");
}

export async function createPageType(formData: FormData) {
  const name = z.string().trim().min(1).max(50).parse(formData.get("name"));
  const { supabase, user } = await userClient();
  const { error } = await supabase.from("page_types").insert({ user_id: user.id, name, slug: slugify(name), icon: String(formData.get("icon") || "📄"), description: String(formData.get("description") || "") });
  if (error) throw error;
  revalidatePath("/settings"); revalidatePath("/pages/new");
}

export async function createField(formData: FormData) {
  const input = z.object({ page_type_id: z.string().uuid(), key: z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/), label: z.string().trim().min(1), field_type: z.enum(["text","number","date","boolean","select","multiselect","page"]) }).parse(Object.fromEntries(formData));
  const { supabase, user } = await userClient();
  const options = String(formData.get("options") || "").split(",").map((item) => item.trim()).filter(Boolean);
  const { error } = await supabase.from("field_definitions").insert({ ...input, user_id: user.id, options, required: formData.get("required") === "on" });
  if (error) throw error;
  revalidatePath("/settings"); revalidatePath("/pages/new");
}

export async function createTag(formData: FormData) {
  const name = z.string().trim().min(1).max(50).parse(formData.get("name"));
  const color = z.string().regex(/^#[0-9a-fA-F]{6}$/).parse(formData.get("color") || "#52735f");
  const { supabase, user } = await userClient();
  const { error } = await supabase.from("tags").insert({ user_id: user.id, name, color });
  if (error) throw error;
  revalidatePath("/settings"); revalidatePath("/tags"); revalidatePath("/pages/new");
}

export async function deleteMetadata(formData: FormData) {
  const table = z.enum(["page_types", "field_definitions", "tags"]).parse(formData.get("table"));
  const id = z.string().uuid().parse(formData.get("id"));
  const { supabase } = await userClient();
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/settings"); revalidatePath("/tags"); revalidatePath("/pages");
}
