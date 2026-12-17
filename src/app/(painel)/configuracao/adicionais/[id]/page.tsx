// Edição de um adicional que já existe.
import { notFound } from "next/navigation";
import { excluirAdicional, salvarAdicional } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { TravaExcluir } from "@/components/TravaExcluir";
import { obterCatalogo } from "@/lib/catalogo";
import { centavosParaCampo } from "@/lib/dinheiro";

export default async function EditarAdicional({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erro?: string; ok?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const catalogo = obterCatalogo();
  const adicional = catalogo.adicionais.find((item) => item.id === id);
  if (!adicional) notFound();
  return (
    <div className="centro-edicao">
    <form action={salvarAdicional} className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="lista-topo">
        <h2>Editar {adicional.nome}</h2>
      </div>
      <input type="hidden" name="id" value={adicional.id} />
      <label className="campo"><span>Nome</span><input name="nome" defaultValue={adicional.nome} /></label>
      <label className="campo"><span>Preço padrão</span><input name="preco" defaultValue={centavosParaCampo(adicional.preco_centavos)} /></label>
      <div>
        <p className="ajuda" style={{ margin: "0 0 0.3rem" }}>Não pode ir junto com</p>
        {catalogo.adicionais.filter((outro) => outro.id !== adicional.id).map((outro) => (
          <label key={outro.id} className="check">
            <input type="checkbox" name="conflito" value={outro.id} defaultChecked={adicional.conflita_com.includes(outro.id)} />
            <span>{outro.nome}</span>
          </label>
        ))}
      </div>
      <BotaoSubmit pergunta="Salvar este adicional?">Salvar</BotaoSubmit>
    </form>
    <form action={excluirAdicional} className="cartao excluir-fora">
      <p className="ajuda" style={{ margin: 0 }}>Excluir fica separado de salvar.</p>
      <input type="hidden" name="id" value={adicional.id} />
      <TravaExcluir rotulo="Confirmo que quero excluir este adicional">
        <BotaoSubmit variante="danger" pergunta="Excluir este adicional?">Excluir</BotaoSubmit>
      </TravaExcluir>
    </form>
    </div>
  );
}
