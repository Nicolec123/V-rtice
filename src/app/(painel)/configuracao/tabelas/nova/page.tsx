// Tabela de preço nova. As faixas são cadastradas depois.
import Link from "next/link";
import { criarTabela } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { obterCatalogo } from "@/lib/catalogo";

export default async function NovaTabela({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const sp = await searchParams;
  const catalogo = obterCatalogo();
  return (
    <form action={criarTabela} className="cartao centro-largo" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
      <Aviso erro={sp.erro} />
      <div className="lista-topo">
        <h2>Nova tabela</h2>
      </div>
      <p className="ajuda" style={{ margin: 0 }}>Copia faixas, tetos e a lista de veículos de uma tabela que já existe. Ajuste a vigência para não haver duas vigentes no mesmo dia.</p>
      <div className="grade grade-2">
        <label className="campo"><span>Código</span><input name="id" required placeholder="sul-2027-01-01" /></label>
        <label className="campo"><span>Nome</span><input name="nome" required /></label>
        <label className="campo">
          <span>Regional</span>
          <select name="regional" defaultValue={catalogo.regionais[0]?.id}>
            {catalogo.regionais.map((regional) => (
              <option key={regional.id} value={regional.id}>{regional.nome}</option>
            ))}
          </select>
        </label>
        <label className="campo">
          <span>Copiar de</span>
          <select name="origem" defaultValue={catalogo.tabelas[0]?.id}>
            {catalogo.tabelas.map((item) => (
              <option key={item.id} value={item.id}>{item.nome}</option>
            ))}
          </select>
        </label>
        <label className="campo"><span>Vigente de</span><input type="date" name="vigente_de" required /></label>
      </div>
      <BotaoSubmit>Criar tabela</BotaoSubmit>
    </form>
  );
}
