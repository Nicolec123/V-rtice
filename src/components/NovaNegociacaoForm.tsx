"use client";

import { useState } from "react";
import { criarNegociacao } from "@/actions/negociacoes";
import { FipeAssistente } from "@/components/FipeAssistente";
import { centavosParaCampo, parseReais } from "@/lib/dinheiro";
import { hojeSp } from "@/lib/hoje";

import { UFS } from "@/lib/ufs";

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

  async function aoEnviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro("");
    const form = new FormData(evento.currentTarget);
    const centavos = parseReais(valor);
    if (centavos == null) {
      setErro("Informe o valor FIPE. Exemplo: 77.829,00");
      return;
    }
    setEnviando(true);
    try {
      const resposta = await criarNegociacao({
        cliente_nome: String(form.get("cliente_nome") ?? ""),
        cliente_celular: String(form.get("cliente_celular") ?? ""),
        cliente_email: String(form.get("cliente_email") ?? ""),
        placa: String(form.get("placa") ?? ""),
        tipo,
        marca,
        modelo,
        ano_modelo: ano ? Number(ano) : null,
        valor_fipe_centavos: centavos,
        uf,
        base_id: baseId,
        data: String(form.get("data") ?? ""),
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

  return (
    <form onSubmit={aoEnviar} className="grade" style={{ gap: "1rem" }}>
      {erro ? <p className="aviso aviso-erro">{erro}</p> : null}
      <section className="grade grade-2">
        <div className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.75rem" }}>
          <h2 style={{ margin: 0 }}>Cliente</h2>
          <label className="campo">
            <span>Nome</span>
            <input name="cliente_nome" required placeholder="Como a pessoa quer ser chamada" />
          </label>
          <label className="campo">
            <span>Celular</span>
            <input name="cliente_celular" required inputMode="tel" placeholder="(11) 98888-0000" />
          </label>
          <label className="campo">
            <span>E-mail</span>
            <input name="cliente_email" type="email" required placeholder="cliente@email.com" />
          </label>
        </div>
        <div className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.75rem" }}>
          <h2 style={{ margin: 0 }}>Veículo</h2>
          <div className="grade grade-2">
            <label className="campo">
              <span>Placa</span>
              <input name="placa" required placeholder="ABC1D23" style={{ textTransform: "uppercase" }} />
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
            <input value={marca} onChange={(evento) => setMarca(evento.target.value)} required />
          </label>
          <label className="campo">
            <span>Modelo</span>
            <input value={modelo} onChange={(evento) => setModelo(evento.target.value)} required />
          </label>
          <div className="grade grade-2">
            <label className="campo">
              <span>Ano</span>
              <input value={ano} onChange={(evento) => setAno(evento.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" required />
            </label>
            <label className="campo">
              <span>Valor FIPE</span>
              <input value={valor} onChange={(evento) => setValor(evento.target.value)} inputMode="decimal" placeholder="77.829,00" required />
            </label>
          </div>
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
        </div>
      </section>
      <section className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.75rem" }}>
        <div className="grade grade-2">
          <label className="campo">
            <span>Data da cotação</span>
            <input name="data" type="date" defaultValue={hojeSp()} required />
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
            <p className="ajuda" style={{ margin: 0 }}>
              A cotação sai pela sua base. Quem administra pode trocar isso no cadastro do usuário.
            </p>
          )}
        </div>
        <div>
          <button className="btn btn-primary" type="submit" disabled={enviando}>
            {enviando ? "Abrindo…" : "Ver os planos"}
          </button>
        </div>
      </section>
    </form>
  );
}
