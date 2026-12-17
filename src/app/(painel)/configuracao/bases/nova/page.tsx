// Cadastro de uma base de vendas nova.
import Link from "next/link";
import { salvarBase } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { obterCatalogo } from "@/lib/catalogo";

export default async function NovaBase({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const sp = await searchParams;
  const regionais = obterCatalogo().regionais;
  return (
    <form action={salvarBase} className="cartao centro-form" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="lista-topo">
        <h2>Nova base</h2>
      </div>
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
        <p className="ajuda" style={{ marginTop: 0 }}>Regionais que esta base atende</p>
        {regionais.map((regional) => (
          <label key={regional.id} className="check">
            <input type="checkbox" name="regional" value={regional.id} />
            <span>{regional.nome}</span>
          </label>
        ))}
      </div>
      <BotaoSubmit>Criar base</BotaoSubmit>
    </form>
  );
}
