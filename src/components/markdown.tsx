import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import { visit } from "unist-util-visit";
import type { Root, Text, Link as MdastLink } from "mdast";

type PageRef = { title: string; slug: string };

function rubyPlugin() {
  return (tree: Root) => {
    visit(tree, "text", (node: Text, index, parent) => {
      if (index === undefined || !parent || !node.value.includes("《")) return;
      const regex = /\|([^|《》\n]+)《([^《》\n]+)》/g;
      const children: Text[] = [];
      let last = 0;
      for (const match of node.value.matchAll(regex)) {
        if (match.index! > last) children.push({ type: "text", value: node.value.slice(last, match.index) });
        children.push({
          type: "text",
          value: "",
          data: {
            hName: "ruby",
            hChildren: [
              { type: "text", value: match[1] },
              { type: "element", tagName: "rt", properties: {}, children: [{ type: "text", value: match[2] }] },
            ],
          },
        } as Text);
        last = match.index! + match[0].length;
      }
      if (!children.length) return;
      if (last < node.value.length) children.push({ type: "text", value: node.value.slice(last) });
      parent.children.splice(index, 1, ...children);
      return index + children.length;
    });
  };
}

function wikiLinkPlugin(pages: PageRef[]) {
  const lookup = new Map(pages.map((page) => [page.title.toLocaleLowerCase(), page]));
  return () => (tree: Root) => {
    visit(tree, "text", (node: Text, index, parent) => {
      if (index === undefined || !parent || !node.value.includes("[[")) return;
      const regex = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
      const children: Array<Text | MdastLink> = [];
      let last = 0;
      for (const match of node.value.matchAll(regex)) {
        if (match.index! > last) children.push({ type: "text", value: node.value.slice(last, match.index) });
        const title = match[1].trim();
        const label = match[2]?.trim() || title;
        const existing = lookup.get(title.toLocaleLowerCase());
        children.push({
          type: "link",
          url: existing ? `/pages/${encodeURIComponent(existing.slug)}` : `/pages/new?title=${encodeURIComponent(title)}`,
          data: { hProperties: { className: existing ? ["wiki-link"] : ["wiki-link", "missing"], "data-missing": existing ? undefined : "true" } },
          children: [{ type: "text", value: label }],
        });
        last = match.index! + match[0].length;
      }
      if (!children.length) return;
      if (last < node.value.length) children.push({ type: "text", value: node.value.slice(last) });
      parent.children.splice(index, 1, ...children);
      return index + children.length;
    });
  };
}

export function Markdown({ children, pages }: { children: string; pages: PageRef[] }) {
  return (
    <article className="markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks, rubyPlugin, wikiLinkPlugin(pages)]}
        components={{
          a: ({ href = "", children: label, className }) => href.startsWith("/")
            ? <Link href={href} className={className}>{label}</Link>
            : <a href={href} className={className} target="_blank" rel="noreferrer">{label}</a>,
          details: ({ children: content }) => <details className="rounded-lg border border-line p-3">{content}</details>,
        }}
      >{children}</ReactMarkdown>
    </article>
  );
}
