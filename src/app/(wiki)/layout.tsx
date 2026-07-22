import { Sidebar } from "@/components/sidebar";

export default function WikiLayout({ children }: { children: React.ReactNode }) {
  return <><Sidebar /><main className="min-h-screen px-5 py-8 md:ml-64 md:px-10 md:py-10 lg:px-16">{children}</main></>;
}
