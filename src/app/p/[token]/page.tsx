// Proposta que o cliente abre sem login. O link é o token.
// Mostro todos os planos que entraram na cotação. O escolhido ganha a marca "Escolhido".
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Car, Check, Motorbike, Shield, Truck, User, Wrench } from "lucide-react";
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
      <div className="proposta-topo no-print">
        <span />
        <Marca />
        <BotaoImprimir />
      </div>
      <p className="instrucao-folha no-print">
        Retrato da cotação. Se a tabela mudar depois, estes números continuam os mesmos. Esta frase fica fora da folha e não entra na impressão.
      </p>
      <article className="folha">
        <header style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", borderBottom: "1px solid var(--color-line)", paddingBottom: "0.9rem" }}>
          <div>
            <p className="ajuda" style={{ margin: 0, letterSpacing: "0.12em", textTransform: "uppercase" }}>Vértice proteção</p>
            <h1 style={{ margin: "0.2rem 0", fontSize: "clamp(2rem, 5vw, 3rem)" }}>Proposta {proposta.numero}</h1>
            <p style={{ margin: 0 }}>
              {valida ? <>Válida até {formatarData(valida)}.</> : "Sem validade."} Emitida em {formatarDataHora(proposta.gerada_em)}.
            </p>
          </div>
        </header>

        <section className="grade grade-2" style={{ marginTop: "1rem" }}>
          <div className="bloco-icone">
            <User className="dado-icone" size={22} aria-hidden />
            <div>
              <p className="rotulo-valor">Cliente</p>
              <strong className="valor-nome">{proposta.cliente.nome}</strong>
              <div>{formatarCelular(proposta.cliente.celular)}</div>
              <div>{proposta.cliente.email}</div>
            </div>
          </div>
          <div className="bloco-icone">
            <IconeVeiculo tipo={proposta.veiculo.tipo} />
            <div>
              <p className="rotulo-valor">Veículo</p>
              <strong className="valor-nome">
                {proposta.veiculo.marca} {proposta.veiculo.modelo}
              </strong>
            <div>
              {proposta.veiculo.ano_modelo} · {proposta.veiculo.placa}
            </div>
            <div>Circula em {proposta.veiculo.uf_nome}</div>
            </div>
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

        {/* Carro nacional mostra os dois. Importado e moto só têm um plano na tabela. */}
        {resultado.status === "ok" ? (
          <section className="planos-proposta">
            {resultado.planos.map((plano) => (
              <PlanoDocumento key={plano.id} plano={plano} escolhido={plano.selecionado} />
            ))}
          </section>
        ) : null}

        <footer className="proposta-rodape">
          <div className="proposta-contato">
            <div>
              <p className="ajuda" style={{ margin: 0 }}>Quem cotou</p>
              <strong>{proposta.vendedor.nome}</strong>
              <div>{proposta.vendedor.base_nome}</div>
              <div>{formatarCelular(proposta.vendedor.whatsapp)}</div>
            </div>
            <a className="btn btn-whatsapp no-print" href={linkWhatsapp(proposta.vendedor.whatsapp, textoWhats)}>
              WhatsApp do vendedor
            </a>
          </div>
          <p className="ajuda" style={{ margin: 0 }}>
            Negociação NEG-{proposta.numero_negociacao}. A proteção veicular não é seguro: a cobertura depende da adesão e da aceitação da associação.
          </p>
        </footer>
      </article>
    </main>
  );
}

function IconeVeiculo({ tipo }: { tipo: string }) {
  const Icone = tipo === "moto" ? Motorbike : tipo === "caminhao" ? Truck : Car;
  return <Icone className="dado-icone" size={22} aria-hidden />;
}

// Separo a lista em Cobertura, Assistência e Clube pelo texto do serviço.
function setorDe(texto: string) {
  const t = texto.toLowerCase();
  if (/guincho|borracheiro|chaveiro|pane |hospedagem|transporte|assistência 24h em caso/.test(t)) return "Assistência";
  if (t.includes("clube")) return "Clube";
  return "Cobertura";
}

function PlanoDocumento({
  plano,
  escolhido,
}: {
  plano: Extract<Resultado, { status: "ok" }>["planos"][number];
  escolhido: boolean;
}) {
  const grupos = ["Cobertura", "Assistência", "Clube"]
    .map((nome) => ({ nome, itens: plano.servicos.filter((servico) => setorDe(servico.texto) === nome) }))
    .filter((grupo) => grupo.itens.length > 0);

  return (
    <article className={`plano ${escolhido ? "escolhido" : ""}`}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "0.6rem" }}>
        <div>
          <h2 style={{ margin: 0 }}>{plano.nome}</h2>
          <p className="ajuda" style={{ margin: "0.35rem 0 0" }}>{plano.descricao}</p>
        </div>
        {escolhido ? <span className="selo">Escolhido</span> : null}
      </div>
      <div className="preco-bloco">
        <p className="rotulo-valor">Mensalidade</p>
        <div className="preco">{formatarReais(plano.mensalidade_final_centavos)}</div>
        <div className="preco-nota">por mês</div>
      </div>
      <p className="adesao-linha">Adesão, uma vez <strong>{formatarReais(plano.adesao_final_centavos)}</strong></p>
      {plano.adicionais.some((item) => item.marcado) ? (
        <div className="setor-servico">
          <h3>Adicionais desta proposta</h3>
          <ul className="lista-check">
            {plano.adicionais.filter((item) => item.marcado).map((item) => (
              <li key={item.id} className="item-check"><Check size={15} aria-hidden /><span>{item.nome}{item.preco_centavos ? ` · ${formatarReais(item.preco_centavos)}` : ""}</span></li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="no-print">
        {grupos.map((grupo) => (
          <div key={grupo.nome} className="setor-servico">
            <h3 className="setor-titulo">
              {grupo.nome === "Assistência" ? <Wrench size={16} aria-hidden /> : grupo.nome === "Clube" ? <User size={16} aria-hidden /> : <Shield size={16} aria-hidden />}
              {grupo.nome}
            </h3>
            <ul className="lista-check">
              {grupo.itens.slice(0, 4).map((servico) => (
                <li key={servico.texto} className="item-check"><Check size={15} aria-hidden /><span>{servico.texto}</span></li>
              ))}
            </ul>
            {grupo.itens.length > 4 ? (
              <details className="saiba">
                <summary>Saiba mais</summary>
                <ul className="lista-check">
                  {grupo.itens.slice(4).map((servico) => (
                    <li key={servico.texto} className="item-check"><Check size={15} aria-hidden /><span>{servico.texto}</span></li>
                  ))}
                </ul>
              </details>
            ) : null}
          </div>
        ))}
      </div>
      <div className="so-impressao" aria-hidden="true">
        {grupos.map((grupo) => (
          <div key={grupo.nome} className="setor-servico">
            <h3>{grupo.nome}</h3>
            <ul className="lista-check">
              {grupo.itens.map((servico) => (
                <li key={servico.texto} className="item-check"><Check size={15} aria-hidden /><span>{servico.texto}</span></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </article>
  );
}

function Dado({ rotulo, valor, nota }: { rotulo: string; valor: string; nota?: string }) {
  return (
    <div className="dado-valor">
      <p className="rotulo-valor">{rotulo}</p>
      <strong className="valor-grande">{valor}</strong>
      {nota ? <div className="ajuda">{nota}</div> : null}
    </div>
  );
}
