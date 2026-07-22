import { ArrowLeft, Link2, Pencil } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { getBacklinks, getPageBySlug, listPages } from "@/lib/pages";
import { getPageTags, getWikiMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const page = await getPageBySlug(decodeURIComponent((await params).slug));
  return { title: page?.title ?? "ページが見つかりません" };
}

export default async function PageView({ params }: { params: Promise<{ slug: string }> }) {
  const page = await getPageBySlug(decodeURIComponent((await params).slug));
  if (!page) notFound();
  const [pages, backlinks, metadata, tags] = await Promise.all([listPages(), getBacklinks(page), getWikiMetadata(), getPageTags(page.id)]);
  const type = metadata.pageTypes.find((item) => item.name === page.kind);
  const fields = metadata.fields.filter((field) => field.page_type_id === type?.id && page.properties[field.key] !== undefined && page.properties[field.key] !== "");
  return <div className="mx-auto max-w-4xl">
    <div className="mb-8 flex items-center justify-between"><Link href="/pages" className="flex items-center gap-1 text-sm text-stone-500 hover:text-moss"><ArrowLeft size={16} />ページ一覧</Link><Link href={`/pages/${encodeURIComponent(page.slug)}/edit`} className="button-secondary flex items-center gap-2"><Pencil size={15} />編集</Link></div>
    <header className="border-b border-line pb-6"><div className="flex items-start gap-4"><span className="text-4xl">{page.icon || "📄"}</span><div><div className="mb-2 flex flex-wrap items-center gap-2"><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">{page.kind}</span>{tags.map((tag) => <Link key={tag.id} href={`/tags?tag=${tag.id}`} className="rounded-full border px-2.5 py-1 text-xs" style={{ borderColor: tag.color, color: tag.color }}>{tag.name}</Link>)}{page.is_favorite && <span className="text-rose-500">♥</span>}</div><h1 className="text-4xl font-bold tracking-tight">{page.title}</h1></div></div><p className="mt-5 text-xs text-stone-400">最終更新 {new Intl.DateTimeFormat("ja", { dateStyle: "long", timeStyle: "short" }).format(new Date(page.updated_at))}</p></header>
    {fields.length > 0 && <section className="my-6 overflow-hidden rounded-xl border border-line bg-white"><h2 className="border-b bg-stone-50 px-4 py-3 text-sm font-bold">{type?.icon} 基本データ</h2><dl className="grid sm:grid-cols-2">{fields.map((field) => <div key={field.id} className="grid grid-cols-[8rem_1fr] border-b px-4 py-3 text-sm last:border-b-0 sm:odd:border-r"><dt className="font-semibold text-stone-500">{field.label}</dt><dd>{formatValue(page.properties[field.key])}</dd></div>)}</dl></section>}
    <div className="min-h-64 py-5"><Markdown pages={pages.map(({ title, slug }) => ({ title, slug }))}>{page.body || "*このページにはまだ本文がありません。*"}</Markdown></div>
    <section className="mt-10 border-t border-line py-8"><h2 className="flex items-center gap-2 font-bold"><Link2 size={18} className="text-moss" />このページへリンクしているページ</h2>{backlinks.length ? <div className="mt-4 flex flex-wrap gap-2">{backlinks.map((item) => <Link key={item.id} href={`/pages/${encodeURIComponent(item.slug)}`} className="rounded-lg border border-line bg-white px-3 py-2 text-sm hover:border-moss">{item.icon || "📄"} {item.title}</Link>)}</div> : <p className="mt-3 text-sm text-stone-400">このページへのリンクはまだありません。</p>}</section>
  </div>;
}

function formatValue(value: unknown) { if (typeof value === "boolean") return value ? "はい" : "いいえ"; if (Array.isArray(value)) return value.join("、"); return String(value ?? ""); }
