"use client";

// Formulário dos 3 primeiros passos. No fim chama criarNegociacao e abre a mesa.

import { useEffect, useState } from "react";
import { criarNegociacao } from "@/actions/negociacoes";
import { FipeAssistente } from "@/components/FipeAssistente";
import { Passos } from "@/shared/ui/Passos";
import { centavosParaCampo, parseReais } from "@/lib/dinheiro";
import { hojeSp } from "@/lib/hoje";
import { UFS } from "@/lib/ufs";

const PASSOS = ["Cliente", "Veículo", "Onde e quando"];

export function NovaNegociacaoForm({
  admin,
  bases,
  baseInicial,
}: {
  admin: boolean;
  bases: { id: string; nome: string }[];
  baseInicial: string;
}) {
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [tipo, setTipo] = useState("carro");
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [ano, setAno] = useState("");
  const [valor, setValor] = useState("");
  const [uf, setUf] = useState("SP");
  const [baseId, setBaseId] = useState(baseInicial);
  const [passo, setPasso] = useState(0);
  const [liberado, setLiberado] = useState(0);
  const [confirmar, setConfirmar] = useState(false);
  const [nome, setNome] = useState("");
  const [celular, setCelular] = useState("");
  const [email, setEmail] = useState("");
  const [placa, setPlaca] = useState("");
  const [data, setData] = useState(hojeSp());

  useEffect(() => {
    if (!erro) return;
    const timer = setTimeout(() => setErro(""), 5000);
    return () => clearTimeout(timer);
  }, [erro]);

  async function criar() {
    setConfirmar(false);
    setErro("");
    const centavos = parseReais(valor);
    if (centavos == null) {
      setErro("Informe o valor FIPE. Exemplo: 77.829,00");
      return;
    }
    setEnviando(true);
    try {
      const resposta = await criarNegociacao({
        cliente_nome: nome,
        cliente_celular: celular,
        cliente_email: email,
        placa,
        tipo,
        marca,
        modelo,
        ano_modelo: ano ? Number(ano) : null,
        valor_fipe_centavos: centavos,
        uf,
        base_id: baseId,
        data,
      });
      if (resposta?.erro) {
        setErro(resposta.erro);
        setEnviando(false);
      }
    } catch (falha) {
      const digest = falha && typeof falha === "object" && "digest" in falha ? String((falha as { digest: unknown }).digest) : "";
      if (digest.includes("NEXT_REDIRECT")) throw falha;
      setErro("Não foi possível abrir a negociação.");
      setEnviando(false);
    }
  }

  // Não deixa pular o passo com campo vazio. A validação de verdade acontece no servidor.
  function continuar() {
    if (passo === 0 && (nome.trim().length < 3 || celular.replace(/\D/g, "").length < 10 || !email.includes("@"))) {
      setErro("Preencha nome, celular e e-mail antes de seguir.");
      return;
    }
    if (passo === 1 && (!placa.trim() || !marca.trim() || !modelo.trim() || ano.length !== 4 || parseReais(valor) == null)) {
      setErro("Preencha placa, marca, modelo, ano e o valor FIPE.");
      return;
    }
    setErro("");
    const proximo = Math.min(passo + 1, 2);
    setLiberado((atual) => Math.max(atual, proximo));
    setPasso(proximo);
  }

  return (
    <form
      onSubmit={(evento) => {
        evento.preventDefault();
        setConfirmar(true);
      }}
      className="grade"
      style={{ gap: "1rem" }}
    >
      <Passos
        itens={PASSOS}
        atual={passo}
        liberado={liberado}
        onIr={(indice) => {
          if (indice <= liberado) setPasso(indice);
        }}
      />
      {erro ? <p className="aviso aviso-erro">{erro}</p> : null}
      {passo === 0 ? <section className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.75rem" }}>
        <h2 style={{ margin: 0 }}>Quem está comprando</h2>
        <label className="campo">
          <span>Nome</span>
          <input value={nome} onChange={(evento) => setNome(evento.target.value)} placeholder="Como a pessoa quer ser chamada" />
        </label>
        <label className="campo">
          <span>Celular</span>
          <input value={celular} onChange={(evento) => setCelular(evento.target.value)} inputMode="tel" placeholder="(11) 98888-0000" />
        </label>
        <label className="campo">
          <span>E-mail</span>
          <input value={email} onChange={(evento) => setEmail(evento.target.value)} type="email" placeholder="cliente@email.com" />
        </label>
      </section> : null}
      {passo === 1 ? <section className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.75rem" }}>
        <h2 style={{ margin: 0 }}>O veículo</h2>
        <div className="grade grade-2">
          <label className="campo">
            <span>Placa</span>
            <input value={placa} onChange={(evento) => setPlaca(evento.target.value.toUpperCase())} placeholder="ABC1D23" />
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
        <label className="campo">
          <span>Marca</span>
          <input value={marca} onChange={(evento) => setMarca(evento.target.value)} />
        </label>
        <label className="campo">
          <span>Modelo</span>
          <input value={modelo} onChange={(evento) => setModelo(evento.target.value)} />
        </label>
        <div className="grade grade-2">
          <label className="campo">
            <span>Ano</span>
            <input value={ano} onChange={(evento) => setAno(evento.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" />
          </label>
          <label className="campo">
            <span>Valor FIPE</span>
            <input value={valor} onChange={(evento) => setValor(evento.target.value)} inputMode="decimal" placeholder="77.829,00" />
          </label>
        </div>
      </section> : null}
      {passo === 2 ? <section className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.75rem" }}>
        <h2 style={{ margin: 0 }}>Onde circula e em que dia cotar</h2>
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
          <small className="ajuda">A tabela vigente é a desta data. O Sudeste mudou em 30/09/2026.</small>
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
        ) : (
          <p className="ajuda" style={{ margin: 0 }}>A cotação sai pela base de quem está vendendo.</p>
        )}
      </section> : null}
      <div className="passos-nav">
        {passo > 0 ? (
          <button className="btn btn-ghost" type="button" onClick={() => setPasso((atual) => atual - 1)}>
            Etapa anterior
          </button>
        ) : (
          <span />
        )}
        {passo < 2 ? (
          <button className="btn btn-primary" type="button" onClick={continuar}>
            Continuar
          </button>
        ) : (
          <button className="btn btn-primary" type="button" disabled={enviando} onClick={() => setConfirmar(true)}>
            {enviando ? "Abrindo…" : "Ver os planos"}
          </button>
        )}
      </div>
      {confirmar ? (
        <div className="popup" role="dialog" aria-modal="true">
          <div className="popup-caixa confirma">
            <p className="olho">Confirmar</p>
            <h2>Abrir a negociação?</h2>
            <p className="ajuda">Os dados do cliente, do veículo e da data entram na mesa. A proposta ainda não é gerada.</p>
            <div className="popup-acoes">
              <button className="btn btn-ghost" type="button" onClick={() => setConfirmar(false)}>Cancelar</button>
              <button className="btn btn-primary" type="button" onClick={() => void criar()}>Confirmar</button>
            </div>
          </div>
        </div>
      ) : null}
    </form>
  );
}
