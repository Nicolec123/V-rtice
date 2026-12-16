"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { acaoSair } from "@/actions/auth";
import { Marca } from "@/components/Marca";

const LINKS = [
  { href: "/", nome: "Início" },
  { href: "/negociacoes", nome: "Funil" },
  { href: "/negociacoes/nova", nome: "Nova negociação" },
  { href: "/cotacoes", nome: "Cotações" },
  { href: "/como-cotar", nome: "Como cotar" },
];

export function Menu({ nome, papel }: { nome: string; papel: "admin" | "vendedor" }) {
  const caminho = usePathname();
  const itens = papel === "admin" ? [...LINKS, { href: "/configuracao", nome: "Configuração" }, { href: "/conferencia", nome: "Conferência" }] : LINKS;

  return (
    <aside className="lado">
      <Link href="/">
        <Marca clara />
      </Link>
      <nav>
        {itens.map((item) => {
          const ligado =
            item.href === "/"
              ? caminho === "/"
              : item.href === "/negociacoes"
                ? caminho === "/negociacoes" || /^\/negociacoes\/(?!nova$).+/.test(caminho)
                : caminho === item.href || caminho.startsWith(`${item.href}/`);
          return (
            <Link key={item.href} href={item.href} className={ligado ? "ativo" : ""}>
              {item.nome}
            </Link>
          );
        })}
        <Link href="/conta" className={caminho === "/conta" ? "ativo" : ""}>
          Minha conta
        </Link>
      </nav>
      <div className="sair">
        <p style={{ margin: "1rem 0 0.4rem", color: "#d9cbb8", fontSize: "0.85rem" }}>
          {nome}
          <br />
          <span style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontSize: "0.68rem" }}>
            {papel === "admin" ? "Administração" : "Vendas"}
          </span>
        </p>
        <form action={acaoSair}>
          <button className="linkish" type="submit">
            Sair
          </button>
        </form>
      </div>
    </aside>
  );
}
