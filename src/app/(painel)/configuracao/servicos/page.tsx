import { excluirServico, salvarServico } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { obterCatalogo } from "@/lib/catalogo";

export default async function Servicos({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const sp = await searchParams;
  const servicos = obterCatalogo().servicos;
  return (
    <div>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="grade">
        {servicos.map((servico) => (
          <form key={servico.id} action={salvarServico} className="cartao" style={{ padding: "0.8rem", display: "grid", gap: "0.5rem" }}>
            <input type="hidden" name="id" value={servico.id} />
            <label className="campo"><span>Nome</span><input name="nome" defaultValue={servico.nome} /></label>
            <label className="campo"><span>Tipo</span><input name="tipo" defaultValue={servico.tipo} /></label>
            <div style={{ display: "flex", gap: "0.4rem" }}>
              <BotaoSubmit>Salvar</BotaoSubmit>
              <button className="btn btn-danger" type="submit" formAction={excluirServico}>Excluir</button>
            </div>
          </form>
        ))}
        <form action={salvarServico} className="cartao" style={{ padding: "0.8rem", display: "grid", gap: "0.5rem" }}>
          <h2 style={{ margin: 0 }}>Novo serviço</h2>
          <input type="hidden" name="novo" value="1" />
          <label className="campo"><span>Código</span><input name="id" required placeholder="carro_reserva_extra" /></label>
          <label className="campo"><span>Nome</span><input name="nome" required /></label>
          <label className="campo"><span>Tipo</span><input name="tipo" defaultValue="cobertura" /></label>
          <BotaoSubmit>Criar serviço</BotaoSubmit>
        </form>
      </div>
    </div>
  );
}
