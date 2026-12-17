// Edição de uma regional.
import { notFound } from "next/navigation";
import { excluirRegional, salvarRegional } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { TravaExcluir } from "@/components/TravaExcluir";
import { obterCatalogo } from "@/lib/catalogo";

export default async function EditarRegional({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erro?: string; ok?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const regional = obterCatalogo().regionais.find((item) => item.id === id);
  if (!regional) notFound();
  return (
    <div className="centro-edicao">
    <form action={salvarRegional} className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="lista-topo">
        <h2>Editar {regional.nome}</h2>
      </div>
      <input type="hidden" name="id" value={regional.id} />
      <label className="campo"><span>Nome</span><input name="nome" defaultValue={regional.nome} /></label>
      <label className="campo"><span>Estados</span><input name="ufs" defaultValue={regional.ufs.join(", ")} /></label>
      <BotaoSubmit pergunta="Salvar as alterações desta regional?">Salvar</BotaoSubmit>
    </form>
    <form action={excluirRegional} className="cartao excluir-fora">
      <p className="ajuda" style={{ margin: 0 }}>Excluir fica separado de salvar.</p>
      <input type="hidden" name="id" value={regional.id} />
      <TravaExcluir rotulo="Confirmo que quero excluir esta regional">
        <BotaoSubmit variante="danger" pergunta="Excluir esta regional?">Excluir</BotaoSubmit>
      </TravaExcluir>
    </form>
    </div>
  );
}
