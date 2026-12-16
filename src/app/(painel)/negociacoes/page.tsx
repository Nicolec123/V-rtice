import Link from "next/link";
import { Aviso } from "@/components/Aviso";
import { moverEtapa } from "@/actions/negociacoes";
import { formatarReais } from "@/lib/dinheiro";
import { getDb } from "@/lib/db";
import { ETAPAS, nomeEtapa } from "@/lib/etapas";

type Card = {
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

export default async function Funil({ searchParams }: { searchParams: Promise<{ q?: string; erro?: string; ok?: string }> }) {
  const sp = await searchParams;
  const termo = (sp.q ?? "").trim().toLowerCase();
  const linhas = getDb()
    .prepare(
      `SELECT n.id, n.numero, n.cliente_nome, n.marca, n.modelo, n.uf, n.placa, n.valor_fipe_centavos, n.etapa, u.nome AS vendedor_nome
       FROM negociacoes n JOIN usuarios u ON u.id = n.vendedor_id
       ORDER BY n.atualizada_em DESC`,
    )
    .all() as Card[];
  const filtradas = termo
    ? linhas.filter((item) =>
        `${item.cliente_nome} ${item.marca} ${item.modelo} ${item.placa} ${item.uf}`.toLowerCase().includes(termo),
      )
    : linhas;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", alignItems: "end" }}>
        <div>
          <p className="ajuda" style={{ margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>Negociações</p>
          <h1 style={{ margin: "0.15rem 0" }}>Funil</h1>
        </div>
        <Link className="btn btn-primary" href="/negociacoes/nova">Nova negociação</Link>
      </div>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <form action="/negociacoes" style={{ display: "flex", gap: "0.5rem", margin: "0.6rem 0 1rem", flexWrap: "wrap" }}>
        <label className="campo" style={{ flex: 1, minWidth: "14rem" }}>
          <span>Buscar</span>
          <input name="q" defaultValue={sp.q ?? ""} placeholder="Cliente, placa ou modelo" />
        </label>
        <div style={{ alignSelf: "end" }}>
          <button className="btn btn-ink" type="submit">Buscar</button>
        </div>
      </form>
      <div className="funil">
        {ETAPAS.map((etapa) => {
          const cards = filtradas.filter((item) => item.etapa === etapa.id);
          return (
            <section key={etapa.id} className="coluna">
              <h2>
                {etapa.nome}
                <small className="ajuda">{cards.length}</small>
              </h2>
              {cards.length === 0 ? <p className="ajuda">Nada nesta etapa.</p> : null}
              {cards.map((card) => (
                <article key={card.id} className="ficha">
                  <Link href={`/negociacoes/${card.id}`}>
                    <strong>{card.cliente_nome}</strong>
                    <small>
                      {card.marca} {card.modelo} · {card.uf}
                      <br />
                      {card.placa} · {formatarReais(card.valor_fipe_centavos)}
                      <br />
                      {card.vendedor_nome}
                    </small>
                  </Link>
                  <form action={moverEtapa} style={{ display: "flex", gap: "0.35rem", marginTop: "0.55rem" }}>
                    <input type="hidden" name="id" value={card.id} />
                    <input type="hidden" name="volta" value="/negociacoes" />
                    <select name="etapa" defaultValue={card.etapa} aria-label={`Mover ${card.cliente_nome}`}>
                      {ETAPAS.map((opcao) => (
                        <option key={opcao.id} value={opcao.id}>
                          {opcao.nome}
                        </option>
                      ))}
                    </select>
                    <button className="btn btn-ghost btn-miudo" type="submit">Mover</button>
                  </form>
                  {card.etapa !== "perdida" ? (
                    <form action={moverEtapa} style={{ marginTop: "0.4rem" }}>
                      <input type="hidden" name="id" value={card.id} />
                      <input type="hidden" name="etapa" value="perdida" />
                      <input type="hidden" name="volta" value="/negociacoes" />
                      <label className="campo">
                        <span>Perder</span>
                        <input name="motivo" placeholder="Motivo" />
                      </label>
                      <button className="btn btn-danger btn-miudo" type="submit" style={{ marginTop: "0.35rem" }}>
                        Marcar perdida
                      </button>
                    </form>
                  ) : null}
                </article>
              ))}
            </section>
          );
        })}
      </div>
      <p className="ajuda">Etapa atual de cada card: {ETAPAS.map((etapa) => nomeEtapa(etapa.id)).join(" → ")}.</p>
    </div>
  );
}
