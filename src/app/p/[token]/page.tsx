import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BotaoImprimir } from "@/components/BotaoImprimir";
import { Marca } from "@/components/Marca";
import type { Resultado } from "@/lib/cotacao/tipos";
import { formatarData, formatarDataHora } from "@/lib/datas";
import { formatarPercentualBps, formatarReais } from "@/lib/dinheiro";
import { getDb } from "@/lib/db";
import { formatarCelular, linkWhatsapp } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Snapshot = {
  numero: string;
  numero_negociacao: string;
  gerada_em: string;
  vendedor: { nome: string; whatsapp: string; base_nome: string };
  cliente: { nome: string; celular: string; email: string };
  veiculo: {
    placa: string;
    tipo: string;
    marca: string;
    modelo: string;
    ano_modelo: number | null;
    valor_fipe_centavos: number;
    uf: string;
    uf_nome: string;
  };
  resultado: Resultado;
};

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  return { title: `Proposta Vértice ${token.slice(0, 4)}` };
}

export default async function Proposta({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const row = getDb().prepare("SELECT snapshot FROM cotacoes WHERE token = ?").get(token) as { snapshot: string } | undefined;
  if (!row) notFound();
  const proposta = JSON.parse(row.snapshot) as Snapshot;
  const resultado = proposta.resultado;
  const valida = resultado.status === "erro" ? "" : resultado.valida_ate;
  const textoWhats =
    resultado.status === "ok"
      ? `Olá, sou ${proposta.vendedor.nome} da Vértice. Posso te explicar a proposta ${proposta.numero}?`
      : `Olá, sou ${proposta.vendedor.nome} da Vértice. Quero te explicar a cotação ${proposta.numero}.`;

  return (
    <main className="proposta">
      <div className="no-print" style={{ display: "flex", justifyContent: "space-between", gap: "0.6rem", marginBottom: "0.8rem" }}>
        <Marca />
        <BotaoImprimir />
      </div>
      <article className="folha">
        <header style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", borderBottom: "1px solid var(--color-line)", paddingBottom: "0.9rem" }}>
          <div>
            <p className="ajuda" style={{ margin: 0, letterSpacing: "0.12em", textTransform: "uppercase" }}>Vértice proteção</p>
            <h1 style={{ margin: "0.2rem 0", fontSize: "clamp(2rem, 5vw, 3rem)" }}>Proposta {proposta.numero}</h1>
            <p style={{ margin: 0 }}>
              {valida ? <>Válida até {formatarData(valida)}.</> : "Sem validade."} Emitida em {formatarDataHora(proposta.gerada_em)}.
            </p>
          </div>
          <p className="ajuda" style={{ margin: 0, maxWidth: "16rem" }}>
            Retrato da cotação. Se a tabela mudar depois, estes números continuam os mesmos.
          </p>
        </header>

        <section className="grade grade-2" style={{ marginTop: "1rem" }}>
          <div>
            <p className="ajuda" style={{ margin: 0 }}>Cliente</p>
            <strong>{proposta.cliente.nome}</strong>
            <div>{formatarCelular(proposta.cliente.celular)}</div>
            <div>{proposta.cliente.email}</div>
          </div>
          <div>
            <p className="ajuda" style={{ margin: 0 }}>Veículo</p>
            <strong>
              {proposta.veiculo.marca} {proposta.veiculo.modelo}
            </strong>
            <div>
              {proposta.veiculo.ano_modelo} · {proposta.veiculo.placa}
            </div>
            <div>Circula em {proposta.veiculo.uf_nome}</div>
          </div>
        </section>

        <section className="grade grade-3" style={{ marginTop: "0.9rem" }}>
          <Dado rotulo="Valor FIPE" valor={formatarReais(proposta.veiculo.valor_fipe_centavos)} />
          <Dado
            rotulo="Adesão, uma vez"
            valor={resultado.status === "ok" ? formatarReais(resultado.adesao_final_centavos) : "—"}
          />
          <Dado
            rotulo="Participação em evento"
            valor={resultado.status === "ok" ? formatarReais(resultado.participacao.valor_centavos) : "—"}
            nota={
              resultado.status === "ok" && resultado.participacao.tipo === "percentual" && resultado.participacao.bps != null
                ? `${formatarPercentualBps(resultado.participacao.bps)} da FIPE`
                : resultado.status === "ok"
                  ? "Valor fixo da faixa"
                  : undefined
            }
          />
        </section>

        {resultado.status === "fora_da_tabela" ? (
          <section className="aviso aviso-erro" style={{ marginTop: "1rem" }}>
            <strong>Sem plano nesta cotação.</strong>
            <p style={{ margin: "0.35rem 0 0" }}>{resultado.mensagem}</p>
          </section>
        ) : null}
        {resultado.status === "erro" ? (
          <section className="aviso aviso-erro" style={{ marginTop: "1rem" }}>
            {resultado.mensagem}
          </section>
        ) : null}
        {resultado.status === "ok" && resultado.cobra_rastreador ? (
          <p className="aviso" style={{ background: "var(--color-warn)" }}>Esta faixa exige rastreador. A instalação é combinada à parte, sem preço nesta proposta.</p>
        ) : null}

        {resultado.status === "ok" ? (
          <section className="grade grade-2" style={{ marginTop: "1rem" }}>
            {resultado.planos.map((plano) => (
              <article key={plano.id} className={`plano ${plano.selecionado ? "escolhido" : ""}`}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "0.4rem" }}>
                  <div>
                    <h2 style={{ margin: 0 }}>{plano.nome}</h2>
                    <p className="ajuda" style={{ margin: "0.2rem 0 0" }}>{plano.descricao}</p>
                  </div>
                  {plano.selecionado ? <span className="selo">Escolhido</span> : null}
                </div>
                <div>
                  <div className="preco">{formatarReais(plano.mensalidade_final_centavos)}</div>
                  <div className="ajuda">por mês</div>
                </div>
                <p style={{ margin: 0 }}>Adesão {formatarReais(plano.adesao_final_centavos)}</p>
                {plano.adicionais.some((item) => item.marcado) ? (
                  <ul style={{ margin: 0, paddingLeft: "1.1rem" }}>
                    {plano.adicionais
                      .filter((item) => item.marcado)
                      .map((item) => (
                        <li key={item.id}>
                          {item.nome}
                          {item.preco_centavos ? ` · ${formatarReais(item.preco_centavos)}` : ""}
                        </li>
                      ))}
                  </ul>
                ) : null}
                <ul style={{ margin: 0, paddingLeft: "1.1rem" }}>
                  {plano.servicos.slice(0, 6).map((servico) => (
                    <li key={servico.texto}>{servico.texto}</li>
                  ))}
                </ul>
                {plano.servicos.length > 6 ? (
                  <details>
                    <summary>E mais {plano.servicos.length - 6} serviços</summary>
                    <ul style={{ margin: "0.4rem 0 0", paddingLeft: "1.1rem" }}>
                      {plano.servicos.slice(6).map((servico) => (
                        <li key={servico.texto}>{servico.texto}</li>
                      ))}
                    </ul>
                  </details>
                ) : null}
              </article>
            ))}
          </section>
        ) : null}

        <footer style={{ marginTop: "1.2rem", borderTop: "1px solid var(--color-line)", paddingTop: "0.9rem", display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
          <div>
            <p className="ajuda" style={{ margin: 0 }}>Fale com quem cotou</p>
            <strong>{proposta.vendedor.nome}</strong>
            <div>{proposta.vendedor.base_nome}</div>
            <div>{formatarCelular(proposta.vendedor.whatsapp)}</div>
          </div>
          <a className="btn btn-primary no-print" href={linkWhatsapp(proposta.vendedor.whatsapp, textoWhats)}>
            WhatsApp do vendedor
          </a>
        </footer>
        <p className="ajuda">
          Negociação NEG-{proposta.numero_negociacao}. A proteção veicular não é seguro: a cobertura depende da adesão e da aceitação da associação.
        </p>
      </article>
    </main>
  );
}

function Dado({ rotulo, valor, nota }: { rotulo: string; valor: string; nota?: string }) {
  return (
    <div className="cartao" style={{ padding: "0.75rem", background: "var(--color-paper)" }}>
      <p className="ajuda" style={{ margin: 0 }}>{rotulo}</p>
      <strong>{valor}</strong>
      {nota ? <div className="ajuda">{nota}</div> : null}
    </div>
  );
}
