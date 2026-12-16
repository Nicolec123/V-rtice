import { excluirBase, salvarBase } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { obterCatalogo } from "@/lib/catalogo";

export default async function Bases({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const sp = await searchParams;
  const catalogo = obterCatalogo();
  return (
    <div>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <p className="ajuda">A base precisa atender a regional do estado. Se atender uma só, dá para cotar sem informar o estado.</p>
      <div className="grade">
        {catalogo.bases.map((base) => (
          <form key={base.id} action={salvarBase} className="cartao" style={{ padding: "0.9rem", display: "grid", gap: "0.55rem" }}>
            <input type="hidden" name="id" value={base.id} />
            <strong>{base.id}</strong>
            <label className="campo">
              <span>Nome</span>
              <input name="nome" defaultValue={base.nome} />
            </label>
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
            <div style={{ display: "flex", gap: "0.4rem" }}>
              <BotaoSubmit>Salvar</BotaoSubmit>
              <button className="btn btn-danger" type="submit" formAction={excluirBase}>Excluir</button>
            </div>
          </form>
        ))}
        <form action={salvarBase} className="cartao" style={{ padding: "0.9rem", display: "grid", gap: "0.55rem" }}>
          <h2 style={{ margin: 0 }}>Nova base</h2>
          <input type="hidden" name="novo" value="1" />
          <label className="campo"><span>Código</span><input name="id" placeholder="filial-poa" required /></label>
          <label className="campo"><span>Nome</span><input name="nome" required /></label>
          <label className="campo">
            <span>Público</span>
            <select name="publico" defaultValue="externo">
              <option value="interno">Interno</option>
              <option value="externo">Externo</option>
            </select>
          </label>
          <div>
            {catalogo.regionais.map((regional) => (
              <label key={regional.id} className="check">
                <input type="checkbox" name="regional" value={regional.id} />
                <span>{regional.nome}</span>
              </label>
            ))}
          </div>
          <BotaoSubmit>Criar base</BotaoSubmit>
        </form>
      </div>
    </div>
  );
}
