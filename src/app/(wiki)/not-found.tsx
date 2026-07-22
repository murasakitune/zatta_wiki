import Link from "next/link";
export default function NotFound() { return <div className="grid min-h-[60vh] place-items-center text-center"><div><p className="text-5xl">🧭</p><h1 className="mt-5 text-2xl font-bold">ページが見つかりません</h1><p className="mt-2 text-stone-500">探索中に道に迷ったようです。</p><Link href="/" className="button-primary mt-6 inline-block">ダッシュボードへ戻る</Link></div></div>; }
