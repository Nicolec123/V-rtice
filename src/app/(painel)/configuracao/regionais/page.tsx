import { excluirRegional, salvarRegional } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { obterCatalogo } from "@/lib/catalogo";

export default async function Regionais({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const sp = await searchParams;
  const regionais = obterCatalogo().regionais;
  return (
    <div>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <p className="ajuda">Cada estado pertence a uma regional só. A cotação descobre a regional pelo estado de circulação.</p>
      <div className="grade">
        {regionais.map((regional) => (
          <form key={regional.id} action={salvarRegional} className="cartao" style={{ padding: "0.9rem", display: "grid", gap: "0.6rem" }}>
            <input type="hidden" name="id" value={regional.id} />
            <strong>{regional.id}</strong>
            <label className="campo">
              <span>Nome</span>
              <input name="nome" defaultValue={regional.nome} />
            </label>
            <label className="campo">
              <span>Estados</span>
              <input name="ufs" defaultValue={regional.ufs.join(", ")} />
            </label>
            <div style={{ display: "flex", gap: "0.4rem" }}>
              <BotaoSubmit>Salvar</BotaoSubmit>
              <button className="btn btn-danger" type="submit" formAction={excluirRegional}>
                Excluir
              </button>
            </div>
          </form>
        ))}
        <form action={salvarRegional} className="cartao" style={{ padding: "0.9rem", display: "grid", gap: "0.6rem" }}>
          <h2 style={{ margin: 0 }}>Nova regional</h2>
          <input type="hidden" name="novo" value="1" />
          <label className="campo">
            <span>Código</span>
            <input name="id" placeholder="litoral" required />
          </label>
          <label className="campo">
            <span>Nome</span>
            <input name="nome" required />
          </label>
          <label className="campo">
            <span>Estados</span>
            <input name="ufs" placeholder="SP, RJ" required />
          </label>
          <BotaoSubmit>Criar regional</BotaoSubmit>
        </form>
      </div>
    </div>
  );
}
