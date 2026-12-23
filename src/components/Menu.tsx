"use client";

// Menu lateral. "use client" porque precisa saber a página atual para marcar o item.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ClipboardCheck, FileText, House, Kanban, LogOut, Plus, Settings, User } from "lucide-react";
import { moduloAtivo, modulosDe } from "@/app/modulos";
import { Marca } from "@/components/Marca";
import { LinkMenu } from "@/shared/ui/LinkMenu";

// Ícone de cada endereço do menu.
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

// Casca do painel: marca, módulos do registro e sair.
// Não decide preço nem etapa. Só mostra o que a pessoa pode abrir.
export function Menu({ nome, papel }: { nome: string; papel: "admin" | "vendedor" }) {
  // Endereço da página aberta agora.
  const caminho = usePathname();
  // Vendedor não recebe Configuração nem Conferência.
  const itens = modulosDe(papel);
  // O clique em Sair só abre a pergunta. A saída acontece no Confirmar.
  const [perguntarSaida, setPerguntarSaida] = useState(false);

  useEffect(() => {
    if (!perguntarSaida) return;
    function fechar(evento: KeyboardEvent) {
      if (evento.key === "Escape") setPerguntarSaida(false);
    }
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [perguntarSaida]);

  return (
    <aside className="lado">
      <Link href="/" prefetch>
        <Marca clara />
      </Link>
      <nav>
        {itens.map((item) => {
          // Se o endereço não tiver ícone, usa a casinha.
          const Icone = ICONES[item.href] ?? House;
          return (
            // "ativo" pinta o item da página atual.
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
        {/* POST, não link. Um GET com prefetch poderia sair da conta sozinho. */}
        <form action="/sair" method="post">
          <button className="linkish" type="button" onClick={() => setPerguntarSaida(true)}>
            <LogOut className="icone-menu" size={16} aria-hidden />
            Sair
          </button>
          {perguntarSaida ? (
            <div className="popup" role="dialog" aria-modal="true" aria-label="Confirmar saída" onClick={() => setPerguntarSaida(false)}>
              <div className="popup-caixa confirma" onClick={(evento) => evento.stopPropagation()}>
                <p className="olho">Confirmar</p>
                <h2>Deseja sair?</h2>
                <p className="ajuda">A sessão será encerrada e será preciso entrar de novo.</p>
                <div className="popup-acoes">
                  <button className="btn btn-ghost" type="button" onClick={() => setPerguntarSaida(false)}>
                    Cancelar
                  </button>
                  <button className="btn btn-ink" type="submit">
                    Sair
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </form>
      </div>
    </aside>
  );
}
