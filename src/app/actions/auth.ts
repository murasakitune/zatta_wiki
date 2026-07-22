"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function login(_state: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (error) return { error: "メールアドレスまたはパスワードが正しくありません" };
  if (process.env.WIKI_OWNER_USER_ID && data.user.id !== process.env.WIKI_OWNER_USER_ID) {
    await supabase.auth.signOut();
    return { error: "このアカウントは利用できません" };
  }
  redirect("/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
