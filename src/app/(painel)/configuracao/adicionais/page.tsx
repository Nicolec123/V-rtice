import { excluirAdicional, salvarAdicional } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { obterCatalogo } from "@/lib/catalogo";
import { centavosParaCampo } from "@/lib/dinheiro";

export default async function Adicionais({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const sp = await searchParams;
  const adicionais = obterCatalogo().adicionais;
  return (
    <div>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <p className="ajuda">O preço daqui é o padrão. O valor cobrado na cotação é o que está marcado na composição do plano.</p>
      <div className="grade">
        {adicionais.map((adicional) => (
          <form key={adicional.id} action={salvarAdicional} className="cartao" style={{ padding: "0.8rem", display: "grid", gap: "0.5rem" }}>
            <input type="hidden" name="id" value={adicional.id} />
            <label className="campo"><span>Nome</span><input name="nome" defaultValue={adicional.nome} /></label>
            <label className="campo"><span>Preço padrão</span><input name="preco" defaultValue={centavosParaCampo(adicional.preco_centavos)} /></label>
            <div>
              <p className="ajuda" style={{ margin: "0 0 0.3rem" }}>Não pode ir junto com</p>
              {adicionais.filter((outro) => outro.id !== adicional.id).map((outro) => (
                <label key={outro.id} className="check">
                  <input type="checkbox" name="conflito" value={outro.id} defaultChecked={adicional.conflita_com.includes(outro.id)} />
                  <span>{outro.nome}</span>
                </label>
              ))}
            </div>
            <div style={{ display: "flex", gap: "0.4rem" }}>
              <BotaoSubmit>Salvar</BotaoSubmit>
              <button className="btn btn-danger" type="submit" formAction={excluirAdicional}>Excluir</button>
            </div>
          </form>
        ))}
        <form action={salvarAdicional} className="cartao" style={{ padding: "0.8rem", display: "grid", gap: "0.5rem" }}>
          <h2 style={{ margin: 0 }}>Novo adicional</h2>
          <input type="hidden" name="novo" value="1" />
          <label className="campo"><span>Código</span><input name="id" required /></label>
          <label className="campo"><span>Nome</span><input name="nome" required /></label>
          <label className="campo"><span>Preço</span><input name="preco" defaultValue="0,00" required /></label>
          <BotaoSubmit>Criar adicional</BotaoSubmit>
        </form>
      </div>
    </div>
  );
}
