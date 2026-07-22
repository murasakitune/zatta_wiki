"use client";

import { useActionState } from "react";
import { login } from "@/app/actions/auth";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, {});
  return <main className="grid min-h-screen place-items-center bg-[#eef1eb] p-6">
    <section className="w-full max-w-sm rounded-2xl border border-line bg-white p-8 shadow-card">
      <div className="mb-8 text-center"><span className="mx-auto grid size-12 place-items-center rounded-xl bg-moss text-2xl font-bold text-white">Z</span><h1 className="mt-4 text-2xl font-bold">Zatta Wiki</h1><p className="mt-2 text-sm text-stone-500">自分だけのWikiへログイン</p></div>
      <form action={action} className="space-y-4">
        <label className="field">メールアドレス<input name="email" type="email" autoComplete="email" required /></label>
        <label className="field">パスワード<input name="password" type="password" autoComplete="current-password" required /></label>
        {state.error && <p className="text-sm text-red-600" role="alert">{state.error}</p>}
        <button disabled={pending} className="button-primary w-full">{pending ? "ログイン中…" : "ログイン"}</button>
      </form>
      <p className="mt-6 text-center text-xs text-stone-400">アカウント登録は管理者がSupabaseで行います。</p>
    </section>
  </main>;
}
