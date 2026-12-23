// Início. Mostra o que está pra fazer hoje e as negociações recentes.
import Link from "next/link";
import { Aviso } from "@/components/Aviso";
import { TituloPagina } from "@/shared/ui/TituloPagina";
import { GradeTabela } from "@/shared/ui/GradeTabela";
import { formatarData, formatarDataHora } from "@/lib/datas";
import { getDb } from "@/lib/db";
import { diaSp, hojeSp } from "@/lib/hoje";
import { nomeEtapa } from "@/lib/etapas";
import { formatarReais } from "@/lib/dinheiro";

type Neg = {
  id: string;
  numero: number;
  cliente_nome: string;
  marca: string;
  modelo: string;
  uf: string;
  valor_fipe_centavos: number;
  etapa: string;
  atualizada_em: string;
};

function dataValida(valor: string | undefined): string {
  return valor && /^\d{4}-\d{2}-\d{2}$/.test(valor) ? valor : "";
}

// Função que calcula o início e o fim de um mês.
function mesSp(base: string, deslocamento: number): { de: string; ate: string } {
  const [ano, mes] = base.split("-").map(Number);
  const inicio = new Date(Date.UTC(ano, mes - 1 + deslocamento, 1));
  const fim = new Date(Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth() + 1, 0));//
  const iso = (data: Date) => data.toISOString().slice(0, 10);
  return { de: iso(inicio), ate: iso(fim) };
}

