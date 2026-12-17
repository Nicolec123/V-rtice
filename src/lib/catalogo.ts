// Lê as tabelas de preço uma vez e guarda na memória. Se o admin editar, a gente limpa o cache.
import type { Catalogo } from "@/lib/cotacao/tipos";
import { fecharConexao, getDb, semearCatalogo } from "@/lib/db";

let cache: Catalogo | null = null;

type Linha = Record<string, unknown>;

function json<T>(valor: unknown): T {
  return JSON.parse(String(valor)) as T;
}

// Junta tudo que o motor precisa: regionais, planos, faixas e a lista de veículos.
export function lerCatalogoDoBanco(): Catalogo {
  const db = getDb();
  const regionais = db.prepare("SELECT * FROM regionais ORDER BY pos").all() as Linha[];
  const bases = db.prepare("SELECT * FROM bases ORDER BY pos").all() as Linha[];
  const categorias = db.prepare("SELECT * FROM categorias ORDER BY pos").all() as Linha[];
  const servicos = db.prepare("SELECT * FROM servicos ORDER BY pos").all() as Linha[];
  const adicionais = db.prepare("SELECT * FROM adicionais ORDER BY pos").all() as Linha[];
  const planos = db.prepare("SELECT * FROM planos ORDER BY pos").all() as Linha[];
  const tabelas = db.prepare("SELECT * FROM tabelas ORDER BY pos").all() as Linha[];
  const listas = db.prepare("SELECT id, payload FROM listas").all() as Linha[];

  return {
    regionais: regionais.map((item) => ({
      id: String(item.id),
      nome: String(item.nome),
      ufs: json<string[]>(item.ufs),
    })),
    bases: bases.map((item) => ({
      id: String(item.id),
      nome: String(item.nome),
      publico: String(item.publico),
      regionais: json<string[]>(item.regionais),
    })),
    categorias: categorias.map((item) => ({
      id: String(item.id),
      nome: String(item.nome),
      tipo_veiculo: String(item.tipo_veiculo),
      desempate: Number(item.desempate),
    })),
    servicos: servicos.map((item) => ({
      id: String(item.id),
      nome: String(item.nome),
      tipo: String(item.tipo),
    })),
    adicionais: adicionais.map((item) => ({
      id: String(item.id),
      nome: String(item.nome),
      preco_centavos: Number(item.preco_centavos),
      conflita_com: json<string[]>(item.conflita_com),
    })),
    planos: planos.map((item) => ({
      id: String(item.id),
      nome: String(item.nome),
      descricao: String(item.descricao),
      tipo_veiculo: String(item.tipo_veiculo),
      ordem: Number(item.ordem),
      regionais: json(item.regionais),
      composicao: json(item.composicao),
    })),
    tabelas: tabelas.map((item) => ({
      id: String(item.id),
      regional: String(item.regional),
      nome: String(item.nome),
      vigente_de: String(item.vigente_de),
      vigente_ate: item.vigente_ate == null ? null : String(item.vigente_ate),
      adesao_padrao_centavos: Number(item.adesao_padrao_centavos),
      lista_de_veiculos: String(item.lista_de_veiculos),
      teto_centavos: json(item.teto_centavos),
      faixas: json(item.faixas),
    })),
    listas_de_veiculos: Object.fromEntries(listas.map((item) => [String(item.id), json(item.payload)])),
  };
}

// Usar essa nas telas. A primeira chamada lê o banco, as próximas usam a memória.
export function obterCatalogo(): Catalogo {
  if (!cache) cache = lerCatalogoDoBanco();
  return cache;
}

// Chamar depois de salvar configuração, senão a cotação continua com o preço velho.
export function invalidarCatalogo() {
  cache = null;
}

// Apaga o catálogo editado e carrega o dados.json de novo. Negociações não são apagadas.
export function restaurarPacoteOriginal() {
  const db = getDb();
  const tx = db.transaction(() => {
    db.exec(`
      DELETE FROM regionais;
      DELETE FROM bases;
      DELETE FROM categorias;
      DELETE FROM servicos;
      DELETE FROM adicionais;
      DELETE FROM planos;
      DELETE FROM tabelas;
      DELETE FROM listas;
    `);
    semearCatalogo(db);
  });
  tx();
  invalidarCatalogo();
}

export function fecharBanco() {
  cache = null;
  fecharConexao();
}
