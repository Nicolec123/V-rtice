// Lista das regionais. Cada estado fica em uma só.
import Link from "next/link";
import { Aviso } from "@/components/Aviso";
import { GradeTabela } from "@/shared/ui/GradeTabela";
import { obterCatalogo } from "@/lib/catalogo";

export default async function Regionais({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string; q?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().toLowerCase();
  const regionais = obterCatalogo().regionais.filter((regional) => {
    if (!q) return true;
    return `${regional.nome} ${regional.id} ${regional.ufs.join(" ")}`.toLowerCase().includes(q);
  });

  return (
    <div>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="lista-intro">
        <div>
          <h2>Regionais</h2>
          <p>Cada estado pertence a uma regional só.</p>
        </div>
      </div>
      <div className="cartao lista-caixa">
        <Link className="btn btn-primary" href="/configuracao/regionais/nova">Nova regional</Link>
        <form className="filtro-discreto" method="get">
          <label className="campo">
            <span>Buscar</span>
            <input name="q" defaultValue={sp.q ?? ""} placeholder="Nome, código ou estado" />
          </label>
          <button className="btn btn-ink" type="submit">Buscar</button>
        </form>
        {regionais.length === 0 ? <p className="ajuda">Nenhuma regional com esse filtro.</p> : (
          <GradeTabela
            colunas={[
              { chave: "nome", nome: "Regional" },
              { chave: "ufs", nome: "Estados" },
              { chave: "acao", nome: "Ações", ordena: false },
            ]}
            linhas={regionais.map((regional) => ({
              id: regional.id,
              ordem: { nome: regional.nome, ufs: regional.ufs.join(", ") },
              celulas: [
                regional.nome,
                regional.ufs.join(", "),
                <Link key="e" className="acao-editar" href={`/configuracao/regionais/${regional.id}`}>Editar</Link>,
              ],
            }))}
          />
        )}
      </div>
    </div>
  );
}
