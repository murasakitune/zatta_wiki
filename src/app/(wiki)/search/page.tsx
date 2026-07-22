import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Page } from "@/types/database";

export const metadata = { title: "検索" };
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = (await searchParams).q?.trim() ?? "";
  const supabase = await createClient();
  let results: Page[] = [];
  if (q) {
    const { data } = await supabase.from("pages").select("*").or(`title.ilike.%${q.replaceAll(",", "")}%,body.ilike.%${q.replaceAll(",", "")}%`).order("updated_at", { ascending: false }).limit(50);
    results = data ?? [];
  }
  return <div className="mx-auto max-w-4xl"><h1 className="text-3xl font-bold">検索</h1><form className="mt-6"><input name="q" defaultValue={q} autoFocus placeholder="タイトル・本文を検索" className="w-full rounded-xl border border-line bg-white px-5 py-4 text-lg shadow-card outline-none focus:border-moss" /></form>{q && <p className="mb-3 mt-8 text-sm text-stone-500">「{q}」の検索結果: {results?.length ?? 0}件</p>}<div className="space-y-3">{results?.map((page) => <Link key={page.id} href={`/pages/${encodeURIComponent(page.slug)}`} className="card block hover:border-moss"><h2 className="font-bold">{page.icon || "📄"} {page.title}</h2><p className="mt-2 line-clamp-2 text-sm text-stone-500">{page.body}</p></Link>)}</div></div>;
}
