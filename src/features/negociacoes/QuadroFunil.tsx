import Link from "next/link";
import { formatarReais } from "@/lib/dinheiro";

export type CardFunil = {
  id: string;
  numero: number;
  cliente_nome: string;
  marca: string;
  modelo: string;
  uf: string;
  placa: string;
  valor_fipe_centavos: number;
  etapa: string;
  vendedor_nome: string;
};

/** O clique abre a negociação. A coluna rola quando passa de três. */
export function QuadroFunil({ cards, etapas }: { cards: CardFunil[]; etapas: { id: string; nome: string; pista: string }[] }) {
  return (
    <div className="funil">
      {etapas.map((etapa) => {
        const daColuna = cards.filter((card) => card.etapa === etapa.id);
        return (
          <section key={etapa.id} className="coluna">
            <header className="coluna-topo">
              <div>
                <h2>{etapa.nome}</h2>
                <p>{etapa.pista}</p>
              </div>
              <span className="contagem">{daColuna.length}</span>
            </header>
            <div className={daColuna.length > 3 ? "coluna-corpo rola" : "coluna-corpo"}>
              {daColuna.length === 0 ? <p className="coluna-vazia">Nenhuma nesta etapa.</p> : null}
              {daColuna.map((card) => (
                <Link key={card.id} href={`/negociacoes/${card.id}`} className="ficha ficha-corpo">
                  <span className="ficha-numero">NEG-{String(card.numero).padStart(4, "0")}</span>
                  <strong className="ficha-nome">{card.cliente_nome}</strong>
                  <span className="ficha-carro">{card.marca} {card.modelo}</span>
                  <span className="ficha-meta">{card.placa} · {card.uf}</span>
                  <span className="ficha-valor">{formatarReais(card.valor_fipe_centavos)}</span>
                  <span className="ficha-quem">{card.vendedor_nome}</span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
