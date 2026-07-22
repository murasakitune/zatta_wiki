import Link from "next/link";
import { getWikiMetadata } from "@/lib/metadata";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "タグ" };
export default async function TagsPage({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const selected = (await searchParams).tag;
  const { tags } = await getWikiMetadata();
  const supabase = await createClient();
  const tag = tags.find((item) => item.id === selected);
  let pages: Array<{ id: string; title: string; slug: string; icon: string | null; kind: string }> = [];
  if (tag) {
    const { data: joins } = await supabase.from("page_tags").select("page_id").eq("tag_id", tag.id);
    const ids = (joins ?? []).map((row) => row.page_id);
    if (ids.length) { const { data } = await supabase.from("pages").select("id,title,slug,icon,kind").in("id", ids); pages = data ?? []; }
  }
  return <div className="mx-auto max-w-5xl"><h1 className="text-3xl font-bold">タグ</h1><div className="mt-6 flex flex-wrap gap-2">{tags.map((item) => <Link key={item.id} href={`/tags?tag=${item.id}`} className={`rounded-full border bg-white px-4 py-2 text-sm ${selected === item.id ? "ring-2 ring-offset-2" : ""}`} style={{ borderColor: item.color, color: item.color }}>{item.name}</Link>)}{!tags.length && <p className="text-sm text-stone-400">設定画面からタグを追加できます。</p>}</div>{tag && <section className="mt-8"><h2 className="text-xl font-bold">「{tag.name}」のページ</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{pages.map((page) => <Link key={page.id} href={`/pages/${encodeURIComponent(page.slug)}`} className="card hover:border-moss"><span className="text-xl">{page.icon || "📄"}</span><span className="ml-2 font-semibold">{page.title}</span><p className="mt-2 text-xs text-stone-400">{page.kind}</p></Link>)}</div>{!pages.length && <p className="mt-5 text-sm text-stone-400">このタグのページはまだありません。</p>}</section>}</div>;
}
