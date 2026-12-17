// Composição do plano em cada regional: serviços e adicionais que entram na proposta.
import Link from "next/link";
import { notFound } from "next/navigation";
import { salvarPlano } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { ListaComposicao } from "@/components/ListaComposicao";
import { obterCatalogo } from "@/lib/catalogo";
import { centavosParaCampo } from "@/lib/dinheiro";

export default async function EditarPlano({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ regional?: string; erro?: string; ok?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const catalogo = obterCatalogo();
  const plano = catalogo.planos.find((item) => item.id === id);
  if (!plano) notFound();
  const regionalId =
    sp.regional && catalogo.regionais.some((regional) => regional.id === sp.regional)
      ? sp.regional
      : catalogo.regionais[0]?.id;
  if (!regionalId) return <p>Não há regional para compor o plano.</p>;
  const composicao = plano.composicao[regionalId] ?? { servicos: [], adicionais: [] };
  const servicosAtivos = new Map(composicao.servicos.map((item) => [item.servico, item.detalhe ?? ""]));
  const adicionaisAtivos = new Map(composicao.adicionais.map((item) => [item.adicional, item.preco_centavos]));

  return (
    <div className="cartao centro-edicao" style={{ padding: "1rem", display: "grid", gap: "0.8rem" }}>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="lista-topo">
        <h2>Editar {plano.nome}</h2>
      </div>
      <nav className="menu-config" aria-label="Regional da composição">
        {catalogo.regionais.map((regional) => (
          <Link key={regional.id} href={`/configuracao/planos/${plano.id}?regional=${regional.id}`} className={regional.id === regionalId ? "ativo" : ""}>
            {regional.nome}
          </Link>
        ))}
      </nav>
      <form action={salvarPlano} style={{ display: "grid", gap: "0.7rem" }}>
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
        <div className="composicao">
          <h3>Regionais em que o plano aparece</h3>
          <p className="ajuda">Marque onde este plano pode ser cotado. Isso é separado dos serviços.</p>
          <div className="composicao-checks">
            {catalogo.regionais.map((regional) => (
              <label key={regional.id} className="check">
                <input type="checkbox" name="regional" value={regional.id} defaultChecked={plano.regionais.includes(regional.id)} />
                <span>{regional.nome}</span>
              </label>
            ))}
          </div>
        </div>
        <ListaComposicao
          titulo="Serviços nesta regional"
          ajuda="A lista mostra só o que entra na proposta. Adicionar abre a escolha e o texto."
          coluna="Texto na proposta"
          nomeMarca="servico"
          prefixo="detalhe"
          rotuloBotao="Adicionar serviço"
          placeholderCampo="Opcional. Em branco, a proposta usa o nome"
          opcoes={catalogo.servicos.map((servico) => ({ id: servico.id, nome: servico.nome }))}
          iniciais={catalogo.servicos
            .filter((servico) => servicosAtivos.has(servico.id))
            .map((servico) => ({ id: servico.id, valor: servicosAtivos.get(servico.id) ?? "" }))}
        />
        <ListaComposicao
          titulo="Adicionais oferecidos"
          ajuda="A lista mostra só o que pode ser marcado na cotação. Adicionar abre a escolha e o preço."
          coluna="Preço nesta composição"
          nomeMarca="adicional"
          prefixo="preco"
          rotuloBotao="Adicionar adicional"
          placeholderCampo="20,00"
          precoObrigatorio
          opcoes={catalogo.adicionais.map((adicional) => ({
            id: adicional.id,
            nome: adicional.nome,
            sugestao: centavosParaCampo(adicional.preco_centavos),
          }))}
          iniciais={catalogo.adicionais
            .filter((adicional) => adicionaisAtivos.has(adicional.id))
            .map((adicional) => ({ id: adicional.id, valor: centavosParaCampo(adicionaisAtivos.get(adicional.id) ?? 0) }))}
        />
        <BotaoSubmit pergunta="Salvar este plano? Cotações já geradas não mudam.">Salvar plano</BotaoSubmit>
      </form>
    </div>
  );
}
