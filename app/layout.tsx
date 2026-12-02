import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SpecForge: Multi-Builder PRD & GDD Generator",
  description:
    "Susun spesifikasi PRD dan GDD terstruktur untuk AI coding agent dengan alur keputusan terpandu dan pratinjau Markdown langsung.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
        {children}
      </body>
    </html>
  );
}
