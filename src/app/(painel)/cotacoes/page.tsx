import Link from "next/link";
import type { Resultado } from "@/lib/cotacao/tipos";
import { formatarData, formatarDataHora } from "@/lib/datas";
import { formatarReais } from "@/lib/dinheiro";
import { getDb } from "@/lib/db";

type Linha = {
  numero: number;
  token: string;
  criada_em: string;
  snapshot: string;
  negociacao_id: string;
};

export default async function Cotacoes({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const sp = await searchParams;
  const termo = (sp.q ?? "").trim().toLowerCase();
  const linhas = getDb()
    .prepare("SELECT numero, token, criada_em, snapshot, negociacao_id FROM cotacoes ORDER BY numero DESC")
    .all() as Linha[];
  const visiveis = linhas.filter((linha) => {
    if (!termo) return true;
    const snap = JSON.parse(linha.snapshot) as { cliente: { nome: string }; veiculo: { marca: string; modelo: string; placa: string } };
    return `${snap.cliente.nome} ${snap.veiculo.marca} ${snap.veiculo.modelo} ${snap.veiculo.placa} ${linha.numero}`.toLowerCase().includes(termo);
  });

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>Cotações</h1>
      <p style={{ color: "var(--color-ink-soft)" }}>Cada linha é um retrato. Abrir a proposta não pede login.</p>
      <form action="/cotacoes" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        <label className="campo" style={{ flex: 1, minWidth: "14rem" }}>
          <span>Buscar</span>
          <input name="q" defaultValue={sp.q ?? ""} placeholder="Cliente, placa ou número" />
        </label>
        <div style={{ alignSelf: "end" }}>
          <button className="btn btn-ink" type="submit">Buscar</button>
        </div>
      </form>
      {visiveis.length === 0 ? (
        <div className="cartao" style={{ padding: "1rem" }}>
          <p>Nenhuma cotação gravada com esse filtro.</p>
          <Link className="btn btn-primary" href="/negociacoes/nova">Nova negociação</Link>
        </div>
      ) : (
        <div className="cartao" style={{ overflow: "auto" }}>
          <table className="tabela-dados">
            <thead>
              <tr>
                <th>Número</th>
                <th>Cliente</th>
                <th>Veículo</th>
                <th>Plano</th>
                <th>Mensalidade</th>
                <th>Validade</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {visiveis.map((linha) => {
                const snap = JSON.parse(linha.snapshot) as {
                  numero: string;
                  cliente: { nome: string };
                  veiculo: { marca: string; modelo: string; placa: string };
                  resultado: Resultado;
                };
                const resultado = snap.resultado;
                const plano =
                  resultado.status === "ok"
                    ? resultado.planos.find((item) => item.selecionado) ?? resultado.planos[0]
                    : null;
                return (
                  <tr key={linha.token}>
                    <td>{snap.numero}</td>
                    <td>
                      <Link href={`/negociacoes/${linha.negociacao_id}`}>{snap.cliente.nome}</Link>
                      <div className="ajuda">{formatarDataHora(linha.criada_em)}</div>
                    </td>
                    <td>
                      {snap.veiculo.marca} {snap.veiculo.modelo}
                      <div className="ajuda">{snap.veiculo.placa}</div>
                    </td>
                    <td>{plano ? plano.nome : resultado.status === "fora_da_tabela" ? "Fora da tabela" : "—"}</td>
                    <td>{plano ? formatarReais(plano.mensalidade_final_centavos) : "—"}</td>
                    <td>{resultado.status === "erro" ? "—" : formatarData(resultado.valida_ate)}</td>
                    <td>
                      <Link href={`/p/${linha.token}`}>Proposta</Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
