// Cabeçalho da tabela: nome, vigência, adesão padrão e atalho pras faixas.
import Link from "next/link";
import { notFound } from "next/navigation";
import { excluirTabela, salvarTabela } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { TravaExcluir } from "@/components/TravaExcluir";
import { obterCatalogo } from "@/lib/catalogo";
import { centavosParaCampo } from "@/lib/dinheiro";

export default async function EditarTabela({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erro?: string; ok?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const catalogo = obterCatalogo();
  const tabela = catalogo.tabelas.find((item) => item.id === id);
  if (!tabela) notFound();

  return (
    <div className="centro-edicao">
      <form action={salvarTabela} className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
        <Aviso erro={sp.erro} ok={sp.ok} />
        <div className="lista-topo">
          <h2>Vigência de {tabela.nome}</h2>
        </div>
        <input type="hidden" name="id" value={tabela.id} />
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
        <div className="acoes-form">
          <BotaoSubmit pergunta="Salvar vigência e tetos desta tabela?">Salvar vigência</BotaoSubmit>
          <Link className="btn btn-ink" href={`/configuracao/tabelas/${tabela.id}/faixas`}>Abrir faixas</Link>
        </div>
      </form>
      <form action={excluirTabela} className="cartao excluir-fora">
        <input type="hidden" name="id" value={tabela.id} />
        <TravaExcluir nomeCampo="confirmo" rotulo={`Confirmo excluir ${tabela.nome}. Cotações já geradas não são apagadas.`}>
          <BotaoSubmit variante="danger" pergunta="Excluir esta tabela?">Excluir esta tabela</BotaoSubmit>
        </TravaExcluir>
      </form>
    </div>
  );
}
