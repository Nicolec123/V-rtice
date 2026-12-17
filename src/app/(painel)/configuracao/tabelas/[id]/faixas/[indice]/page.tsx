// Edição de uma faixa. O índice é a posição dela na lista.
import Link from "next/link";
import { notFound } from "next/navigation";
import { salvarFaixas } from "@/actions/config";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { TravaExcluir } from "@/components/TravaExcluir";
import { CamposFaixa } from "@/features/configuracao/CamposFaixa";
import { obterCatalogo } from "@/lib/catalogo";

export default async function EditarFaixa({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; indice: string }>;
  searchParams: Promise<{ categoria?: string; erro?: string; ok?: string }>;
}) {
  const { id, indice: indiceTexto } = await params;
  const sp = await searchParams;
  const indice = Number(indiceTexto);
  const catalogo = obterCatalogo();
  const tabela = catalogo.tabelas.find((item) => item.id === id);
  if (!tabela || !Number.isInteger(indice) || indice < 0) notFound();
  const categoria = catalogo.categorias.some((item) => item.id === sp.categoria) ? sp.categoria! : catalogo.categorias[0].id;
  const existentes = tabela.faixas.filter((faixa) => faixa.categoria === categoria);
  const faixa = existentes[indice];
  if (!faixa) notFound();
  const planos = catalogo.planos.map((plano) => ({ id: plano.id, nome: plano.nome }));
  const nomeCategoria = catalogo.categorias.find((item) => item.id === categoria)?.nome ?? categoria;

  return (
    <div className="centro-edicao">
      <form action={salvarFaixas} className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
        <div className="lista-topo">
          <div>
            <h2>Faixa {indice + 1}</h2>
            <p className="ajuda" style={{ margin: "0.2rem 0 0" }}>{tabela.nome} · {nomeCategoria}</p>
          </div>
          <span />
        </div>
        <input type="hidden" name="tabela_id" value={tabela.id} />
        <input type="hidden" name="categoria" value={categoria} />
        <input type="hidden" name="quantidade" value={existentes.length} />
        <input type="hidden" name="comando" value="salvar" />
        {existentes.map((item, atual) => (
          <CamposFaixa key={atual} faixa={item} indice={atual} planos={planos} oculto={atual !== indice} />
        ))}
        <BotaoSubmit pergunta="Salvar esta faixa? As outras faixas da categoria permanecem.">Salvar faixa</BotaoSubmit>
      </form>
      <form action={salvarFaixas} className="cartao excluir-fora">
        <input type="hidden" name="tabela_id" value={tabela.id} />
        <input type="hidden" name="categoria" value={categoria} />
        <input type="hidden" name="quantidade" value={existentes.length} />
        <input type="hidden" name="comando" value={`remover:${indice}`} />
        {existentes.map((item, atual) =>
          atual === indice ? null : <CamposFaixa key={atual} faixa={item} indice={atual} planos={planos} oculto />,
        )}
        <TravaExcluir rotulo="Confirmo que quero remover esta faixa">
          <BotaoSubmit variante="danger" pergunta="Remover esta faixa da tabela?">Remover esta faixa</BotaoSubmit>
        </TravaExcluir>
      </form>
    </div>
  );
}
