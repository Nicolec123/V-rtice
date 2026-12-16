import Link from "next/link";
import { salvarPlano } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { obterCatalogo } from "@/lib/catalogo";
import { centavosParaCampo } from "@/lib/dinheiro";

export default async function Planos({
  searchParams,
}: {
  searchParams: Promise<{ plano?: string; regional?: string; erro?: string; ok?: string }>;
}) {
  const sp = await searchParams;
  const catalogo = obterCatalogo();
  const planoId = sp.plano && catalogo.planos.some((plano) => plano.id === sp.plano) ? sp.plano : catalogo.planos[0]?.id;
  const regionalId =
    sp.regional && catalogo.regionais.some((regional) => regional.id === sp.regional)
      ? sp.regional
      : catalogo.regionais[0]?.id;
  const plano = catalogo.planos.find((item) => item.id === planoId);
  if (!plano || !regionalId) return <p>Não há plano para editar.</p>;
  const composicao = plano.composicao[regionalId] ?? { servicos: [], adicionais: [] };
  const servicosAtivos = new Map(composicao.servicos.map((item) => [item.servico, item.detalhe ?? ""]));
  const adicionaisAtivos = new Map(composicao.adicionais.map((item) => [item.adicional, item.preco_centavos]));

  return (
    <div>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="subnav">
        {catalogo.planos.map((item) => (
          <Link key={item.id} href={`/configuracao/planos?plano=${item.id}&regional=${regionalId}`} className={item.id === plano.id ? "ativo" : ""}>
            {item.nome}
          </Link>
        ))}
      </div>
      <div className="subnav">
        {catalogo.regionais.map((regional) => (
          <Link key={regional.id} href={`/configuracao/planos?plano=${plano.id}&regional=${regional.id}`} className={regional.id === regionalId ? "ativo" : ""}>
            {regional.nome}
          </Link>
        ))}
      </div>
      <form action={salvarPlano} className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
        <input type="hidden" name="id" value={plano.id} />
        <input type="hidden" name="regional_ativa" value={regionalId} />
        <div className="grade grade-2">
          <label className="campo"><span>Nome</span><input name="nome" defaultValue={plano.nome} /></label>
          <label className="campo"><span>Ordem</span><input name="ordem" defaultValue={plano.ordem} /></label>
        </div>
        <label className="campo"><span>Descrição</span><input name="descricao" defaultValue={plano.descricao} /></label>
        <label className="campo">
          <span>Tipo de veículo</span>
          <select name="tipo_veiculo" defaultValue={plano.tipo_veiculo}>
            <option value="carro">Carro</option>
            <option value="moto">Moto</option>
            <option value="caminhao">Caminhão</option>
          </select>
        </label>
        <div>
          <p className="ajuda" style={{ marginTop: 0 }}>Regionais em que o plano aparece</p>
          {catalogo.regionais.map((regional) => (
            <label key={regional.id} className="check">
              <input type="checkbox" name="regional" value={regional.id} defaultChecked={plano.regionais.includes(regional.id)} />
              <span>{regional.nome}</span>
            </label>
          ))}
        </div>
        <div>
          <h2 style={{ marginBottom: "0.3rem" }}>Serviços nesta regional</h2>
          {catalogo.servicos.map((servico) => (
            <div key={servico.id} className="grade grade-2" style={{ marginBottom: "0.35rem", alignItems: "end" }}>
              <label className="check">
                <input type="checkbox" name="servico" value={servico.id} defaultChecked={servicosAtivos.has(servico.id)} />
                <span>{servico.nome}</span>
              </label>
              <label className="campo">
                <span>Detalhe</span>
                <input name={`detalhe_${servico.id}`} defaultValue={servicosAtivos.get(servico.id) ?? ""} placeholder="opcional" />
              </label>
            </div>
          ))}
        </div>
        <div>
          <h2 style={{ marginBottom: "0.3rem" }}>Adicionais oferecidos</h2>
          {catalogo.adicionais.map((adicional) => (
            <div key={adicional.id} className="grade grade-2" style={{ marginBottom: "0.35rem", alignItems: "end" }}>
              <label className="check">
                <input type="checkbox" name="adicional" value={adicional.id} defaultChecked={adicionaisAtivos.has(adicional.id)} />
                <span>{adicional.nome}</span>
              </label>
              <label className="campo">
                <span>Preço nesta composição</span>
                <input name={`preco_${adicional.id}`} defaultValue={centavosParaCampo(adicionaisAtivos.get(adicional.id) ?? adicional.preco_centavos)} />
              </label>
            </div>
          ))}
        </div>
        <BotaoSubmit>Salvar plano</BotaoSubmit>
      </form>
    </div>
  );
}
