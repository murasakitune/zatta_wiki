"use client";

import { useActionState, useMemo, useState } from "react";
import type { FieldDefinition, Json, Page, PageType, Tag } from "@/types/database";
import { savePage } from "@/app/actions/pages";

export function PageEditor({ page, initialTitle = "", pageTypes, fields, tags, selectedTagIds = [] }: { page?: Page; initialTitle?: string; pageTypes: PageType[]; fields: FieldDefinition[]; tags: Tag[]; selectedTagIds?: string[] }) {
  const [state, action, pending] = useActionState(savePage, {});
  const [kind, setKind] = useState(page?.kind ?? pageTypes[0]?.name ?? "通常ページ");
  const [properties, setProperties] = useState<Record<string, Json>>(page?.properties ?? {});
  const activeType = pageTypes.find((type) => type.name === kind);
  const activeFields = useMemo(() => fields.filter((field) => field.page_type_id === activeType?.id), [fields, activeType?.id]);
  const updateProperty = (key: string, value: Json) => setProperties((current) => ({ ...current, [key]: value }));
  return (
    <form action={action} className="mx-auto max-w-4xl space-y-6">
      {page && <input type="hidden" name="id" value={page.id} />}
      <div className="flex gap-3">
        <input name="icon" defaultValue={page?.icon ?? "📄"} aria-label="アイコン" className="w-16 rounded-lg border border-line bg-white px-3 text-center text-2xl" />
        <input name="title" defaultValue={page?.title ?? initialTitle} required autoFocus placeholder="ページタイトル" className="min-w-0 flex-1 border-b-2 border-line bg-transparent px-2 py-3 text-3xl font-bold outline-none focus:border-moss" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">種類<select name="kind" value={kind} onChange={(event) => setKind(event.target.value)} className="rounded-lg border border-line bg-white px-3 py-2.5 font-normal outline-none focus:border-moss">{pageTypes.length ? pageTypes.map((type) => <option key={type.id} value={type.name}>{type.icon} {type.name}</option>) : <option>通常ページ</option>}</select></label>
        <label className="field">スラッグ<input name="slug" defaultValue={page?.slug ?? ""} placeholder="空欄ならタイトルから生成" /></label>
      </div>
      <input type="hidden" name="properties" value={JSON.stringify(properties)} />
      {activeFields.length > 0 && <fieldset className="card"><legend className="px-2 font-bold">{activeType?.icon} {kind}のデータ</legend><div className="mt-3 grid gap-4 sm:grid-cols-2">{activeFields.map((field) => <CustomField key={field.id} field={field} value={properties[field.key]} onChange={(value) => updateProperty(field.key, value)} />)}</div></fieldset>}
      {tags.length > 0 && <fieldset><legend className="mb-2 text-sm font-medium">タグ</legend><div className="flex flex-wrap gap-2">{tags.map((tag) => <label key={tag.id} className="cursor-pointer rounded-full border bg-white px-3 py-1.5 text-sm" style={{ borderColor: tag.color }}><input className="mr-2" type="checkbox" name="tags" value={tag.id} defaultChecked={selectedTagIds.includes(tag.id)} />{tag.name}</label>)}</div></fieldset>}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_favorite" defaultChecked={page?.is_favorite} /> お気に入り</label>
      <label className="block text-sm font-medium">本文（Markdown）
        <textarea name="body" defaultValue={page?.body ?? ""} rows={22} placeholder={"本文を書きます。\n\n[[ページ名]] で別ページへリンクできます。\n|漢字《ルビ》 でルビを振れます。"} className="mt-2 w-full resize-y rounded-xl border border-line bg-white p-4 font-mono text-sm leading-7 outline-none focus:border-moss" />
      </label>
      {state.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      <div className="flex justify-end"><button disabled={pending} className="button-primary">{pending ? "保存中…" : "ページを保存"}</button></div>
    </form>
  );
}

function CustomField({ field, value, onChange }: { field: FieldDefinition; value: Json | undefined; onChange: (value: Json) => void }) {
  const common = { required: field.required, className: "rounded-lg border border-line bg-white px-3 py-2.5 font-normal outline-none focus:border-moss" };
  const options = Array.isArray(field.options) ? field.options.map(String) : [];
  if (field.field_type === "boolean") return <label className="flex items-center gap-2 self-end pb-3 text-sm font-medium"><input type="checkbox" checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} />{field.label}</label>;
  if (field.field_type === "select") return <label className="field">{field.label}<select {...common} value={String(value ?? "")} onChange={(event) => onChange(event.target.value)}><option value="">選択してください</option>{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
  if (field.field_type === "multiselect") return <label className="field">{field.label}<select {...common} multiple value={Array.isArray(value) ? value.map(String) : []} onChange={(event) => onChange([...event.target.selectedOptions].map((option) => option.value))}>{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
  const type = field.field_type === "number" ? "number" : field.field_type === "date" ? "date" : "text";
  return <label className="field">{field.label}<input {...common} type={type} value={String(value ?? "")} onChange={(event) => onChange(type === "number" && event.target.value !== "" ? Number(event.target.value) : event.target.value)} /></label>;
}
