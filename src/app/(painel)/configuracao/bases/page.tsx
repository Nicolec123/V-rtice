// Lista das bases. A base diz quais regionais o vendedor pode cotar.
import Link from "next/link";
import { Aviso } from "@/components/Aviso";
import { GradeTabela } from "@/shared/ui/GradeTabela";
import { obterCatalogo } from "@/lib/catalogo";

export default async function Bases({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string; q?: string }> }) {
  const sp = await searchParams;
  const catalogo = obterCatalogo();
  const q = (sp.q ?? "").trim().toLowerCase();
  const bases = catalogo.bases.filter((base) => {
    if (!q) return true;
    const regionais = base.regionais.map((id) => catalogo.regionais.find((item) => item.id === id)?.nome ?? id).join(" ");
    return `${base.nome} ${base.id} ${base.publico} ${regionais}`.toLowerCase().includes(q);
  });

  return (
    <div>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="lista-intro">
        <div>
          <h2>Bases</h2>
          <p>A base precisa atender a regional do estado.</p>
        </div>
      </div>
      <div className="cartao lista-caixa">
        <Link className="btn btn-primary" href="/configuracao/bases/nova">Nova base</Link>
        <form className="filtro-discreto" method="get">
          <label className="campo">
            <span>Buscar</span>
            <input name="q" defaultValue={sp.q ?? ""} placeholder="Nome, código ou regional" />
          </label>
          <button className="btn btn-ink" type="submit">Buscar</button>
        </form>
        {bases.length === 0 ? <p className="ajuda">Nenhuma base com esse filtro.</p> : (
          <GradeTabela
            colunas={[
              { chave: "nome", nome: "Base" },
              { chave: "publico", nome: "Público" },
              { chave: "acao", nome: "Ações", ordena: false },
            ]}
            linhas={bases.map((base) => ({
              id: base.id,
              ordem: { nome: base.nome, publico: base.publico },
              celulas: [
                <span key="n">{base.nome}<div className="ajuda">{base.id}</div></span>,
                base.publico === "interno" ? "Interno" : "Externo",
                <Link key="e" className="acao-editar" href={`/configuracao/bases/${base.id}`}>Editar</Link>,
              ],
            }))}
          />
        )}
      </div>
    </div>
  );
}
