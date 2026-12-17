// Formulário de uma faixa nova dentro da tabela.
import Link from "next/link";
import { notFound } from "next/navigation";
import { salvarFaixas } from "@/actions/config";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { CamposFaixa } from "@/features/configuracao/CamposFaixa";
import { obterCatalogo } from "@/lib/catalogo";

export default async function NovaFaixa({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const catalogo = obterCatalogo();
  const tabela = catalogo.tabelas.find((item) => item.id === id);
  if (!tabela) notFound();
  const categoria = catalogo.categorias.some((item) => item.id === sp.categoria) ? sp.categoria! : catalogo.categorias[0].id;
  const existentes = tabela.faixas.filter((faixa) => faixa.categoria === categoria);
  const indice = existentes.length;
  const planos = catalogo.planos.map((plano) => ({ id: plano.id, nome: plano.nome }));

  return (
    <form action={salvarFaixas} className="cartao centro-largo" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
      <div className="lista-topo">
        <h2>Nova faixa</h2>
      </div>
      <input type="hidden" name="tabela_id" value={tabela.id} />
      <input type="hidden" name="categoria" value={categoria} />
      <input type="hidden" name="quantidade" value={indice + 1} />
      <input type="hidden" name="comando" value="salvar" />
      {existentes.map((faixa, atual) => (
        <CamposFaixa key={`${faixa.fipe_de_centavos}-${atual}`} faixa={faixa} indice={atual} planos={planos} oculto />
      ))}
      <div className="grade grade-3">
        <label className="campo"><span>FIPE de</span><input name={`de_${indice}`} required placeholder="0,00" /></label>
        <label className="campo"><span>FIPE até</span><input name={`ate_${indice}`} required placeholder="15.000,00" /></label>
        <label className="campo"><span>Adesão da faixa</span><input name={`adesao_${indice}`} placeholder="usa a padrão" /></label>
        <label className="campo">
          <span>Participação</span>
          <select name={`part_${indice}`} defaultValue="fixa">
            <option value="fixa">Fixa, em reais</option>
            <option value="percentual">Percentual da FIPE</option>
          </select>
        </label>
        <label className="campo"><span>Valor ou %</span><input name={`part_valor_${indice}`} defaultValue="0,00" /></label>
        <label className="check" style={{ alignSelf: "center" }}>
          <input type="checkbox" name={`rastreador_${indice}`} value="1" />
          <span>Exige rastreador</span>
        </label>
      </div>
      <div className="grade grade-3">
        {planos.map((plano) => (
          <label key={plano.id} className="campo">
            <span>{plano.nome}</span>
            <input name={`mens_${plano.id}_${indice}`} placeholder="sem este plano" />
          </label>
        ))}
      </div>
      <BotaoSubmit>Criar faixa</BotaoSubmit>
    </form>
  );
}
