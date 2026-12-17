"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITENS = [
  { href: "/configuracao", nome: "Visão" },
  { href: "/configuracao/regionais", nome: "Regionais" },
  { href: "/configuracao/bases", nome: "Bases" },
  { href: "/configuracao/servicos", nome: "Serviços" },
  { href: "/configuracao/adicionais", nome: "Adicionais" },
  { href: "/configuracao/planos", nome: "Planos" },
  { href: "/configuracao/tabelas", nome: "Tabelas" },
  { href: "/configuracao/usuarios", nome: "Usuários" },
];

function ativo(href: string, caminho: string) {
  if (href === "/configuracao") return caminho === "/configuracao";
  return caminho === href || caminho.startsWith(`${href}/`);
}

/** Menu de cabeçalho da configuração. Um item = um assunto. */
export function ConfigNav() {
  const caminho = usePathname();
  return (
    <nav className="menu-config" aria-label="Configuração">
      {ITENS.map((item) => (
        <Link key={item.href} href={item.href} className={ativo(item.href, caminho) ? "ativo" : ""}>
          {item.nome}
        </Link>
      ))}
    </nav>
  );
}
