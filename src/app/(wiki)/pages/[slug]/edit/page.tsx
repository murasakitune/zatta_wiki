import { notFound } from "next/navigation";
import { deletePage } from "@/app/actions/pages";
import { PageEditor } from "@/components/page-editor";
import { getPageBySlug } from "@/lib/pages";
import { getPageTags, getWikiMetadata } from "@/lib/metadata";

export const metadata = { title: "ページ編集" };
export default async function EditPage({ params }: { params: Promise<{ slug: string }> }) {
  const page = await getPageBySlug(decodeURIComponent((await params).slug));
  if (!page) notFound();
  const [metadata, selectedTags] = await Promise.all([getWikiMetadata(), getPageTags(page.id)]);
  return <div><div className="mx-auto mb-8 flex max-w-4xl items-center justify-between"><div><p className="text-sm font-semibold text-moss">EDIT PAGE</p><h1 className="mt-1 text-2xl font-bold">ページを編集</h1></div><form action={deletePage}><input type="hidden" name="id" value={page.id} /><button className="text-sm text-red-600 hover:underline">ページを削除</button></form></div><PageEditor page={page} {...metadata} selectedTagIds={selectedTags.map((tag) => tag.id)} /></div>;
}
