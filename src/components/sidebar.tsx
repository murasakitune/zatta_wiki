import { BookOpen, House, LogOut, Plus, Search, Settings, Tags } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/actions/auth";

const links = [
  { href: "/", label: "ダッシュボード", icon: House },
  { href: "/pages", label: "ページ一覧", icon: BookOpen },
  { href: "/search", label: "検索", icon: Search },
  { href: "/tags", label: "タグ", icon: Tags },
  { href: "/settings", label: "設定", icon: Settings },
];

export function Sidebar() {
  return <aside className="border-b border-line bg-[#eef1eb] md:fixed md:inset-y-0 md:left-0 md:w-64 md:border-b-0 md:border-r">
    <div className="flex h-16 items-center justify-between px-5 md:h-20">
      <Link href="/" className="flex items-center gap-2 font-serif text-xl font-bold"><span className="grid size-9 place-items-center rounded-lg bg-moss text-white">Z</span>Zatta Wiki</Link>
      <Link href="/pages/new" className="grid size-9 place-items-center rounded-lg bg-white shadow-sm" aria-label="新規ページ"><Plus size={18} /></Link>
    </div>
    <nav className="hidden space-y-1 px-3 py-4 md:block">
      {links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-white hover:text-moss"><Icon size={18} />{label}</Link>)}
      <form action={logout} className="pt-5"><button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-stone-500 hover:bg-white"><LogOut size={18} />ログアウト</button></form>
    </nav>
    <nav className="flex justify-around px-2 pb-2 md:hidden">
      {links.slice(0, 4).map(({ href, label, icon: Icon }) => <Link key={href} href={href} className="flex flex-col items-center gap-1 px-2 py-1 text-[10px] text-stone-600"><Icon size={18} />{label}</Link>)}
    </nav>
  </aside>;
}
