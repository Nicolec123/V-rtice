import Link from "next/link";
import { Aviso } from "@/components/Aviso";
import { formatarDataHora } from "@/lib/datas";
import { getDb } from "@/lib/db";
import { diaSp, hojeSp } from "@/lib/hoje";
import { nomeEtapa } from "@/lib/etapas";
import { formatarReais } from "@/lib/dinheiro";

export default async function Inicio({ searchParams }: { searchParams: Promise<{ aviso?: string; ok?: string }> }) {
  const sp = await searchParams;
  const db = getDb();
  const hoje = hojeSp();
  const etapas = db.prepare("SELECT etapa, COUNT(*) AS n FROM negociacoes GROUP BY etapa").all() as { etapa: string; n: number }[];
  const mapa = Object.fromEntries(etapas.map((item) => [item.etapa, item.n]));
  const abertas = (mapa.novo_lead ?? 0) + (mapa.cotacao ?? 0) + (mapa.em_negociacao ?? 0);
  const propostas = (db.prepare("SELECT COUNT(*) AS n FROM cotacoes").get() as { n: number }).n;
  const propostasHoje = (
    db.prepare("SELECT criada_em FROM cotacoes").all() as { criada_em: string }[]
  ).filter((item) => diaSp(item.criada_em) === hoje).length;
  const recentes = db
    .prepare(
      `SELECT id, numero, cliente_nome, marca, modelo, uf, valor_fipe_centavos, etapa, atualizada_em
       FROM negociacoes ORDER BY atualizada_em DESC LIMIT 8`,
    )
    .all() as {
    id: string;
    numero: number;
    cliente_nome: string;
    marca: string;
    modelo: string;
    uf: string;
    valor_fipe_centavos: number;
    etapa: string;
    atualizada_em: string;
  }[];

  const cartoes = [
    { nome: "Abertas", valor: abertas, pista: "Ainda no funil" },
    { nome: "Propostas", valor: propostas, pista: `${propostasHoje} geradas hoje` },
    { nome: "Vendas", valor: mapa.venda ?? 0, pista: "Fecharam" },
    { nome: "Perdidas", valor: mapa.perdida ?? 0, pista: "Com motivo" },
  ];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", alignItems: "end" }}>
        <div>
          <p className="ajuda" style={{ margin: 0, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Mesa de hoje
          </p>
          <h1 style={{ margin: "0.2rem 0 0", fontSize: "clamp(2rem, 4vw, 3.2rem)" }}>O que está na mesa</h1>
        </div>
        <Link className="btn btn-primary" href="/negociacoes/nova">
          Nova negociação
        </Link>
      </div>
      {sp.aviso === "sem-permissao" ? <Aviso erro="Configuração é só de quem administra." /> : <Aviso ok={sp.ok} />}
      <section className="grade grade-2" style={{ marginTop: "1rem" }}>
        {cartoes.map((cartao) => (
          <article key={cartao.nome} className="cartao" style={{ padding: "1rem 1.1rem" }}>
            <p className="ajuda" style={{ margin: 0 }}>{cartao.nome}</p>
            <p className="preco" style={{ margin: "0.2rem 0" }}>{cartao.valor}</p>
            <p className="ajuda" style={{ margin: 0 }}>{cartao.pista}</p>
          </article>
        ))}
      </section>
      <section style={{ marginTop: "1.4rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <h2 style={{ marginBottom: "0.4rem" }}>Negociações recentes</h2>
          <Link href="/negociacoes">Ver funil</Link>
        </div>
        {recentes.length === 0 ? (
          <div className="cartao" style={{ padding: "1rem" }}>
            <p>Nenhuma negociação ainda. A primeira começa pelo cliente e pelo carro.</p>
            <Link className="btn btn-ink" href="/negociacoes/nova">Começar uma negociação</Link>
          </div>
        ) : (
          <div className="cartao" style={{ overflow: "auto" }}>
            <table className="tabela-dados">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Veículo</th>
                  <th>FIPE</th>
                  <th>Etapa</th>
                  <th>Atualizada</th>
                </tr>
              </thead>
              <tbody>
                {recentes.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Link href={`/negociacoes/${item.id}`}>
                        <strong>{item.cliente_nome}</strong>
                      </Link>
                      <div className="ajuda">NEG-{String(item.numero).padStart(4, "0")}</div>
                    </td>
                    <td>
                      {item.marca} {item.modelo}
                      <div className="ajuda">{item.uf}</div>
                    </td>
                    <td>{formatarReais(item.valor_fipe_centavos)}</td>
                    <td>{nomeEtapa(item.etapa)}</td>
                    <td>{formatarDataHora(item.atualizada_em)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
