"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ClipboardCheck, FileText, House, Kanban, LogOut, Plus, Settings, User } from "lucide-react";
import { moduloAtivo, modulosDe } from "@/app/modulos";
import { Marca } from "@/components/Marca";
import { LinkMenu } from "@/shared/ui/LinkMenu";

const ICONES: Record<string, typeof House> = {
  "/": House,
  "/negociacoes": Kanban,
  "/negociacoes/nova": Plus,
  "/cotacoes": FileText,
  "/como-cotar": BookOpen,
  "/conta": User,
  "/configuracao": Settings,
  "/conferencia": ClipboardCheck,
};

/**
 * Casca do painel: marca, módulos do registro e sair.
 * Não decide preço nem etapa. Só mostra o que a pessoa pode abrir.
 */
export function Menu({ nome, papel }: { nome: string; papel: "admin" | "vendedor" }) {
  const caminho = usePathname();
  const itens = modulosDe(papel);

  return (
    <aside className="lado">
      <Link href="/" prefetch>
        <Marca clara />
      </Link>
      <nav>
        {itens.map((item) => {
          const Icone = ICONES[item.href] ?? House;
          return (
            <LinkMenu key={item.href} href={item.href} className={moduloAtivo(item.href, caminho) ? "ativo" : ""}>
              <Icone className="icone-menu" size={18} aria-hidden />
              {item.nome}
            </LinkMenu>
          );
        })}
      </nav>
      <div className="sair">
        <p className="quem">
          {nome}
          <span>{papel === "admin" ? "Administração" : "Vendas"}</span>
        </p>
        <form action="/sair" method="post">
          <button className="linkish" type="submit">
            <LogOut className="icone-menu" size={16} aria-hidden />
            Sair
          </button>
        </form>
      </div>
    </aside>
  );
}
