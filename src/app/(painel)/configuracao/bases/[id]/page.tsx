// Edição de uma base.
import { notFound } from "next/navigation";
import { excluirBase, salvarBase } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { TravaExcluir } from "@/components/TravaExcluir";
import { obterCatalogo } from "@/lib/catalogo";

export default async function EditarBase({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erro?: string; ok?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const catalogo = obterCatalogo();
  const base = catalogo.bases.find((item) => item.id === id);
  if (!base) notFound();

  return (
    <div className="centro-edicao">
    <form action={salvarBase} className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="lista-topo">
        <h2>Editar {base.nome}</h2>
      </div>
      <input type="hidden" name="id" value={base.id} />
      <p className="ajuda" style={{ margin: 0 }}>Código {base.id}</p>
      <label className="campo"><span>Nome</span><input name="nome" defaultValue={base.nome} /></label>
      <label className="campo">
        <span>Público</span>
        <select name="publico" defaultValue={base.publico}>
          <option value="interno">Interno</option>
          <option value="externo">Externo</option>
        </select>
      </label>
      <div>
        {catalogo.regionais.map((regional) => (
          <label key={regional.id} className="check">
            <input type="checkbox" name="regional" value={regional.id} defaultChecked={base.regionais.includes(regional.id)} />
            <span>{regional.nome}</span>
          </label>
        ))}
      </div>
      <BotaoSubmit pergunta="Salvar as alterações desta base?">Salvar</BotaoSubmit>
    </form>
    <form action={excluirBase} className="cartao excluir-fora">
      <p className="ajuda" style={{ margin: 0 }}>Excluir fica separado de salvar. A base sai do catálogo. Cotações já geradas continuam.</p>
      <input type="hidden" name="id" value={base.id} />
      <TravaExcluir rotulo="Confirmo que quero excluir esta base">
        <BotaoSubmit variante="danger" pergunta="Excluir esta base?">Excluir</BotaoSubmit>
      </TravaExcluir>
    </form>
    </div>
  );
}
