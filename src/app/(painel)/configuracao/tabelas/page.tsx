import Link from "next/link";
import { criarTabela, excluirTabela, salvarFaixas, salvarTabela } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { obterCatalogo } from "@/lib/catalogo";
import { bpsParaCampo, centavosParaCampo } from "@/lib/dinheiro";

export default async function Tabelas({
  searchParams,
}: {
  searchParams: Promise<{ tabela?: string; categoria?: string; erro?: string; ok?: string }>;
}) {
  const sp = await searchParams;
  const catalogo = obterCatalogo();
  const tabela = catalogo.tabelas.find((item) => item.id === sp.tabela) ?? catalogo.tabelas[0];
  if (!tabela) return <p>Nenhuma tabela carregada.</p>;
  const categoria = catalogo.categorias.some((item) => item.id === sp.categoria) ? sp.categoria! : catalogo.categorias[0].id;
  const faixas = tabela.faixas.filter((faixa) => faixa.categoria === categoria);

  return (
    <div>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="subnav">
        {catalogo.tabelas.map((item) => (
          <Link key={item.id} href={`/configuracao/tabelas?tabela=${item.id}&categoria=${categoria}`} className={item.id === tabela.id ? "ativo" : ""}>
            {item.nome}
          </Link>
        ))}
      </div>
      <form action={salvarTabela} className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.7rem", marginBottom: "1rem" }}>
        <input type="hidden" name="id" value={tabela.id} />
        <h2 style={{ margin: 0 }}>Vigência e tetos</h2>
        <label className="campo"><span>Nome</span><input name="nome" defaultValue={tabela.nome} /></label>
        <div className="grade grade-3">
          <label className="campo"><span>Vigente de</span><input type="date" name="vigente_de" defaultValue={tabela.vigente_de} /></label>
          <label className="campo"><span>Vigente até</span><input type="date" name="vigente_ate" defaultValue={tabela.vigente_ate ?? ""} /></label>
          <label className="campo"><span>Adesão padrão</span><input name="adesao" defaultValue={centavosParaCampo(tabela.adesao_padrao_centavos)} /></label>
        </div>
        <p className="ajuda" style={{ margin: 0 }}>Deixe o fim vazio para a tabela não expirar. Deixe o teto vazio para a categoria não ter teto.</p>
        <div className="grade grade-3">
          {catalogo.categorias.map((item) => (
            <label key={item.id} className="campo">
              <span>Teto {item.nome}</span>
              <input name={`teto_${item.id}`} defaultValue={tabela.teto_centavos[item.id] != null ? centavosParaCampo(tabela.teto_centavos[item.id]) : ""} />
            </label>
          ))}
        </div>
        <BotaoSubmit>Salvar vigência</BotaoSubmit>
      </form>

      <div className="subnav">
        {catalogo.categorias.map((item) => (
          <Link key={item.id} href={`/configuracao/tabelas?tabela=${tabela.id}&categoria=${item.id}`} className={item.id === categoria ? "ativo" : ""}>
            {item.nome}
          </Link>
        ))}
      </div>
      <form action={salvarFaixas} className="grade" style={{ gap: "0.7rem" }}>
        <input type="hidden" name="tabela_id" value={tabela.id} />
        <input type="hidden" name="categoria" value={categoria} />
        <input type="hidden" name="quantidade" value={faixas.length} />
        {faixas.length === 0 ? <p className="ajuda">Esta categoria não tem faixa. Sem faixa, a cotação sai fora da tabela.</p> : null}
        {faixas.map((faixa, indice) => (
          <fieldset key={`${faixa.fipe_de_centavos}-${indice}`} className="cartao" style={{ padding: "0.8rem", border: "1px solid var(--color-line)" }}>
            <legend>Faixa {indice + 1}</legend>
            <div className="grade grade-3">
              <label className="campo"><span>FIPE de</span><input name={`de_${indice}`} defaultValue={centavosParaCampo(faixa.fipe_de_centavos)} /></label>
              <label className="campo"><span>FIPE até</span><input name={`ate_${indice}`} defaultValue={centavosParaCampo(faixa.fipe_ate_centavos)} /></label>
              <label className="campo"><span>Adesão da faixa</span><input name={`adesao_${indice}`} defaultValue={faixa.adesao_centavos == null ? "" : centavosParaCampo(faixa.adesao_centavos)} placeholder="usa a padrão" /></label>
              <label className="campo">
                <span>Participação</span>
                <select name={`part_${indice}`} defaultValue={faixa.participacao.tipo}>
                  <option value="fixa">Fixa, em reais</option>
                  <option value="percentual">Percentual da FIPE</option>
                </select>
              </label>
              <label className="campo">
                <span>Valor ou %</span>
                <input
                  name={`part_valor_${indice}`}
                  defaultValue={
                    faixa.participacao.tipo === "percentual"
                      ? bpsParaCampo(faixa.participacao.bps ?? 0)
                      : centavosParaCampo(faixa.participacao.centavos ?? 0)
                  }
                />
              </label>
              <label className="check" style={{ alignSelf: "center" }}>
                <input type="checkbox" name={`rastreador_${indice}`} value="1" defaultChecked={faixa.cobra_rastreador} />
                <span>Exige rastreador</span>
              </label>
            </div>
            <div className="grade grade-3" style={{ marginTop: "0.5rem" }}>
              {catalogo.planos.map((plano) => (
                <label key={plano.id} className="campo">
                  <span>{plano.nome}</span>
                  <input
                    name={`mens_${plano.id}_${indice}`}
                    defaultValue={typeof faixa.mensalidades[plano.id] === "number" ? centavosParaCampo(faixa.mensalidades[plano.id] as number) : ""}
                    placeholder="sem este plano"
                  />
                </label>
              ))}
            </div>
            <button className="btn btn-danger btn-miudo" type="submit" name="comando" value={`remover:${indice}`} style={{ marginTop: "0.6rem" }}>
              Remover faixa
            </button>
          </fieldset>
        ))}
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <button className="btn btn-primary" type="submit" name="comando" value="salvar">Salvar faixas</button>
          <button className="btn btn-ghost" type="submit" name="comando" value="adicionar">Adicionar faixa</button>
        </div>
      </form>

      <form action={criarTabela} className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.6rem", marginTop: "1.2rem" }}>
        <h2 style={{ margin: 0 }}>Nova tabela</h2>
        <p className="ajuda" style={{ margin: 0 }}>Copia faixas, tetos e a lista de veículos de uma tabela que já existe. Ajuste a vigência para não haver duas vigentes no mesmo dia sem querer — se houver, vale a de início mais recente.</p>
        <div className="grade grade-2">
          <label className="campo"><span>Código</span><input name="id" required placeholder="sul-2027-01-01" /></label>
          <label className="campo"><span>Nome</span><input name="nome" required /></label>
          <label className="campo">
            <span>Regional</span>
            <select name="regional" defaultValue={tabela.regional}>
              {catalogo.regionais.map((regional) => (
                <option key={regional.id} value={regional.id}>{regional.nome}</option>
              ))}
            </select>
          </label>
          <label className="campo">
            <span>Copiar de</span>
            <select name="origem" defaultValue={tabela.id}>
              {catalogo.tabelas.map((item) => (
                <option key={item.id} value={item.id}>{item.nome}</option>
              ))}
            </select>
          </label>
          <label className="campo"><span>Vigente de</span><input type="date" name="vigente_de" required /></label>
        </div>
        <BotaoSubmit>Criar tabela</BotaoSubmit>
      </form>
      <form action={excluirTabela} className="cartao" style={{ padding: "1rem", marginTop: "0.8rem", display: "grid", gap: "0.5rem" }}>
        <input type="hidden" name="id" value={tabela.id} />
        <label className="check">
          <input type="checkbox" name="confirmo" value="1" />
          <span>Confirmo excluir {tabela.nome}. Cotações já geradas não são apagadas.</span>
        </label>
        <button className="btn btn-danger" type="submit">Excluir esta tabela</button>
      </form>
    </div>
  );
}
