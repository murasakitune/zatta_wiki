import Link from "next/link";
import { Plus } from "lucide-react";
import { listPages } from "@/lib/pages";

export const metadata = { title: "ページ一覧" };
export default async function PagesPage() {
  const pages = await listPages();
  return <div className="mx-auto max-w-5xl"><header className="mb-8 flex items-end justify-between"><div><h1 className="text-3xl font-bold">ページ一覧</h1><p className="mt-2 text-sm text-stone-500">{pages.length}ページ</p></div><Link href="/pages/new" className="button-primary flex items-center gap-2"><Plus size={17} />新規作成</Link></header>
    <div className="overflow-hidden rounded-xl border border-line bg-white shadow-card"><table className="w-full text-left text-sm"><thead className="bg-stone-50 text-xs text-stone-500"><tr><th className="px-4 py-3">タイトル</th><th className="hidden px-4 py-3 sm:table-cell">種類</th><th className="px-4 py-3">更新日</th></tr></thead><tbody className="divide-y divide-line">{pages.map((page) => <tr key={page.id} className="hover:bg-paper"><td><Link className="flex items-center gap-2 px-4 py-3 font-medium" href={`/pages/${encodeURIComponent(page.slug)}`}><span>{page.icon || "📄"}</span>{page.title}{page.is_favorite && <span className="text-rose-500">♥</span>}</Link></td><td className="hidden px-4 py-3 text-stone-500 sm:table-cell">{page.kind}</td><td className="px-4 py-3 text-xs text-stone-400">{new Intl.DateTimeFormat("ja", { dateStyle: "medium" }).format(new Date(page.updated_at))}</td></tr>)}</tbody></table>{!pages.length && <p className="p-12 text-center text-stone-400">ページはまだありません。</p>}</div>
  </div>;
}
