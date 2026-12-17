"use client";

// Mesa da negociação, em 4 passos: cliente, veículo, onde/quando, plano.
// O preço vai atualizando sozinho. "Gerar cotação" é o que congela a proposta.
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { gerarCotacao, preverCotacao, salvarCadastro } from "@/actions/negociacoes";
import { FipeAssistente } from "@/components/FipeAssistente";
import { centavosParaCampo, formatarPercentualBps, formatarReais, parseReais } from "@/lib/dinheiro";
import { formatarData } from "@/lib/datas";
import type { Resultado } from "@/lib/cotacao/tipos";
import type { Ajuste } from "@/lib/negociacao";
import { UFS, nomeUf } from "@/lib/ufs";
import { linkWhatsapp } from "@/lib/whatsapp";
import { Passos } from "@/shared/ui/Passos";

// A barra de progresso usa esses nomes. O próximo passo só libera depois do Continuar.
const PASSOS_MESA = ["Cliente", "Veículo", "Onde e quando", "Plano e proposta"];

type BaseOpcao = { id: string; nome: string };

export type MesaInicial = {
  id: string;
  numero: string;
  cliente_nome: string;
  cliente_celular: string;
  cliente_email: string;
  placa: string;
  tipo: string;
  marca: string;
  modelo: string;
  ano_modelo: number | null;
  valor_fipe_centavos: number;
  uf: string;
  base_id: string;
  data: string;
  ajuste: Ajuste;
};

