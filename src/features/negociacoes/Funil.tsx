import Link from "next/link";
import { Aviso } from "@/components/Aviso";
import { QuadroFunil } from "@/features/negociacoes/QuadroFunil";
import { Paginacao } from "@/shared/ui/Paginacao";
import { TituloPagina } from "@/shared/ui/TituloPagina";
import { formatarData } from "@/lib/datas";
import { getDb } from "@/lib/db";
import { ETAPAS, etapaValida, nomeEtapa } from "@/lib/etapas";
import { diaSp } from "@/lib/hoje";

const TAMANHOS_PAGINA = new Set([20, 50, 100]);

/** O que cada card do funil precisa mostrar. A query fica nesta feature, não na rota. */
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
  atualizada_em: string;
};

function dataValida(valor: string | undefined): string {
  return valor && /^\d{4}-\d{2}-\d{2}$/.test(valor) ? valor : "";
}

export async function Funil({ searchParams }: { searchParams: Promise<{ q?: string; erro?: string; ok?: string; etapa?: string; visao?: string; de?: string; ate?: string; pagina?: string; por?: string }> }) {
  const sp = await searchParams;
  const termo = (sp.q ?? "").trim().toLowerCase();
  const de = dataValida(sp.de);
  const ate = dataValida(sp.ate);
  const porPedido = Number(sp.por);
  const por = TAMANHOS_PAGINA.has(porPedido) ? porPedido : 20;
  const paginaPedida = Math.max(1, Number(sp.pagina) || 1);
  // Ver no início manda a etapa ou a visão. Sem isso, o funil abre inteiro.
  const etapa = sp.etapa && etapaValida(sp.etapa) ? sp.etapa : "";
  const visaoAbertas = !etapa && sp.visao === "abertas";
  const linhas = getDb()
    .prepare(
      `SELECT n.id, n.numero, n.cliente_nome, n.marca, n.modelo, n.uf, n.placa, n.valor_fipe_centavos, n.etapa, n.atualizada_em, u.nome AS vendedor_nome
       FROM negociacoes n JOIN usuarios u ON u.id = n.vendedor_id
       ORDER BY n.atualizada_em DESC`,
    )
    .all() as Card[];
  // A busca é explícita: só filtra quando a pessoa envia o formulário.
  const abertas = new Set(["novo_lead", "cotacao", "em_negociacao"]);
  const filtradas = linhas.filter((item) => {
    const dia = diaSp(item.atualizada_em);
    // Fora do período escolhido no início.
    if (de && dia < de) return false;
    if (ate && dia > ate) return false;
    // Busca por cliente, marca, modelo, placa ou estado.
    if (termo && !`${item.cliente_nome} ${item.marca} ${item.modelo} ${item.placa} ${item.uf}`.toLowerCase().includes(termo)) return false;
    if (visaoAbertas) return abertas.has(item.etapa);
    if (etapa) return item.etapa === etapa;
    return true;
  });
  const etapasVisiveis = etapa
    ? ETAPAS.filter((item) => item.id === etapa)
    : visaoAbertas
      ? [{ id: "abertas", nome: "Abertas", pista: "Ainda no funil" }]
      : ETAPAS;
  const filtroDoInicio = Boolean(etapa || visaoAbertas);
  // Qualquer filtro do início vira grade: abertas, vendas, perdidas e as outras etapas.
  const grade = filtroDoInicio;
  const paginas = filtradas.length === 0 ? 1 : Math.ceil(filtradas.length / por);
  const pagina = Math.min(paginaPedida, paginas);
  const cardsDaTela = grade ? filtradas.slice((pagina - 1) * por, pagina * por) : filtradas;
  const extrasPagina: Record<string, string> = {};
  if (sp.q) extrasPagina.q = sp.q;
  if (etapa) extrasPagina.etapa = etapa;
  if (visaoAbertas) extrasPagina.visao = "abertas";
  if (de) extrasPagina.de = de;
  if (ate) extrasPagina.ate = ate;
  const rotuloFiltro = visaoAbertas
    ? "Mostrando só as abertas."
    : etapa === "perdida"
      ? "Mostrando só as perdidas."
      : etapa === "venda"
        ? "Mostrando só as vendas."
        : `Mostrando só: ${nomeEtapa(etapa)}.`;
  const todosDoFunil = () => {
    const params = new URLSearchParams();
    if (sp.q) params.set("q", sp.q);
    if (de) params.set("de", de);
    if (ate) params.set("ate", ate);
    const texto = params.toString();
    return texto ? `/negociacoes?${texto}` : "/negociacoes";
  };

  return (
    <div className="funil-pagina">
      <TituloPagina
        olho="Negociações"
        titulo="Funil"
        subtitulo="Clique no card para abrir a negociação."
        acao={
          <Link className="btn btn-primary" href="/negociacoes/nova">
            Nova negociação
          </Link>
        }
      />
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="funil-quadro">
        <form action="/negociacoes" className="filtro-discreto">
          {de ? <input type="hidden" name="de" value={de} /> : null}
          {ate ? <input type="hidden" name="ate" value={ate} /> : null}
          {visaoAbertas ? <input type="hidden" name="visao" value="abertas" /> : null}
          {etapa ? <input type="hidden" name="etapa" value={etapa} /> : null}
          <label className="campo">
            <span>Buscar</span>
            <input name="q" defaultValue={sp.q ?? ""} placeholder="Cliente, placa ou modelo" />
          </label>
          <button className="btn btn-ink" type="submit">
            Buscar
          </button>
        </form>
        {filtroDoInicio ? (
          <div className="funil-filtro">
            <p className="ajuda">{rotuloFiltro}</p>
            <Link className="btn btn-ink" href={todosDoFunil()}>Ver todos itens do funil</Link>
          </div>
        ) : null}
        {de || ate ? (
          <p className="ajuda funil-periodo">Período do início: {de ? formatarData(de) : "…"} até {ate ? formatarData(ate) : "…"}. <Link href="/negociacoes">Ver o funil inteiro</Link></p>
        ) : null}
        <QuadroFunil
          cards={cardsDaTela}
          etapas={etapasVisiveis.map((item) => ({ id: item.id, nome: item.nome, pista: item.pista }))}
          grade={grade}
          total={grade ? filtradas.length : undefined}
        />
        {grade ? <Paginacao pagina={pagina} total={filtradas.length} por={por} caminho="/negociacoes" extras={extrasPagina} /> : null}
      </div>
    </div>
  );
}
