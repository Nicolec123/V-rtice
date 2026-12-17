// Edição de um serviço.
import { notFound } from "next/navigation";
import { excluirServico, salvarServico } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { TravaExcluir } from "@/components/TravaExcluir";
import { obterCatalogo } from "@/lib/catalogo";

export default async function EditarServico({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erro?: string; ok?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const servico = obterCatalogo().servicos.find((item) => item.id === id);
  if (!servico) notFound();
  return (
    <div className="centro-edicao">
    <form action={salvarServico} className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="lista-topo">
        <h2>Editar {servico.nome}</h2>
      </div>
      <input type="hidden" name="id" value={servico.id} />
      <label className="campo"><span>Nome</span><input name="nome" defaultValue={servico.nome} /></label>
      <label className="campo"><span>Tipo</span><input name="tipo" defaultValue={servico.tipo} /></label>
      <BotaoSubmit pergunta="Salvar este serviço?">Salvar</BotaoSubmit>
    </form>
    <form action={excluirServico} className="cartao excluir-fora">
      <p className="ajuda" style={{ margin: 0 }}>Excluir fica separado de salvar.</p>
      <input type="hidden" name="id" value={servico.id} />
      <TravaExcluir rotulo="Confirmo que quero excluir este serviço">
        <BotaoSubmit variante="danger" pergunta="Excluir este serviço?">Excluir</BotaoSubmit>
      </TravaExcluir>
    </form>
    </div>
  );
}
