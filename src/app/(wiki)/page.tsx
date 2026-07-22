import { Clock3, Heart, Plus, Shuffle } from "lucide-react";
import Link from "next/link";
import { listPages } from "@/lib/pages";

export default async function DashboardPage() {
  const pages = await listPages();
  const favorites = pages.filter((page) => page.is_favorite).slice(0, 5);
  const recent = pages.slice(0, 8);
  const random = pages.length ? pages[Math.floor(Math.random() * pages.length)] : null;
  return <div className="mx-auto max-w-6xl">
    <header className="mb-9 flex items-start justify-between gap-4"><div><p className="text-sm font-semibold text-moss">PERSONAL ENCYCLOPEDIA</p><h1 className="mt-1 text-3xl font-bold">知識を巡る場所</h1><p className="mt-2 text-stone-500">気になるページから、思いがけない発見へ。</p></div><Link href="/pages/new" className="button-primary flex items-center gap-2"><Plus size={17} />新規ページ</Link></header>
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <section className="card"><h2 className="mb-4 flex items-center gap-2 font-bold"><Clock3 size={19} className="text-moss" />最近更新したページ</h2><div className="divide-y divide-line">{recent.map((page) => <Link href={`/pages/${encodeURIComponent(page.slug)}`} key={page.id} className="flex items-center gap-3 py-3 hover:text-moss"><span className="text-xl">{page.icon || "📄"}</span><span className="min-w-0 flex-1 truncate font-medium">{page.title}</span><span className="text-xs text-stone-400">{new Intl.DateTimeFormat("ja", { dateStyle: "medium" }).format(new Date(page.updated_at))}</span></Link>)}{!recent.length && <Empty />}</div></section>
      <div className="space-y-6">
        <section className="card"><h2 className="mb-4 flex items-center gap-2 font-bold"><Heart size={18} className="text-rose-500" />お気に入り</h2>{favorites.map((page) => <Link className="block rounded-lg px-2 py-2 hover:bg-paper" href={`/pages/${encodeURIComponent(page.slug)}`} key={page.id}>{page.icon || "📄"} {page.title}</Link>)}{!favorites.length && <p className="text-sm text-stone-400">お気に入りはまだありません。</p>}</section>
        <section className="rounded-xl bg-moss p-5 text-white shadow-card"><Shuffle size={22} /><h2 className="mt-4 font-bold">ランダムページ</h2><p className="mt-1 text-sm text-emerald-100">いつもと違う入口からWikiを探索。</p>{random ? <Link href={`/pages/${encodeURIComponent(random.slug)}`} className="mt-4 inline-block rounded-lg bg-white px-3 py-2 text-sm font-bold text-moss">{random.icon || "📄"} {random.title}</Link> : <p className="mt-4 text-sm">ページを作ると表示されます。</p>}</section>
      </div>
    </div>
  </div>;
}

function Empty() { return <div className="py-12 text-center text-sm text-stone-400">まだページがありません。最初の1ページを作りましょう。</div>; }
