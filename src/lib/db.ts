// SQLite local (data/vertice.db). Na primeira vez copia o dados.json pra dentro das tabelas.
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { hojeSp } from "@/lib/hoje";
import { hashSenha } from "@/lib/senha";

export { hojeSp };

// Guardo a conexão no global pra o hot reload do Next não abrir o arquivo duas vezes.
const globalForDb = globalThis as unknown as { verticeDb?: Database.Database };

function caminhoBanco(): string {
  return process.env.VERTICE_DB || path.join(process.cwd(), "data", "vertice.db");
}

// Cria as tabelas se ainda não existirem e, só na primeira vez, carrega o pacote oficial.
function migrar(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS meta (
      chave TEXT PRIMARY KEY,
      valor TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS usuarios (
      id TEXT PRIMARY KEY,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      senha_hash TEXT NOT NULL,
      papel TEXT NOT NULL,
      whatsapp TEXT NOT NULL DEFAULT '',
      base_id TEXT,
      ativo INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS sessoes (
      token TEXT PRIMARY KEY,
      usuario_id TEXT NOT NULL,
      expira_em INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS regionais (
      pos INTEGER NOT NULL,
      id TEXT PRIMARY KEY,
      nome TEXT NOT NULL,
      ufs TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS bases (
      pos INTEGER NOT NULL,
      id TEXT PRIMARY KEY,
      nome TEXT NOT NULL,
      publico TEXT NOT NULL,
      regionais TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS categorias (
      pos INTEGER NOT NULL,
      id TEXT PRIMARY KEY,
      nome TEXT NOT NULL,
      tipo_veiculo TEXT NOT NULL,
      desempate INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS servicos (
      pos INTEGER NOT NULL,
      id TEXT PRIMARY KEY,
      nome TEXT NOT NULL,
      tipo TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS adicionais (
      pos INTEGER NOT NULL,
      id TEXT PRIMARY KEY,
      nome TEXT NOT NULL,
      preco_centavos INTEGER NOT NULL,
      conflita_com TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS planos (
      pos INTEGER NOT NULL,
      id TEXT PRIMARY KEY,
      nome TEXT NOT NULL,
      descricao TEXT NOT NULL,
      tipo_veiculo TEXT NOT NULL,
      ordem INTEGER NOT NULL,
      regionais TEXT NOT NULL,
      composicao TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tabelas (
      pos INTEGER NOT NULL,
      id TEXT PRIMARY KEY,
      regional TEXT NOT NULL,
      nome TEXT NOT NULL,
      vigente_de TEXT NOT NULL,
      vigente_ate TEXT,
      adesao_padrao_centavos INTEGER NOT NULL,
      lista_de_veiculos TEXT NOT NULL,
      teto_centavos TEXT NOT NULL,
      faixas TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS listas (
      id TEXT PRIMARY KEY,
      payload TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS negociacoes (
      id TEXT PRIMARY KEY,
      numero INTEGER NOT NULL,
      etapa TEXT NOT NULL,
      cliente_nome TEXT NOT NULL,
      cliente_celular TEXT NOT NULL,
      cliente_email TEXT NOT NULL,
      placa TEXT NOT NULL DEFAULT '',
      tipo TEXT NOT NULL,
      marca TEXT NOT NULL,
      modelo TEXT NOT NULL,
      ano_modelo INTEGER,
      valor_fipe_centavos INTEGER NOT NULL,
      uf TEXT NOT NULL,
      base_id TEXT NOT NULL,
      vendedor_id TEXT NOT NULL,
      motivo_perda TEXT,
      ajuste_json TEXT NOT NULL DEFAULT '{}',
      data_cotacao TEXT NOT NULL DEFAULT '',
      criada_em TEXT NOT NULL,
      atualizada_em TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cotacoes (
      id TEXT PRIMARY KEY,
      numero INTEGER NOT NULL UNIQUE,
      token TEXT NOT NULL UNIQUE,
      negociacao_id TEXT NOT NULL,
      vendedor_id TEXT NOT NULL,
      snapshot TEXT NOT NULL,
      criada_em TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS contadores (
      nome TEXT PRIMARY KEY,
      valor INTEGER NOT NULL
    );
  `);

  const seeded = db.prepare("SELECT valor FROM meta WHERE chave = 'seeded'").get() as { valor: string } | undefined;
  if (!seeded) {
    const tx = db.transaction(() => {
      semearCatalogo(db);
      semearUsuarios(db);
      db.prepare("INSERT INTO contadores (nome, valor) VALUES ('negociacao', 0), ('cotacao', 0)").run();
      db.prepare("INSERT INTO meta (chave, valor) VALUES ('seeded', '1')").run();
    });
    tx();
  }
}

// dados.json é o pacote do teste. Não edito esse arquivo na mão.
export function lerPacote() {
  const arquivo = path.join(process.cwd(), "dados.json");
  return JSON.parse(fs.readFileSync(arquivo, "utf8"));
}

// Copia regionais, planos, faixas e a lista de veículos do JSON pro banco.
// Listas (ufs, faixas, composição) vão como texto JSON na coluna.
export function semearCatalogo(db: Database.Database) {
  const dados = lerPacote();
  const regional = db.prepare("INSERT INTO regionais (pos, id, nome, ufs) VALUES (?, ?, ?, ?)");
  dados.regionais.forEach((item: { id: string; nome: string; ufs: string[] }, indice: number) => {
    regional.run(indice, item.id, item.nome, JSON.stringify(item.ufs));
  });

  const base = db.prepare("INSERT INTO bases (pos, id, nome, publico, regionais) VALUES (?, ?, ?, ?, ?)");
  dados.bases.forEach(
    (item: { id: string; nome: string; publico: string; regionais: string[] }, indice: number) => {
      base.run(indice, item.id, item.nome, item.publico, JSON.stringify(item.regionais));
    },
  );

  const categoria = db.prepare(
    "INSERT INTO categorias (pos, id, nome, tipo_veiculo, desempate) VALUES (?, ?, ?, ?, ?)",
  );
  dados.categorias.forEach(
    (item: { id: string; nome: string; tipo_veiculo: string; desempate: number }, indice: number) => {
      categoria.run(indice, item.id, item.nome, item.tipo_veiculo, item.desempate);
    },
  );

  const servico = db.prepare("INSERT INTO servicos (pos, id, nome, tipo) VALUES (?, ?, ?, ?)");
  dados.servicos.forEach((item: { id: string; nome: string; tipo: string }, indice: number) => {
    servico.run(indice, item.id, item.nome, item.tipo);
  });

  const adicional = db.prepare(
    "INSERT INTO adicionais (pos, id, nome, preco_centavos, conflita_com) VALUES (?, ?, ?, ?, ?)",
  );
  dados.adicionais.forEach(
    (
      item: { id: string; nome: string; preco_centavos: number; conflita_com: string[] },
      indice: number,
    ) => {
      adicional.run(indice, item.id, item.nome, item.preco_centavos, JSON.stringify(item.conflita_com ?? []));
    },
  );

  const plano = db.prepare(
    "INSERT INTO planos (pos, id, nome, descricao, tipo_veiculo, ordem, regionais, composicao) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  );
  dados.planos.forEach(
    (
      item: {
        id: string;
        nome: string;
        descricao: string;
        tipo_veiculo: string;
        ordem: number;
        regionais: string[];
        composicao: unknown;
      },
      indice: number,
    ) => {
      plano.run(
        indice,
        item.id,
        item.nome,
        item.descricao,
        item.tipo_veiculo,
        item.ordem,
        JSON.stringify(item.regionais),
        JSON.stringify(item.composicao),
      );
    },
  );

  const tabela = db.prepare(
    `INSERT INTO tabelas (
      pos, id, regional, nome, vigente_de, vigente_ate, adesao_padrao_centavos, lista_de_veiculos, teto_centavos, faixas
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  dados.tabelas.forEach(
    (
      item: {
        id: string;
        regional: string;
        nome: string;
        vigente_de: string;
        vigente_ate: string | null;
        adesao_padrao_centavos: number;
        lista_de_veiculos: string;
        teto_centavos: unknown;
        faixas: unknown;
      },
      indice: number,
    ) => {
      tabela.run(
        indice,
        item.id,
        item.regional,
        item.nome,
        item.vigente_de,
        item.vigente_ate,
        item.adesao_padrao_centavos,
        item.lista_de_veiculos,
        JSON.stringify(item.teto_centavos ?? {}),
        JSON.stringify(item.faixas),
      );
    },
  );

  const lista = db.prepare("INSERT INTO listas (id, payload) VALUES (?, ?)");
  for (const [id, payload] of Object.entries(dados.listas_de_veiculos)) {
    lista.run(id, JSON.stringify(payload));
  }
}

// Dois logins de teste. A senha já entra hasheada, nunca em texto puro.
function semearUsuarios(db: Database.Database) {
  const inserir = db.prepare(
    `INSERT INTO usuarios (id, nome, email, senha_hash, papel, whatsapp, base_id, ativo)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
  );
  inserir.run(
    "usr-admin",
    "Admin Vértice",
    "admin@vertice.test",
    hashSenha("vertice-admin"),
    "admin",
    "11988880000",
    "ligados-internos",
  );
  inserir.run(
    "usr-vendas",
    "Vendas Vértice",
    "vendas@vertice.test",
    hashSenha("vertice-vendas"),
    "vendedor",
    "11999990000",
    "ligados-internos",
  );
}

// Abre o banco (ou reusa o que já está aberto) e roda a migração.
export function getDb(): Database.Database {
  if (globalForDb.verticeDb) return globalForDb.verticeDb;
  const arquivo = caminhoBanco();
  fs.mkdirSync(path.dirname(arquivo), { recursive: true });
  const db = new Database(arquivo);
  db.pragma("journal_mode = WAL"); // aguenta leitura enquanto grava, ajuda no OneDrive
  migrar(db);
  globalForDb.verticeDb = db;
  return db;
}

export function fecharConexao() {
  globalForDb.verticeDb?.close();
  globalForDb.verticeDb = undefined;
}

// Número sequencial (NEG-0001, proposta 000001). A transação evita dois iguais ao mesmo tempo.
export function proximoNumero(nome: "negociacao" | "cotacao"): number {
  const db = getDb();
  const tx = db.transaction(() => {
    db.prepare("UPDATE contadores SET valor = valor + 1 WHERE nome = ?").run(nome);
    const row = db.prepare("SELECT valor FROM contadores WHERE nome = ?").get(nome) as { valor: number };
    return row.valor;
  });
  return tx();
}

export function agoraIso(): string {
  return new Date().toISOString();
}

