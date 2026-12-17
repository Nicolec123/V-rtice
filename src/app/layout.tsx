// HTML de todas as páginas. As duas fontes da marca ficam aqui.
import type { Metadata } from "next";
import { Figtree, Fraunces } from "next/font/google";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });

export const metadata: Metadata = {
  title: "Vértice · proteção veicular",
  description: "Cotação e proposta de proteção veicular.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={`${figtree.variable} ${fraunces.variable}`}>{children}</body>
    </html>
  );
}
