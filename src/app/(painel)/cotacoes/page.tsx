// Lista das propostas já geradas, com link público.
import Link from "next/link";
import type { Resultado } from "@/lib/cotacao/tipos";
import { TituloPagina } from "@/shared/ui/TituloPagina";
import { GradeTabela } from "@/shared/ui/GradeTabela";
import { formatarData, formatarDataHora } from "@/lib/datas";
import { formatarReais } from "@/lib/dinheiro";
import { getDb } from "@/lib/db";
import { diaSp } from "@/lib/hoje";

type Linha = {
  numero: number;
  token: string;
  criada_em: string;
  snapshot: string;
  negociacao_id: string;
};

function dataValida(valor: string | undefined): string {
  return valor && /^\d{4}-\d{2}-\d{2}$/.test(valor) ? valor : "";
}

export default async function Cotacoes({ searchParams }: { searchParams: Promise<{ q?: string; de?: string; ate?: string }> }) {
  const sp = await searchParams;
  const termo = (sp.q ?? "").trim().toLowerCase();
  const de = dataValida(sp.de);
  const ate = dataValida(sp.ate);
  const linhas = getDb()
    .prepare("SELECT numero, token, criada_em, snapshot, negociacao_id FROM cotacoes ORDER BY numero DESC")
    .all() as Linha[];
  const visiveis = linhas.filter((linha) => {
    const dia = diaSp(linha.criada_em);
    if (de && dia < de) return false;
    if (ate && dia > ate) return false;
    if (!termo) return true;
    const snap = JSON.parse(linha.snapshot) as { cliente: { nome: string }; veiculo: { marca: string; modelo: string; placa: string } };
    return `${snap.cliente.nome} ${snap.veiculo.marca} ${snap.veiculo.modelo} ${snap.veiculo.placa} ${linha.numero}`.toLowerCase().includes(termo);
  });

  return (
    <div>
      <TituloPagina
        olho="Histórico"
        titulo="Cotações"
        subtitulo={
          <>
            Cada linha é um retrato que não muda. <strong>Abrir a proposta não pede login.</strong>
          </>
        }
      />
      <div className="cartao lista-caixa">
      <form action="/cotacoes" className="filtro-discreto">
        {de ? <input type="hidden" name="de" value={de} /> : null}
        {ate ? <input type="hidden" name="ate" value={ate} /> : null}
        <label className="campo">
          <span>Buscar</span>
          <input name="q" defaultValue={sp.q ?? ""} placeholder="Cliente, placa ou número" />
        </label>
        <button className="btn btn-ink" type="submit">Buscar</button>
      </form>
      <div style={{ overflow: "auto" }}>
          <GradeTabela
            colunas={[
              { chave: "numero", nome: "Número" },
              { chave: "cliente", nome: "Cliente" },
              { chave: "veiculo", nome: "Veículo" },
              { chave: "plano", nome: "Plano" },
              { chave: "mensalidade", nome: "Mensalidade" },
              { chave: "validade", nome: "Validade" },
              { chave: "acao", nome: "Ações", ordena: false },
            ]}
            linhas={visiveis.map((linha) => {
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
              return {
                id: linha.token,
                ordem: {
                  numero: String(linha.numero).padStart(8, "0"),
                  cliente: snap.cliente.nome,
                  veiculo: `${snap.veiculo.marca} ${snap.veiculo.modelo}`,
                  plano: plano?.nome ?? "",
                  mensalidade: String(plano?.mensalidade_final_centavos ?? 0).padStart(12, "0"),
                  validade: resultado.status === "erro" ? "" : resultado.valida_ate,
                },
                celulas: [
                  snap.numero,
                  <span key="c"><Link href={`/negociacoes/${linha.negociacao_id}`}>{snap.cliente.nome}</Link><div className="ajuda">{formatarDataHora(linha.criada_em)}</div></span>,
                  <span key="v">{snap.veiculo.marca} {snap.veiculo.modelo}<div className="ajuda">{snap.veiculo.placa}</div></span>,
                  plano ? plano.nome : resultado.status === "fora_da_tabela" ? "Fora da tabela" : "—",
                  plano ? formatarReais(plano.mensalidade_final_centavos) : "—",
                  resultado.status === "erro" ? "—" : formatarData(resultado.valida_ate),
                  <Link key="p" className="acao-faixa" href={`/p/${linha.token}`}>Proposta</Link>,
                ],
              };
            })}
          />
      </div>
      </div>
    </div>
  );
}