// Página inicial. Mostra o que está pra fazer hoje e as negociações recentes.
export default async function Inicio({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string; ok?: string; periodo?: string; de?: string; ate?: string }>;
}) {
  const sp = await searchParams;
  const db = getDb();
  const hoje = hojeSp();
  // O atalho de mês ganha das datas digitadas.
  const periodo = sp.periodo === "mes" || sp.periodo === "anterior" ? sp.periodo : "";// se o período é mês ou anterior, usa o período. Se não, usa as datas digitadas.
  const intervalo = periodo === "mes" ? mesSp(hoje, 0) : periodo === "anterior" ? mesSp(hoje, -1) : { de: dataValida(sp.de), ate: dataValida(sp.ate) };// se o período é mês, usa o mês atual. Se não, usa o mês anterior. Se não, usa as datas digitadas. Converte as datas para o formato de data.
  const de = intervalo.de;// data de início.
  const ate = intervalo.ate;// data de fim.
  const noDia = (iso: string) => {
    const dia = diaSp(iso);// converte a data para o formato de data.
    if (de && dia < de) return false; // verifica se a data é válida.
    if (ate && dia > ate) return false; // verifica se a data é válida.
    return true;
  };
  const rotulo = periodo === "mes" ? "Mês atual" : periodo === "anterior" ? "Mês anterior" : de || ate ? `${de ? formatarData(de) : "…"} até ${ate ? formatarData(ate) : "…"}` : "Todos os períodos";// se o período é mês, mostra "Mês atual". Se não, mostra "Mês anterior". Se não, mostra as datas digitadas.

  const negociacoes = db
    .prepare(
      `SELECT id, numero, cliente_nome, marca, modelo, uf, valor_fipe_centavos, etapa, atualizada_em
       FROM negociacoes ORDER BY atualizada_em DESC`,
    )
    .all() as Neg[];// busca todas as negociações.
  const doDia = negociacoes.filter((item) => noDia(item.atualizada_em));
  const cotacoes = db.prepare("SELECT token, criada_em FROM cotacoes ORDER BY numero DESC").all() as { token: string; criada_em: string }[];// busca todas as cotas.
  const cotacoesDia = cotacoes.filter((item) => noDia(item.criada_em));
  const propostasHoje = de || ate ? cotacoesDia.length : cotacoes.filter((item) => diaSp(item.criada_em) === hoje).length;// se a data de início ou fim é válida, mostra o número de cotas do dia. Se não, mostra o número de cotas do dia.

  const contar = (etapa: string) => doDia.filter((item) => item.etapa === etapa).length;
  // Aberta é o que ainda não virou venda nem perda.
  const abertasLista = doDia.filter((item) => item.etapa === "novo_lead" || item.etapa === "cotacao" || item.etapa === "em_negociacao");
  const vendasLista = doDia.filter((item) => item.etapa === "venda");
  const perdidasLista = doDia.filter((item) => item.etapa === "perdida");
  const comPeriodo = (caminho: string, extra: Record<string, string>) => {
    const params = new URLSearchParams(extra);//extra: extra: parâmetros da consulta.
    if (de) params.set("de", de);
    if (ate) params.set("ate", ate);
    const texto = params.toString();
    return texto ? `${caminho}?${texto}` : caminho;
  };
  const cartoes = [
    { nome: "Abertas", valor: abertasLista.length, pista: "Ainda no funil", href: abertasLista.length ? comPeriodo("/negociacoes", { visao: "abertas" }) : "" },
    {
      nome: "Propostas",
      valor: cotacoesDia.length,
      pista: de || ate ? `${propostasHoje} no período` : `${propostasHoje} geradas hoje`,
      href: cotacoesDia.length ? comPeriodo("/cotacoes", {}) : "",
    },
    { nome: "Vendas", valor: contar("venda"), pista: "Fecharam", href: vendasLista.length ? comPeriodo("/negociacoes", { etapa: "venda" }) : "" },
    { nome: "Perdidas", valor: contar("perdida"), pista: "Com motivo", href: perdidasLista.length ? comPeriodo("/negociacoes", { etapa: "perdida" }) : "" },
  ];
  const recentes = doDia;

  return (
    <div>
      <TituloPagina
        olho="Mesa de hoje"
        titulo="O que está na mesa"
        subtitulo="Os números são o volume do período. O preço de cada veículo fica na negociação."
        acao={
          <div className="atalhos">
            <Link className="btn btn-primary" href="/negociacoes/nova">Nova negociação</Link>
            <Link className="btn btn-ghost" href="/negociacoes">Ir para o funil</Link>
          </div>
        }
      />
      {/* Vendedor que tentou abrir a configuração cai aqui com este aviso. */}
      {sp.aviso === "sem-permissao" ? <Aviso erro="Configuração é só de quem administra." /> : <Aviso ok={sp.ok} />}
      <form className="cartao filtro-periodo" method="get">
        <div className="chips">
          <Link className={periodo === "mes" ? "ativo" : ""} href="/?periodo=mes">Mês atual</Link>
          <Link className={periodo === "anterior" ? "ativo" : ""} href="/?periodo=anterior">Mês anterior</Link>
          <Link className={!periodo && !de && !ate ? "ativo" : ""} href="/">Todos</Link>
        </div>
        <div className="filtro-datas">
          <label className="campo">
            <span>De</span>
            <input type="date" name="de" defaultValue={de} />
          </label>
          <label className="campo">
            <span>Até</span>
            <input type="date" name="ate" defaultValue={ate} />
          </label>
          <button className="btn btn-ink" type="submit">Buscar</button>
        </div>
        <p className="ajuda">{rotulo}</p>
      </form>
      <section className="grade-metricas">
        {cartoes.map((cartao) => (
          <article key={cartao.nome} className="cartao metrica">
            <p>{cartao.nome}</p>
            <strong>{cartao.valor}</strong>
            <span>{cartao.pista}</span>
            {cartao.href ? <Link className="ver-canto" href={cartao.href}>Ver</Link> : null}
          </article>
        ))}
      </section>
      <section className="bloco">
        <div className="bloco-topo">
          <h2>Negociações recentes</h2>
        </div>
        <div className="cartao" style={{ overflow: "auto" }}>
            <GradeTabela
              colunas={[
                { chave: "cliente", nome: "Cliente" },
                { chave: "veiculo", nome: "Veículo" },
                { chave: "fipe", nome: "FIPE" },
                { chave: "etapa", nome: "Etapa" },
                { chave: "quando", nome: "Atualizada" },
              ]}
              linhas={recentes.map((item) => ({
                id: item.id,
                ordem: {
                  cliente: item.cliente_nome,
                  veiculo: `${item.marca} ${item.modelo}`,
                  fipe: String(item.valor_fipe_centavos).padStart(12, "0"),
                  etapa: nomeEtapa(item.etapa),
                  quando: item.atualizada_em,
                },
                celulas: [
                  <span key="c">
                    <Link href={`/negociacoes/${item.id}`}><strong>{item.cliente_nome}</strong></Link>
                    <div className="ajuda">NEG-{String(item.numero).padStart(4, "0")}</div>
                  </span>,
                  <span key="v">{item.marca} {item.modelo}<div className="ajuda">{item.uf}</div></span>,
                  formatarReais(item.valor_fipe_centavos),
                  nomeEtapa(item.etapa),
                  formatarDataHora(item.atualizada_em),
                ],
              }))}
            />
        </div>
      </section>
    </div>
  );
}
