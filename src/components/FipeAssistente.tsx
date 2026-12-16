"use client";

import { useEffect, useState } from "react";

const TIPO_FIPE: Record<string, string> = {
  carro: "cars",
  moto: "motorcycles",
  caminhao: "trucks",
};

type Opcao = { code: string; name: string };

export function FipeAssistente({
  tipo,
  onPreencher,
}: {
  tipo: string;
  onPreencher: (dados: { marca: string; modelo: string; ano: number | null; valor_centavos: number }) => void;
}) {
  const [marcas, setMarcas] = useState<Opcao[]>([]);
  const [modelos, setModelos] = useState<Opcao[]>([]);
  const [anos, setAnos] = useState<Opcao[]>([]);
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [ano, setAno] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState("");

  useEffect(() => {
    setMarcas([]);
    setModelos([]);
    setAnos([]);
    setMarca("");
    setModelo("");
    setAno("");
    setErro("");
  }, [tipo]);

  async function buscar(url: string) {
    const resposta = await fetch(url);
    const corpo = await resposta.json();
    if (!resposta.ok) throw new Error(corpo.erro || "Falha na FIPE.");
    return corpo;
  }

  async function carregarMarcas() {
    setCarregando("marcas");
    setErro("");
    try {
      const corpo = await buscar(`/api/fipe?tipo=${TIPO_FIPE[tipo] ?? "cars"}&recurso=brands`);
      setMarcas(corpo.opcoes ?? []);
      if (!corpo.opcoes?.length) setErro("A FIPE não devolveu marcas. Digite à mão.");
    } catch (erroBusca) {
      setErro(erroBusca instanceof Error ? erroBusca.message : "Falha na FIPE.");
    } finally {
      setCarregando("");
    }
  }

  async function aoEscolherMarca(codigo: string) {
    setMarca(codigo);
    setModelo("");
    setAno("");
    setModelos([]);
    setAnos([]);
    if (!codigo) return;
    setCarregando("modelos");
    setErro("");
    try {
      const corpo = await buscar(`/api/fipe?tipo=${TIPO_FIPE[tipo] ?? "cars"}&recurso=models&marca=${codigo}`);
      setModelos(corpo.opcoes ?? []);
    } catch (erroBusca) {
      setErro(erroBusca instanceof Error ? erroBusca.message : "Falha na FIPE.");
    } finally {
      setCarregando("");
    }
  }

  async function aoEscolherModelo(codigo: string) {
    setModelo(codigo);
    setAno("");
    setAnos([]);
    if (!codigo || !marca) return;
    setCarregando("anos");
    setErro("");
    try {
      const corpo = await buscar(
        `/api/fipe?tipo=${TIPO_FIPE[tipo] ?? "cars"}&recurso=years&marca=${marca}&modelo=${codigo}`,
      );
      setAnos(corpo.opcoes ?? []);
    } catch (erroBusca) {
      setErro(erroBusca instanceof Error ? erroBusca.message : "Falha na FIPE.");
    } finally {
      setCarregando("");
    }
  }

  async function aoEscolherAno(codigo: string) {
    setAno(codigo);
    if (!codigo || !marca || !modelo) return;
    setCarregando("preco");
    setErro("");
    try {
      const corpo = await buscar(
        `/api/fipe?tipo=${TIPO_FIPE[tipo] ?? "cars"}&recurso=price&marca=${marca}&modelo=${modelo}&ano=${encodeURIComponent(codigo)}`,
      );
      onPreencher({
        marca: corpo.marca,
        modelo: corpo.modelo,
        ano: corpo.ano,
        valor_centavos: corpo.valor_centavos,
      });
    } catch (erroBusca) {
      setErro(erroBusca instanceof Error ? erroBusca.message : "Falha na FIPE.");
    } finally {
      setCarregando("");
    }
  }

  return (
    <div className="cartao" style={{ padding: "0.9rem", display: "grid", gap: "0.7rem", background: "var(--color-warn)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "0.6rem", flexWrap: "wrap" }}>
        <strong>Buscar na FIPE</strong>
        <button className="btn btn-ghost btn-miudo" type="button" onClick={carregarMarcas}>
          {carregando === "marcas" ? "Buscando…" : marcas.length ? "Atualizar marcas" : "Carregar marcas"}
        </button>
      </div>
      <p className="ajuda" style={{ margin: 0 }}>
        A consulta pública às vezes recusa. Se isso acontecer, digite marca, modelo, ano e valor nos campos abaixo.
      </p>
      {erro ? <p className="aviso aviso-erro" style={{ margin: 0 }}>{erro}</p> : null}
      <div className="grade grade-3">
        <label className="campo">
          <span>Marca FIPE</span>
          <select value={marca} onChange={(evento) => aoEscolherMarca(evento.target.value)}>
            <option value="">{marcas.length ? "Escolha" : "Carregue as marcas"}</option>
            {marcas.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="campo">
          <span>Modelo</span>
          <select value={modelo} onChange={(evento) => aoEscolherModelo(evento.target.value)} disabled={!modelos.length}>
            <option value="">{carregando === "modelos" ? "Carregando…" : "Escolha"}</option>
            {modelos.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="campo">
          <span>Ano</span>
          <select value={ano} onChange={(evento) => aoEscolherAno(evento.target.value)} disabled={!anos.length}>
            <option value="">{carregando === "anos" || carregando === "preco" ? "Carregando…" : "Escolha"}</option>
            {anos.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
