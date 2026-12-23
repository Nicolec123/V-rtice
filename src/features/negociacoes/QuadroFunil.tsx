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

function FichaFunil({ card }: { card: CardFunil }) {
  return (
    <Link href={`/negociacoes/${card.id}`} className="ficha ficha-corpo">
      <span className="ficha-numero">NEG-{String(card.numero).padStart(4, "0")}</span>
      <strong className="ficha-nome">{card.cliente_nome}</strong>
      <span className="ficha-carro">{card.marca} {card.modelo}</span>
      <span className="ficha-meta">{card.placa} · {card.uf}</span>
      <span className="ficha-valor">{formatarReais(card.valor_fipe_centavos)}</span>
      <span className="ficha-quem">{card.vendedor_nome}</span>
    </Link>
  );
}

/** O clique abre a negociação. No funil inteiro, a coluna rola. No filtro, os cards ficam em grade. */
export function QuadroFunil({
  cards,
  etapas,
  grade = false,
  total,
}: {
  cards: CardFunil[];
  etapas: { id: string; nome: string; pista: string }[];
  grade?: boolean;
  total?: number;
}) {
  // No filtro, uma lista só: abertas, vendas ou perdidas entram na mesma grade.
  if (grade) {
    const cabeca = etapas[0] ?? { id: "filtro", nome: "Negociações", pista: "" };
    const quantidade = total ?? cards.length;
    return (
      <div className="funil funil-grade">
        <section className="coluna">
          <header className="coluna-topo">
            <div>
              <h2>{cabeca.nome}</h2>
              <p>{cabeca.pista}</p>
            </div>
            <span className="contagem">{quantidade}</span>
          </header>
          <div className="coluna-corpo">
            {cards.length === 0 ? <p className="coluna-vazia">Nenhuma nesta lista.</p> : null}
            {cards.map((card) => (
              <FichaFunil key={card.id} card={card} />
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="funil">
      {etapas.map((etapa) => {
        // Só os cards desta etapa entram nesta coluna.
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
            {/* Mais de três cards: a coluna ganha rolagem. */}
            <div className={daColuna.length > 3 ? "coluna-corpo rola" : "coluna-corpo"}>
              {daColuna.length === 0 ? <p className="coluna-vazia">Nenhuma nesta etapa.</p> : null}
              {daColuna.map((card) => (
                <FichaFunil key={card.id} card={card} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
