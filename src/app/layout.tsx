import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: { default: "Zatta Wiki", template: "%s | Zatta Wiki" }, description: "自分だけの探索型Wiki" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ja"><body>{children}</body></html>;
}
