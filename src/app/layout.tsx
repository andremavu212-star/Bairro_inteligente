import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import "@fontsource-variable/figtree";
import "./globals.css";

export const metadata: Metadata = { title: "Bairro Inteligente", description: "Gestão territorial e operacional" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-AO">
      <body style={{ fontFamily: "'Figtree Variable', 'Segoe UI', sans-serif" }}><AppShell>{children}</AppShell></body>
    </html>
  );
}