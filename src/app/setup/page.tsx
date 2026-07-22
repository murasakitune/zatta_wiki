import { Copy } from "lucide-react";

export const metadata = { title: "初期設定 | Zatta Wiki" };
export default function SetupPage() {
  return <main className="grid min-h-screen place-items-center bg-[#eef1eb] p-6"><section className="w-full max-w-2xl rounded-2xl border border-line bg-white p-8 shadow-card"><div className="grid size-12 place-items-center rounded-xl bg-amber-500 text-2xl">⚙️</div><h1 className="mt-5 text-2xl font-bold">Supabaseの初期設定が必要です</h1><p className="mt-3 leading-7 text-stone-600">アプリ本体は起動しています。プロジェクト直下に <code>.env.local</code> を作成し、次の値を設定してください。</p><pre className="mt-5 overflow-x-auto rounded-xl bg-stone-900 p-5 text-sm leading-7 text-stone-100"><code>{`NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
WIKI_OWNER_USER_ID=your-user-uuid`}</code></pre><div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"><p className="font-bold">続けて必要な作業</p><ol className="mt-2 list-decimal pl-5"><li><code>supabase/migrations</code> 内のSQLを番号順に実行</li><li>Supabase Authenticationで自分のユーザーを1名作成</li><li>開発サーバーを再起動</li></ol></div><p className="mt-5 flex items-center gap-2 text-xs text-stone-400"><Copy size={14} />詳しい手順はREADME.mdにあります。</p></section></main>;
}
