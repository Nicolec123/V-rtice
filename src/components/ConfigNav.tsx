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

export function ConfigNav() {
  const caminho = usePathname();
  return (
    <nav className="subnav">
      {ITENS.map((item) => (
        <Link key={item.href} href={item.href} className={caminho === item.href ? "ativo" : ""}>
          {item.nome}
        </Link>
      ))}
    </nav>
  );
}
