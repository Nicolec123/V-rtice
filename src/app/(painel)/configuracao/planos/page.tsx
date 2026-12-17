// Lista dos planos. Carro tem Essencial e Principal. Moto tem Motocicleta.
import Link from "next/link";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { GradeTabela } from "@/shared/ui/GradeTabela";
import { obterCatalogo } from "@/lib/catalogo";

export default async function Planos({
  searchParams,
}: {
  searchParams: Promise<{ plano?: string; regional?: string; erro?: string; ok?: string; q?: string }>;
}) {
  const sp = await searchParams;
  if (sp.plano) {
    const params = new URLSearchParams();
    if (sp.regional) params.set("regional", sp.regional);
    if (sp.ok) params.set("ok", sp.ok);
    if (sp.erro) params.set("erro", sp.erro);
    redirect(`/configuracao/planos/${sp.plano}?${params.toString()}`);
  }
  const q = (sp.q ?? "").trim().toLowerCase();
  const planos = obterCatalogo().planos.filter((plano) => {
    if (!q) return true;
    return `${plano.nome} ${plano.descricao} ${plano.tipo_veiculo}`.toLowerCase().includes(q);
  });

  return (
    <div>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="lista-intro">
        <div>
          <h2>Planos</h2>
          <p>A composição muda por regional. A edição abre em outra página.</p>
        </div>
      </div>
      <div className="cartao lista-caixa">
        <form className="filtro-discreto" method="get">
          <label className="campo"><span>Buscar</span><input name="q" defaultValue={sp.q ?? ""} placeholder="Nome do plano" /></label>
          <button className="btn btn-ink" type="submit">Buscar</button>
        </form>
        {planos.length === 0 ? <p className="ajuda">Nenhum plano com esse filtro.</p> : (
          <GradeTabela
            colunas={[
              { chave: "nome", nome: "Plano" },
              { chave: "tipo", nome: "Veículo" },
              { chave: "acao", nome: "Ações", ordena: false },
            ]}
            linhas={planos.map((plano) => ({
              id: plano.id,
              ordem: { nome: plano.nome, tipo: plano.tipo_veiculo },
              celulas: [
                <span key="n">{plano.nome}<div className="ajuda">{plano.descricao}</div></span>,
                plano.tipo_veiculo,
                <Link key="e" className="acao-editar" href={`/configuracao/planos/${plano.id}`}>Editar</Link>,
              ],
            }))}
          />
        )}
      </div>
    </div>
  );
}
