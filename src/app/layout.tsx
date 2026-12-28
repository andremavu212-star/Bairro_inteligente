import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import { AppShell } from "@/components/layout/AppShell";
import "./globals.css";

const fonte = Figtree({ subsets: ["latin"] });

export const metadata: Metadata = { title: "Bairro Inteligente", description: "Gestão territorial e operacional" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-AO">
      <body className={fonte.className}><AppShell>{children}</AppShell></body>
    </html>
  );
}