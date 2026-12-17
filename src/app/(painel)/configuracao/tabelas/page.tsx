// Lista das tabelas de preço, com a vigência de cada uma.
import Link from "next/link";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { GradeTabela } from "@/shared/ui/GradeTabela";
import { obterCatalogo } from "@/lib/catalogo";

export default async function Tabelas({
  searchParams,
}: {
  searchParams: Promise<{ tabela?: string; categoria?: string; erro?: string; ok?: string; q?: string }>;
}) {
  const sp = await searchParams;
  if (sp.tabela) {
    const params = new URLSearchParams();
    if (sp.ok) params.set("ok", sp.ok);
    if (sp.erro) params.set("erro", sp.erro);
    if (sp.categoria) {
      params.set("categoria", sp.categoria);
      redirect(`/configuracao/tabelas/${sp.tabela}/faixas?${params.toString()}`);
    }
    redirect(`/configuracao/tabelas/${sp.tabela}?${params.toString()}`);
  }
  const catalogo = obterCatalogo();
  const q = (sp.q ?? "").trim().toLowerCase();
  const tabelas = catalogo.tabelas.filter((tabela) => {
    if (!q) return true;
    const regional = catalogo.regionais.find((item) => item.id === tabela.regional)?.nome ?? tabela.regional;
    return `${tabela.nome} ${tabela.id} ${regional}`.toLowerCase().includes(q);
  });

  return (
    <div>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="lista-intro">
        <div>
          <h2>Tabelas de preço</h2>
          <p>Cada tabela tem vigência, tetos e faixas. A faixa abre na página dela.</p>
        </div>
      </div>
      <div className="cartao lista-caixa">
        <Link className="btn btn-primary" href="/configuracao/tabelas/nova">Nova tabela</Link>
        <form className="filtro-discreto" method="get">
          <label className="campo"><span>Buscar</span><input name="q" defaultValue={sp.q ?? ""} placeholder="Nome ou regional" /></label>
          <button className="btn btn-ink" type="submit">Buscar</button>
        </form>
        {tabelas.length === 0 ? <p className="ajuda">Nenhuma tabela com esse filtro.</p> : (
          <GradeTabela
            colunas={[
              { chave: "nome", nome: "Tabela" },
              { chave: "regional", nome: "Regional" },
              { chave: "vigencia", nome: "Vigência" },
              { chave: "acao", nome: "Ações", ordena: false },
            ]}
            linhas={tabelas.map((tabela) => {
              const regional = catalogo.regionais.find((item) => item.id === tabela.regional)?.nome ?? tabela.regional;
              return {
                id: tabela.id,
                ordem: { nome: tabela.nome, regional, vigencia: tabela.vigente_de },
                celulas: [
                  tabela.nome,
                  regional,
                  `${tabela.vigente_de}${tabela.vigente_ate ? ` até ${tabela.vigente_ate}` : ""}`,
                  <span key="a" className="acoes-linha">
                    <Link className="acao-vigencia" href={`/configuracao/tabelas/${tabela.id}`}>Vigência</Link>
                    <Link className="acao-faixa" href={`/configuracao/tabelas/${tabela.id}/faixas`}>Faixas</Link>
                  </span>,
                ],
              };
            })}
          />
        )}
      </div>
    </div>
  );
}
