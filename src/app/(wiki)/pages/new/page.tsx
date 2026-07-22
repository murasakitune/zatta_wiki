import { PageEditor } from "@/components/page-editor";
import { getWikiMetadata } from "@/lib/metadata";

export const metadata = { title: "ページ作成" };
export default async function NewPage({ searchParams }: { searchParams: Promise<{ title?: string }> }) {
  const { title = "" } = await searchParams;
  const metadata = await getWikiMetadata();
  return <div><div className="mx-auto mb-8 max-w-4xl"><p className="text-sm font-semibold text-moss">NEW PAGE</p><h1 className="mt-1 text-2xl font-bold">新しいページ</h1>{title && <p className="mt-2 text-sm text-red-600">未作成リンク「{title}」からページを作成します。</p>}</div><PageEditor initialTitle={title} {...metadata} /></div>;
}
