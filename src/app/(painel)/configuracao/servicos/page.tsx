// Lista dos serviços. O texto com detalhe fica na composição do plano, não aqui.
import Link from "next/link";
import { Aviso } from "@/components/Aviso";
import { GradeTabela } from "@/shared/ui/GradeTabela";
import { obterCatalogo } from "@/lib/catalogo";

export default async function Servicos({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string; q?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().toLowerCase();
  const servicos = obterCatalogo().servicos.filter((servico) => {
    if (!q) return true;
    return `${servico.nome} ${servico.id} ${servico.tipo}`.toLowerCase().includes(q);
  });
  return (
    <div>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="lista-intro">
        <div>
          <h2>Serviços</h2>
          <p>O que entra na composição de cada plano.</p>
        </div>
      </div>
      <div className="cartao lista-caixa">
        <Link className="btn btn-primary" href="/configuracao/servicos/novo">Novo serviço</Link>
        <form className="filtro-discreto" method="get">
          <label className="campo"><span>Buscar</span><input name="q" defaultValue={sp.q ?? ""} placeholder="Nome ou tipo" /></label>
          <button className="btn btn-ink" type="submit">Buscar</button>
        </form>
        {servicos.length === 0 ? <p className="ajuda">Nenhum serviço com esse filtro.</p> : (
          <GradeTabela
            colunas={[
              { chave: "nome", nome: "Serviço" },
              { chave: "tipo", nome: "Tipo" },
              { chave: "acao", nome: "Ações", ordena: false },
            ]}
            linhas={servicos.map((servico) => ({
              id: servico.id,
              ordem: { nome: servico.nome, tipo: servico.tipo },
              celulas: [servico.nome, servico.tipo, <Link key="e" className="acao-editar" href={`/configuracao/servicos/${servico.id}`}>Editar</Link>],
            }))}
          />
        )}
      </div>
    </div>
  );
}
