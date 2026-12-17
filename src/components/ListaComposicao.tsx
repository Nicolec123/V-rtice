"use client";

// Lista de serviços ou adicionais do plano. O texto longo cabe no balão do "?".
import { useState } from "react";
import { Check } from "lucide-react";

const LIMITE = 140;

// Na grade eu corto em 72 letras. A frase inteira fica no balão e na proposta.
function resumir(valor: string) {
  const texto = valor.trim() || "A proposta usa o nome";
  return texto.length > 72 ? `${texto.slice(0, 72)}…` : texto;
}

type Opcao = { id: string; nome: string; sugestao?: string };
type Item = { id: string; valor: string };

export function ListaComposicao({
  titulo,
  ajuda,
  coluna,
  nomeMarca,
  prefixo,
  opcoes,
  iniciais,
  placeholderCampo,
  rotuloBotao,
  precoObrigatorio = false,
}: {
  titulo: string;
  ajuda: string;
  coluna: string;
  nomeMarca: string;
  prefixo: string;
  opcoes: Opcao[];
  iniciais: Item[];
  placeholderCampo: string;
  rotuloBotao: string;
  precoObrigatorio?: boolean;
}) {
  const [itens, setItens] = useState<Item[]>(iniciais);
  const [modo, setModo] = useState<"adicionar" | "editar" | "excluir" | null>(null);
  const [escolha, setEscolha] = useState("");
  const [texto, setTexto] = useState("");
  const [aviso, setAviso] = useState("");
  const nomes = new Map(opcoes.map((opcao) => [opcao.id, opcao.nome]));
  const livres = opcoes.filter((opcao) => !itens.some((item) => item.id === opcao.id));

  function abrir() {
    const primeira = livres[0];
    setEscolha(primeira?.id ?? "");
    setTexto(primeira?.sugestao ?? "");
    setAviso("");
    setModo("adicionar");
  }

  function abrirEdicao(item: Item) {
    setEscolha(item.id);
    setTexto(item.valor);
    setAviso("");
    setModo("editar");
  }

  function aoEscolher(id: string) {
    setEscolha(id);
    setTexto(opcoes.find((opcao) => opcao.id === id)?.sugestao ?? "");
    setAviso("");
  }

  function confirmar() {
    if (!escolha) return;
    if (precoObrigatorio && !texto.trim()) {
      setAviso("Informe o preço. Exemplo: 20,00");
      return;
    }
    const valor = texto.trim().slice(0, LIMITE);
    if (modo === "editar") {
      setItens((atual) => atual.map((item) => (item.id === escolha ? { ...item, valor } : item)));
    } else {
      setItens((atual) => [...atual, { id: escolha, valor }]);
    }
    setModo(null);
  }

  function excluir() {
    setItens((atual) => atual.filter((item) => item.id !== escolha));
    setModo(null);
  }

  return (
    <div className="composicao">
      <div className="composicao-topo">
        <div>
          <h3>{titulo}</h3>
          <p className="ajuda">{ajuda}</p>
        </div>
        <button className="btn btn-ink btn-miudo" type="button" onClick={abrir} disabled={livres.length === 0}>
          {rotuloBotao}
        </button>
      </div>
      <div className="composicao-cabeca">
        <span>Incluir</span>
        <span>{coluna}</span>
        <span>Ações</span>
      </div>
      {itens.length === 0 ? <p className="composicao-vazio">Nenhum item nesta lista.</p> : null}
      {itens.map((item) => (
        <div key={item.id} className="composicao-linha">
          <span className="item-check">
            <Check size={15} aria-hidden="true" />
            <span>{nomes.get(item.id) ?? item.id}</span>
          </span>
          <span className="composicao-texto">
            <input type="hidden" name={nomeMarca} value={item.id} />
            <input type="hidden" name={`${prefixo}_${item.id}`} value={item.valor} />
            <span className="resumo">{resumir(item.valor)}</span>
            <button className="duvida" type="button" aria-label="Ver a frase inteira">
              ?
              <span className="balao" role="tooltip">{item.valor.trim() || "A proposta usa o nome"}</span>
            </button>
          </span>
          <span className="composicao-acoes">
            <button className="acao-editar" type="button" onClick={() => abrirEdicao(item)}>Editar</button>
            <button className="acao-perigo" type="button" onClick={() => { setEscolha(item.id); setModo("excluir"); }}>Excluir</button>
          </span>
        </div>
      ))}
      {modo === "adicionar" || modo === "editar" ? (
        <div className="popup" role="dialog" aria-modal="true" aria-label={rotuloBotao}>
          <div className="popup-caixa confirma">
            <p className="olho">{modo === "editar" ? "Editar" : "Adicionar"}</p>
            <h2>{modo === "editar" ? "Editar item" : rotuloBotao}</h2>
            {modo === "editar" ? (
              <p className="ajuda">{nomes.get(escolha) ?? escolha}</p>
            ) : (
              <label className="campo">
                <span>Incluir</span>
                <select value={escolha} onChange={(evento) => aoEscolher(evento.target.value)}>
                  {livres.map((opcao) => (
                    <option key={opcao.id} value={opcao.id}>{opcao.nome}</option>
                  ))}
                </select>
              </label>
            )}
            <label className="campo">
              <span>{coluna}</span>
              <textarea
                value={texto}
                maxLength={LIMITE}
                placeholder={placeholderCampo}
                onChange={(evento) => setTexto(evento.target.value.slice(0, LIMITE))}
              />
              <small className="ajuda">{texto.trim().length} de {LIMITE} caracteres</small>
            </label>
            {aviso ? <p className="aviso aviso-erro">{aviso}</p> : null}
            <div className="popup-acoes">
              <button className="btn btn-ghost" type="button" onClick={() => setModo(null)}>Cancelar</button>
              <button className="btn btn-primary" type="button" onClick={confirmar} disabled={!escolha}>
                {modo === "editar" ? "Salvar texto" : "Adicionar"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {modo === "excluir" ? (
        <div className="popup" role="dialog" aria-modal="true" aria-label="Excluir">
          <div className="popup-caixa confirma">
            <p className="olho">Confirmar</p>
            <h2>Excluir este item?</h2>
            <p className="ajuda">{nomes.get(escolha) ?? escolha} sai desta lista. O plano só muda quando você salva.</p>
            <div className="popup-acoes">
              <button className="btn btn-ghost" type="button" onClick={() => setModo(null)}>Cancelar</button>
              <button className="btn btn-danger" type="button" onClick={excluir}>Excluir</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
