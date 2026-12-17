// Lista dos adicionais. Cada um pode somar na mensalidade ou conflitar com outro.
import Link from "next/link";
import { Aviso } from "@/components/Aviso";
import { GradeTabela } from "@/shared/ui/GradeTabela";
import { obterCatalogo } from "@/lib/catalogo";
import { formatarReais } from "@/lib/dinheiro";

export default async function Adicionais({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string; q?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().toLowerCase();
  const adicionais = obterCatalogo().adicionais.filter((adicional) => {
    if (!q) return true;
    return `${adicional.nome} ${adicional.id}`.toLowerCase().includes(q);
  });
  return (
    <div>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="lista-intro">
        <div>
          <h2>Adicionais</h2>
          <p>O preço cobrado na cotação é o da composição do plano.</p>
        </div>
      </div>
      <div className="cartao lista-caixa">
        <Link className="btn btn-primary" href="/configuracao/adicionais/novo">Novo adicional</Link>
        <form className="filtro-discreto" method="get">
          <label className="campo"><span>Buscar</span><input name="q" defaultValue={sp.q ?? ""} placeholder="Nome do adicional" /></label>
          <button className="btn btn-ink" type="submit">Buscar</button>
        </form>
        {adicionais.length === 0 ? <p className="ajuda">Nenhum adicional com esse filtro.</p> : (
          <GradeTabela
            colunas={[
              { chave: "nome", nome: "Adicional" },
              { chave: "preco", nome: "Preço padrão" },
              { chave: "acao", nome: "Ações", ordena: false },
            ]}
            linhas={adicionais.map((adicional) => ({
              id: adicional.id,
              ordem: { nome: adicional.nome, preco: String(adicional.preco_centavos).padStart(12, "0") },
              celulas: [
                adicional.nome,
                formatarReais(adicional.preco_centavos),
                <Link key="e" className="acao-editar" href={`/configuracao/adicionais/${adicional.id}`}>Editar</Link>,
              ],
            }))}
          />
        )}
      </div>
    </div>
  );
}