export function MesaCotacao({
  inicial,
  admin,
  bases,
  clienteWhatsapp,
}: {
  inicial: MesaInicial;
  admin: boolean;
  bases: BaseOpcao[];
  clienteWhatsapp: string;
}) {
  const [clienteNome, setClienteNome] = useState(inicial.cliente_nome);
  const [celular, setCelular] = useState(inicial.cliente_celular);
  const [email, setEmail] = useState(inicial.cliente_email);
  const [placa, setPlaca] = useState(inicial.placa);
  const [tipo, setTipo] = useState(inicial.tipo);
  const [marca, setMarca] = useState(inicial.marca);
  const [modelo, setModelo] = useState(inicial.modelo);
  const [ano, setAno] = useState(inicial.ano_modelo ? String(inicial.ano_modelo) : "");
  const [valor, setValor] = useState(centavosParaCampo(inicial.valor_fipe_centavos));
  const [uf, setUf] = useState(inicial.uf);
  const [baseId, setBaseId] = useState(inicial.base_id);
  const [data, setData] = useState(inicial.data);
  const [plano, setPlano] = useState(inicial.ajuste.plano ?? "");
  const [adicionais, setAdicionais] = useState<Record<string, string[]>>(inicial.ajuste.adicionais ?? {});
  const [cupom, setCupom] = useState(inicial.ajuste.cupom_pct ? String(inicial.ajuste.cupom_pct) : "");
  const [adesoes, setAdesoes] = useState<Record<string, string>>(() => {
    const mapa: Record<string, string> = {};
    for (const [id, centavos] of Object.entries(inicial.ajuste.adesoes ?? {})) {
      if (typeof centavos === "number") mapa[id] = centavosParaCampo(centavos);
    }
    return mapa;
  });
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [proposta, setProposta] = useState<{ token: string; numero: string } | null>(null);
  const [ocupado, setOcupado] = useState("");
  const [passo, setPasso] = useState(0); // passo que está na tela agora
  const [liberado, setLiberado] = useState(0); // até onde a pessoa já pode voltar clicando na barra
  const [confirmarGerar, setConfirmarGerar] = useState(false);
  const [confirmarSalvar, setConfirmarSalvar] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!mensagem && !erro) return;
    const timer = setTimeout(() => {
      setMensagem("");
      setErro("");
    }, 5000);
    return () => clearTimeout(timer);
  }, [mensagem, erro]);

  const cadastro = useMemo(() => {
    const centavos = parseReais(valor);
    return {
      cliente_nome: clienteNome,
      cliente_celular: celular,
      cliente_email: email,
      placa,
      tipo,
      marca,
      modelo,
      ano_modelo: ano ? Number(ano) : null,
      valor_fipe_centavos: centavos ?? -1,
      uf,
      base_id: baseId,
      data,
    };
  }, [ano, baseId, celular, clienteNome, data, email, marca, modelo, placa, tipo, uf, valor]);

  const ajuste: Ajuste = useMemo(() => {
    const adesoesCentavos: Record<string, number> = {};
    for (const [id, texto] of Object.entries(adesoes)) {
      if (!texto.trim()) continue;
      const centavos = parseReais(texto);
      if (centavos != null) adesoesCentavos[id] = centavos;
    }
    return {
      plano: plano || null,
      adicionais,
      adesoes: adesoesCentavos,
      cupom_pct: cupom ? Number(cupom) : null,
    };
  }, [adesoes, adicionais, cupom, plano]);

  // Espera 280ms depois da última digitação pra não cotar a cada tecla.
  useEffect(() => {
    let vivo = true;
    const timer = setTimeout(async () => {
      const previa = await preverCotacao({ cadastro, ajuste });
      if (vivo) setResultado(previa);
    }, 280);
    return () => {
      vivo = false;
      clearTimeout(timer);
    };
  }, [ajuste, cadastro]);

  function alternarAdicional(planoId: string, adicionalId: string) {
    setAdicionais((atual) => {
      const lista = new Set(atual[planoId] ?? []);
      if (lista.has(adicionalId)) lista.delete(adicionalId);
      else lista.add(adicionalId);
      return { ...atual, [planoId]: [...lista] };
    });
    setPlano(planoId);
  }

  async function aoSalvar() {
    setOcupado("salvar");
    setErro("");
    setMensagem("");
    const resposta = await salvarCadastro({ id: inicial.id, cadastro, ajuste });
    setOcupado("");
    if ("erro" in resposta) setErro(resposta.erro);
    else setMensagem("Cadastro salvo. A cotação ainda não foi gerada.");
  }

  async function aoGerar() {
    setOcupado("gerar");
    setErro("");
    setMensagem("");
    const resposta = await gerarCotacao({ id: inicial.id, cadastro, ajuste });
    setOcupado("");
    setResultado(resposta.resultado);
    if (!resposta.ok) {
      setErro(resposta.mensagem);
      return;
    }
    setProposta({ token: resposta.token, numero: resposta.numero });
    router.refresh();
    setMensagem(
      resposta.resultado.status === "fora_da_tabela"
        ? `Cotação ${resposta.numero} gravada sem plano. O motivo fica na proposta.`
        : `Cotação ${resposta.numero} gravada. Esse retrato não muda mais.`,
    );
  }

  async function copiar(link: string) {
    await navigator.clipboard.writeText(link);
    setMensagem("Link da proposta copiado.");
  }

  const linkProposta = proposta ? `${typeof window !== "undefined" ? window.location.origin : ""}/p/${proposta.token}` : "";

  return (
    <div className="grade" style={{ gap: "1rem" }}>
      {erro ? <p className="aviso aviso-erro">{erro}</p> : null}
      {mensagem ? <p className="aviso aviso-ok">{mensagem}</p> : null}
      <Passos itens={PASSOS_MESA} atual={passo} liberado={liberado} onIr={setPasso} />

      <section className="cartao" style={{ padding: "1rem", display: passo === 0 ? "grid" : "none", gap: "0.75rem" }}>
        <h2 style={{ margin: 0 }}>Cliente</h2>
        <div className="grade grade-3">
          <label className="campo">
            <span>Nome</span>
            <input value={clienteNome} onChange={(evento) => setClienteNome(evento.target.value)} />
          </label>
          <label className="campo">
            <span>Celular</span>
            <input value={celular} onChange={(evento) => setCelular(evento.target.value)} />
          </label>
          <label className="campo">
            <span>E-mail</span>
            <input value={email} onChange={(evento) => setEmail(evento.target.value)} />
          </label>
        </div>
        <p className="ajuda" style={{ margin: 0 }}>Salvar guarda o nome e o contato. Não gera a proposta e não muda a etapa. Continuar é o que segue para o veículo.</p>
        <div className="passos-nav">
          <button className="btn btn-ghost" type="button" onClick={() => setConfirmarSalvar(true)} disabled={ocupado === "salvar"}>
            {ocupado === "salvar" ? "Salvando…" : "Salvar cliente"}
          </button>
          <button className="btn btn-primary" type="button" onClick={() => { setLiberado((atual) => Math.max(atual, 1)); setPasso(1); }}>Continuar para o veículo</button>
        </div>
      </section>

      <section className="cartao" style={{ padding: "1rem", display: passo === 1 ? "grid" : "none", gap: "0.75rem" }}>
        <h2 style={{ margin: 0 }}>Veículo</h2>
        <div className="grade grade-2">
          <label className="campo">
            <span>Placa</span>
            <input value={placa} onChange={(evento) => setPlaca(evento.target.value.toUpperCase())} />
          </label>
          <label className="campo">
            <span>Tipo</span>
            <select value={tipo} onChange={(evento) => setTipo(evento.target.value)}>
              <option value="carro">Carro</option>
              <option value="moto">Moto</option>
              <option value="caminhao">Caminhão</option>
            </select>
          </label>
        </div>
        <FipeAssistente
          tipo={tipo}
          onPreencher={(dados) => {
            setMarca(dados.marca);
            setModelo(dados.modelo);
            if (dados.ano) setAno(String(dados.ano));
            setValor(centavosParaCampo(dados.valor_centavos));
          }}
        />
        <div className="grade grade-2">
          <label className="campo">
            <span>Marca</span>
            <input value={marca} onChange={(evento) => setMarca(evento.target.value)} />
          </label>
          <label className="campo">
            <span>Modelo</span>
            <input value={modelo} onChange={(evento) => setModelo(evento.target.value)} />
          </label>
        </div>
        <div className="grade grade-3">
          <label className="campo">
            <span>Ano</span>
            <input value={ano} onChange={(evento) => setAno(evento.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" />
          </label>
          <label className="campo">
            <span>Valor FIPE</span>
            <input value={valor} onChange={(evento) => setValor(evento.target.value)} inputMode="decimal" />
          </label>
        </div>
        <p className="ajuda" style={{ margin: 0 }}>Salvar guarda a placa e a FIPE. A proposta com número só nasce em Gerar cotação.</p>
        <div className="passos-nav">
          <button className="btn btn-ghost" type="button" onClick={() => setPasso(0)}>Etapa anterior</button>
          <div className="acoes-form passos-direita">
            <button className="btn btn-ghost" type="button" onClick={() => setConfirmarSalvar(true)} disabled={ocupado === "salvar"}>
              {ocupado === "salvar" ? "Salvando…" : "Salvar veículo"}
            </button>
            <button className="btn btn-primary" type="button" onClick={() => { setLiberado((atual) => Math.max(atual, 2)); setPasso(2); }}>Continuar para onde e quando</button>
          </div>
        </div>
      </section>

      <section className="cartao" style={{ padding: "1rem", display: passo === 2 ? "grid" : "none", gap: "0.75rem" }}>
        <h2 style={{ margin: 0 }}>Data e região</h2>
        <label className="campo">
          <span>Circula em</span>
          <select value={uf} onChange={(evento) => setUf(evento.target.value)}>
            {UFS.map((item) => (
              <option key={item.sigla} value={item.sigla}>
                {item.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="campo">
          <span>Data da cotação</span>
          <input type="date" value={data} onChange={(evento) => setData(evento.target.value)} />
          <small className="ajuda">A tabela vigente é a desta data.</small>
        </label>
        {admin ? (
          <label className="campo">
            <span>Base</span>
            <select value={baseId} onChange={(evento) => setBaseId(evento.target.value)}>
              {bases.map((base) => (
                <option key={base.id} value={base.id}>
                  {base.nome}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <p className="ajuda" style={{ margin: 0 }}>A regional e a tabela saem deste estado e desta data. O plano fica no próximo passo.</p>
        <div className="passos-nav">
          <button className="btn btn-ghost" type="button" onClick={() => setPasso(1)}>Etapa anterior</button>
          <div className="acoes-form passos-direita">
            <button className="btn btn-ghost" type="button" onClick={() => setConfirmarSalvar(true)} disabled={ocupado === "salvar"}>
              {ocupado === "salvar" ? "Salvando…" : "Salvar data"}
            </button>
            <button className="btn btn-primary" type="button" onClick={() => { setLiberado((atual) => Math.max(atual, 3)); setPasso(3); }}>Continuar para o plano</button>
          </div>
        </div>
      </section>

      <section className="cartao" style={{ padding: "1rem", display: passo === 3 ? "grid" : "none", gap: "0.8rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "0.8rem", flexWrap: "wrap", alignItems: "end" }}>
          <div>
            <h2 style={{ margin: 0 }}>Planos</h2>
            <p className="ajuda" style={{ margin: "0.25rem 0 0" }}>
              A mensalidade vem da tabela. Adicional soma em cima. Cupom só mexe na mensalidade.
            </p>
          </div>
          <label className="campo" style={{ minWidth: "9rem" }}>
            <span>Cupom</span>
            <select value={cupom} onChange={(evento) => setCupom(evento.target.value)}>
              <option value="">Sem cupom</option>
              <option value="5">5%</option>
              <option value="10">10%</option>
              <option value="15">15%</option>
            </select>
          </label>
        </div>

        {!resultado ? <p className="ajuda">Calculando…</p> : null}
        {resultado?.status === "erro" ? <p className="aviso aviso-erro">{resultado.mensagem}</p> : null}
        {resultado?.status === "fora_da_tabela" ? (
          <div className="aviso aviso-erro">
            <strong>Fora da tabela.</strong>
            <p style={{ margin: "0.35rem 0 0" }}>{resultado.mensagem}</p>
            <p className="ajuda" style={{ margin: "0.35rem 0 0" }}>
              {resultado.regional_nome} · {resultado.tabela_nome}
              {resultado.categoria_nome ? ` · ${resultado.categoria_nome}` : ""}
            </p>
          </div>
        ) : null}
        {resultado?.status === "ok" ? (
          <>
            <div className="grade grade-3">
              <article className="cartao" style={{ padding: "0.8rem", background: "var(--color-paper)" }}>
                <p className="ajuda" style={{ margin: 0 }}>Participação em evento</p>
                <strong>{formatarReais(resultado.participacao.valor_centavos)}</strong>
                <p className="ajuda" style={{ margin: "0.2rem 0 0" }}>
                  {resultado.participacao.tipo === "percentual" && resultado.participacao.bps != null
                    ? `${formatarPercentualBps(resultado.participacao.bps)} da FIPE`
                    : "Valor fixo da faixa"}
                </p>
              </article>
              <article className="cartao" style={{ padding: "0.8rem", background: "var(--color-paper)" }}>
                <p className="ajuda" style={{ margin: 0 }}>Adesão desta cotação</p>
                <strong>{formatarReais(resultado.adesao_final_centavos)}</strong>
                <p className="ajuda" style={{ margin: "0.2rem 0 0" }}>Paga uma vez. Dá para combinar por plano.</p>
              </article>
              <article className="cartao" style={{ padding: "0.8rem", background: "var(--color-paper)" }}>
                <p className="ajuda" style={{ margin: 0 }}>Tabela</p>
                <strong>{resultado.regional_nome}</strong>
                <p className="ajuda" style={{ margin: "0.2rem 0 0" }}>
                  {resultado.categoria_nome} · válida até {formatarData(resultado.valida_ate)}
                  {resultado.cobra_rastreador ? " · exige rastreador" : ""}
                </p>
              </article>
            </div>
            <div className="planos-mesa">
              {resultado.planos.map((item) => (
                <article key={item.id} className={`plano ${item.selecionado ? "escolhido" : ""}`}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
                    <div>
                      <h3 style={{ margin: 0 }}>{item.nome}</h3>
                      <p className="ajuda" style={{ margin: "0.2rem 0 0" }}>{item.descricao}</p>
                    </div>
                    {item.selecionado ? <span className="selo">Escolhido</span> : null}
                  </div>
                  <div>
                    <div className="preco">{formatarReais(item.mensalidade_final_centavos)}</div>
                    <div className="ajuda">por mês</div>
                    {item.mensalidade_final_centavos !== item.mensalidade_original_centavos ? (
                      <p className="ajuda" style={{ margin: "0.3rem 0 0" }}>
                        Tabela {formatarReais(item.mensalidade_original_centavos)}
                        {item.adicionais_centavos ? ` + adicionais ${formatarReais(item.adicionais_centavos)}` : ""}
                        {resultado.cupom_pct ? ` − cupom ${resultado.cupom_pct}%` : ""}
                      </p>
                    ) : null}
                  </div>
                  <button
                    className={item.selecionado ? "btn btn-ink btn-miudo" : "btn btn-ghost btn-miudo"}
                    type="button"
                    onClick={() => setPlano(item.selecionado ? "" : item.id)}
                  >
                    {item.selecionado ? "Tirar a escolha" : `Escolher ${item.nome}`}
                  </button>
                  <label className="campo">
                    <span>Adesão combinada</span>
                    <input
                      value={adesoes[item.id] ?? ""}
                      placeholder={centavosParaCampo(item.adesao_original_centavos)}
                      onChange={(evento) => setAdesoes((atual) => ({ ...atual, [item.id]: evento.target.value }))}
                    />
                    <small className="ajuda">Em branco usa a da tabela, {formatarReais(item.adesao_original_centavos)}.</small>
                  </label>
                  {item.adicionais.length ? (
                    <div>
                      <p className="ajuda" style={{ margin: "0 0 0.3rem" }}>Adicionais</p>
                      {item.adicionais.map((extra) => (
                        <label key={extra.id} className="check">
                          <input
                            type="checkbox"
                            checked={extra.marcado}
                            onChange={() => alternarAdicional(item.id, extra.id)}
                          />
                          <span>
                            {extra.nome}
                            {extra.preco_centavos > 0 ? ` · ${formatarReais(extra.preco_centavos)}/mês` : " · incluso no preço"}
                          </span>
                        </label>
                      ))}
                    </div>
                  ) : null}
                  <details className="saiba">
                    <summary>Ver {item.servicos.length} serviços</summary>
                    <ul style={{ margin: "0.4rem 0 0", paddingLeft: "1.1rem" }}>
                      {item.servicos.map((servico) => (
                        <li key={servico.texto}>{servico.texto}</li>
                      ))}
                    </ul>
                  </details>
                </article>
              ))}
            </div>
          </>
        ) : null}

        <p className="ajuda" style={{ margin: 0 }}>Salvar guarda o que já foi preenchido. Gerar cotação é o que cria a proposta com número.</p>
        <div className="passos-nav">
          <button className="btn btn-ghost" type="button" onClick={() => setPasso(2)}>Etapa anterior</button>
          <div className="acoes-form passos-direita">
            <button className="btn btn-ghost" type="button" onClick={() => setConfirmarSalvar(true)} disabled={ocupado === "salvar"}>
              {ocupado === "salvar" ? "Salvando…" : "Salvar cadastro"}
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => preverCotacao({ cadastro, ajuste }).then(setResultado)}>
              Recalcular
            </button>
            <button className="btn btn-primary" type="button" onClick={() => setConfirmarGerar(true)} disabled={ocupado === "gerar"}>
              {ocupado === "gerar" ? "Gerando…" : "Gerar cotação"}
            </button>
          </div>
        </div>
        {proposta ? (
          <div className="cartao" style={{ padding: "0.9rem", display: "grid", gap: "0.6rem", background: "var(--color-pine-2)" }}>
            <strong>Proposta {proposta.numero}</strong>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <a className="btn btn-ink btn-miudo" href={`/p/${proposta.token}`} target="_blank" rel="noreferrer">
                Abrir proposta
              </a>
              <button className="btn btn-ghost btn-miudo" type="button" onClick={() => copiar(linkProposta)}>
                Copiar link
              </button>
              <a
                className="btn btn-ghost btn-miudo"
                href={linkWhatsapp(
                  clienteWhatsapp || celular,
                  `Olá, ${clienteNome}! Segue a proposta Vértice ${proposta.numero} do ${modelo}, que circula em ${nomeUf(uf)}. ${linkProposta}`,
                )}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp do cliente
              </a>
            </div>
          </div>
        ) : null}
      </section>
      {confirmarSalvar ? (
        <div className="popup" role="dialog" aria-modal="true">
          <div className="popup-caixa confirma">
            <p className="olho">Confirmar</p>
            <h2>Salvar o cadastro</h2>
            <p>Guarda cliente, veículo e data. A proposta numerada só nasce em Gerar cotação.</p>
            <div className="popup-acoes">
              <button className="btn btn-ghost" type="button" onClick={() => setConfirmarSalvar(false)}>Cancelar</button>
              <button className="btn btn-primary" type="button" onClick={() => { setConfirmarSalvar(false); void aoSalvar(); }}>Confirmar</button>
            </div>
          </div>
        </div>
      ) : null}
      {confirmarGerar ? (
        <div className="popup" role="dialog" aria-modal="true">
          <div className="popup-caixa confirma">
            <p className="olho">Confirmar</p>
            <h2>Gerar a cotação</h2>
            <p>Isso grava um retrato com número. Se a tabela mudar depois, estes valores continuam os mesmos.</p>
            <div className="popup-acoes">
              <button className="btn btn-ghost" type="button" onClick={() => setConfirmarGerar(false)}>Cancelar</button>
              <button className="btn btn-primary" type="button" onClick={() => { setConfirmarGerar(false); void aoGerar(); }}>Confirmar</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
