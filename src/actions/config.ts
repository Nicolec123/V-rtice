"use server";

// Formulários da configuração. Só admin chega aqui. Depois de salvar, limpo o cache do catálogo.
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { exigirAdmin, exigirUsuario } from "@/lib/auth";
import { invalidarCatalogo, obterCatalogo, restaurarPacoteOriginal } from "@/lib/catalogo";
import type { ComposicaoRegional, Faixa } from "@/lib/cotacao/tipos";
import { getDb } from "@/lib/db";
import { parsePercentualBps, parseReais } from "@/lib/dinheiro";
import { hashSenha, verificarSenha } from "@/lib/senha";
import { ufConhecida } from "@/lib/ufs";

// Volta pra mesma tela com ?erro= ou ?ok= na URL. O aviso lê isso.
function voltar(caminho: string, tipo: "erro" | "ok", mensagem: string): never {
  const separador = caminho.includes("?") ? "&" : "?";
  redirect(`${caminho}${separador}${tipo}=${encodeURIComponent(mensagem)}`);
}

// "Sudeste" vira "sudeste". Uso como código da regional, do plano, etc.
function slug(valor: string): string {
  return valor.trim().toLowerCase().replace(/\s+/g, "_");
}

// Cada estado só pode estar em uma regional. Se repetir, eu recuso.
export async function salvarRegional(formData: FormData) {
  await exigirAdmin();
  const id = slug(String(formData.get("id") ?? ""));
  const nome = String(formData.get("nome") ?? "").trim();
  const ufs = String(formData.get("ufs") ?? "")
    .split(/[,\s]+/)
    .map((uf) => uf.trim().toUpperCase())
    .filter(Boolean);
  const novo = formData.get("novo") === "1";
  if (!/^[a-z0-9_]+$/.test(id)) voltar("/configuracao/regionais", "erro", "O código da regional só aceita letras minúsculas, números e _.");
  if (nome.length < 2) voltar("/configuracao/regionais", "erro", "Dê um nome para a regional.");
  if (ufs.length === 0) voltar("/configuracao/regionais", "erro", "Informe ao menos um estado.");
  const desconhecidas = ufs.filter((uf) => !ufConhecida(uf));
  if (desconhecidas.length) {
    voltar("/configuracao/regionais", "erro", `Estado desconhecido: ${desconhecidas.join(", ")}.`);
  }
  const repetidas = ufs.filter((uf, indice) => ufs.indexOf(uf) !== indice);
  if (repetidas.length) voltar("/configuracao/regionais", "erro", "Não repita o mesmo estado na regional.");

  const db = getDb();
  const outras = db.prepare("SELECT id, ufs FROM regionais WHERE id <> ?").all(id) as { id: string; ufs: string }[];
  for (const outra of outras) {
    const lista = JSON.parse(outra.ufs) as string[];
    const conflito = ufs.find((uf) => lista.includes(uf));
    if (conflito) {
      voltar("/configuracao/regionais", "erro", `${conflito} já pertence a outra regional. Cada estado fica em uma só.`);
    }
  }

  if (novo) {
    const existe = db.prepare("SELECT id FROM regionais WHERE id = ?").get(id);
    if (existe) voltar("/configuracao/regionais", "erro", "Já existe uma regional com esse código.");
    const pos = (db.prepare("SELECT COALESCE(MAX(pos), -1) + 1 AS pos FROM regionais").get() as { pos: number }).pos;
    db.prepare("INSERT INTO regionais (pos, id, nome, ufs) VALUES (?, ?, ?, ?)").run(pos, id, nome, JSON.stringify(ufs));
  } else {
    const mudou = db.prepare("UPDATE regionais SET nome = ?, ufs = ? WHERE id = ?").run(nome, JSON.stringify(ufs), id);
    if (mudou.changes === 0) voltar("/configuracao/regionais", "erro", "Regional não encontrada.");
  }
  invalidarCatalogo();
  voltar("/configuracao/regionais", "ok", "Regional salva.");
}

// Não deixo apagar regional que ainda tem tabela ou base apontando pra ela.
export async function excluirRegional(formData: FormData) {
  await exigirAdmin();
  const id = String(formData.get("id") ?? "");
  const db = getDb();
  const bases = db.prepare("SELECT id, regionais FROM bases").all() as { id: string; regionais: string }[];
  if (bases.some((base) => (JSON.parse(base.regionais) as string[]).includes(id))) {
    voltar("/configuracao/regionais", "erro", "Essa regional ainda está ligada a uma base. Tire ela de lá antes.");
  }
  const tabelas = db.prepare("SELECT id FROM tabelas WHERE regional = ?").get(id);
  if (tabelas) voltar("/configuracao/regionais", "erro", "Essa regional ainda tem tabela de preço.");
  db.prepare("DELETE FROM regionais WHERE id = ?").run(id);
  invalidarCatalogo();
  voltar("/configuracao/regionais", "ok", "Regional excluída.");
}

// Base é o grupo de vendas (ex.: Ligados internos). Ela atende uma ou mais regionais.
export async function salvarBase(formData: FormData) {
  await exigirAdmin();
  const id = slug(String(formData.get("id") ?? ""));
  const nome = String(formData.get("nome") ?? "").trim();
  const publico = String(formData.get("publico") ?? "");
  const regionais = formData.getAll("regional").map(String);
  const novo = formData.get("novo") === "1";
  if (!/^[a-z0-9-]+$/.test(id)) voltar("/configuracao/bases", "erro", "O código da base só aceita letras minúsculas, números e hífen.");
  if (nome.length < 2) voltar("/configuracao/bases", "erro", "Dê um nome para a base.");
  if (publico !== "interno" && publico !== "externo") voltar("/configuracao/bases", "erro", "Escolha se a base é interna ou externa.");
  if (regionais.length === 0) voltar("/configuracao/bases", "erro", "Marque ao menos uma regional.");

  const db = getDb();
  const conhecidas = new Set(
    (db.prepare("SELECT id FROM regionais").all() as { id: string }[]).map((item) => item.id),
  );
  if (regionais.some((idRegional) => !conhecidas.has(idRegional))) {
    voltar("/configuracao/bases", "erro", "Uma das regionais marcadas não existe.");
  }

  if (novo) {
    if (db.prepare("SELECT id FROM bases WHERE id = ?").get(id)) {
      voltar("/configuracao/bases", "erro", "Já existe uma base com esse código.");
    }
    const pos = (db.prepare("SELECT COALESCE(MAX(pos), -1) + 1 AS pos FROM bases").get() as { pos: number }).pos;
    db.prepare("INSERT INTO bases (pos, id, nome, publico, regionais) VALUES (?, ?, ?, ?, ?)").run(
      pos,
      id,
      nome,
      publico,
      JSON.stringify(regionais),
    );
  } else {
    const mudou = db
      .prepare("UPDATE bases SET nome = ?, publico = ?, regionais = ? WHERE id = ?")
      .run(nome, publico, JSON.stringify(regionais), id);
    if (mudou.changes === 0) voltar("/configuracao/bases", "erro", "Base não encontrada.");
  }
  invalidarCatalogo();
  voltar("/configuracao/bases", "ok", "Base salva.");
}

// Não apaga base que ainda tem usuário ou negociação.
export async function excluirBase(formData: FormData) {
  await exigirAdmin();
  const id = String(formData.get("id") ?? "");
  const emUso = getDb().prepare("SELECT id FROM negociacoes WHERE base_id = ? LIMIT 1").get(id);
  if (emUso) voltar("/configuracao/bases", "erro", "Já existe negociação nessa base. Ela fica no histórico.");
  const usuarios = getDb().prepare("SELECT id FROM usuarios WHERE base_id = ? LIMIT 1").get(id);
  if (usuarios) voltar("/configuracao/bases", "erro", "Tem usuário vinculado a essa base. Mude a base dele antes.");
  getDb().prepare("DELETE FROM bases WHERE id = ?").run(id);
  invalidarCatalogo();
  voltar("/configuracao/bases", "ok", "Base excluída.");
}

// Serviço é o item da cobertura (roubo, guincho, clube). O texto longo fica na composição do plano.
export async function salvarServico(formData: FormData) {
  await exigirAdmin();
  const id = slug(String(formData.get("id") ?? ""));
  const nome = String(formData.get("nome") ?? "").trim();
  const tipo = String(formData.get("tipo") ?? "").trim() || "cobertura";
  const novo = formData.get("novo") === "1";
  if (!/^[a-z0-9_]+$/.test(id)) voltar("/configuracao/servicos", "erro", "Código inválido.");
  if (nome.length < 2) voltar("/configuracao/servicos", "erro", "Informe o nome do serviço.");
  const db = getDb();
  if (novo) {
    if (db.prepare("SELECT id FROM servicos WHERE id = ?").get(id)) {
      voltar("/configuracao/servicos", "erro", "Já existe um serviço com esse código.");
    }
    const pos = (db.prepare("SELECT COALESCE(MAX(pos), -1) + 1 AS pos FROM servicos").get() as { pos: number }).pos;
    db.prepare("INSERT INTO servicos (pos, id, nome, tipo) VALUES (?, ?, ?, ?)").run(pos, id, nome, tipo);
  } else {
    db.prepare("UPDATE servicos SET nome = ?, tipo = ? WHERE id = ?").run(nome, tipo, id);
  }
  invalidarCatalogo();
  voltar("/configuracao/servicos", "ok", "Serviço salvo.");
}

// Não apaga serviço que ainda está na composição de algum plano.
export async function excluirServico(formData: FormData) {
  await exigirAdmin();
  const id = String(formData.get("id") ?? "");
  const planos = obterCatalogo().planos;
  const usado = planos.some((plano) =>
    Object.values(plano.composicao).some((composicao) => composicao.servicos.some((item) => item.servico === id)),
  );
  if (usado) voltar("/configuracao/servicos", "erro", "Esse serviço ainda entra em algum plano. Tire da composição antes.");
  getDb().prepare("DELETE FROM servicos WHERE id = ?").run(id);
  invalidarCatalogo();
  voltar("/configuracao/servicos", "ok", "Serviço excluído.");
}

// Adicional soma na mensalidade. conflita_com impede marcar dois que não podem juntos.
export async function salvarAdicional(formData: FormData) {
  await exigirAdmin();
  const id = slug(String(formData.get("id") ?? ""));
  const nome = String(formData.get("nome") ?? "").trim();
  const preco = parseReais(String(formData.get("preco") ?? ""));
  const conflitos = formData.getAll("conflito").map(String).filter((item) => item !== id);
  const novo = formData.get("novo") === "1";
  if (!/^[a-z0-9_]+$/.test(id)) voltar("/configuracao/adicionais", "erro", "Código inválido.");
  if (nome.length < 2) voltar("/configuracao/adicionais", "erro", "Informe o nome do adicional.");
  if (preco == null) voltar("/configuracao/adicionais", "erro", "Preço inválido. Use 50,00 por exemplo.");
  const db = getDb();
  if (novo) {
    if (db.prepare("SELECT id FROM adicionais WHERE id = ?").get(id)) {
      voltar("/configuracao/adicionais", "erro", "Já existe um adicional com esse código.");
    }
    const pos = (db.prepare("SELECT COALESCE(MAX(pos), -1) + 1 AS pos FROM adicionais").get() as { pos: number }).pos;
    db.prepare("INSERT INTO adicionais (pos, id, nome, preco_centavos, conflita_com) VALUES (?, ?, ?, ?, ?)").run(
      pos,
      id,
      nome,
      preco,
      JSON.stringify(conflitos),
    );
  } else {
    db.prepare("UPDATE adicionais SET nome = ?, preco_centavos = ?, conflita_com = ? WHERE id = ?").run(
      nome,
      preco,
      JSON.stringify(conflitos),
      id,
    );
  }
  invalidarCatalogo();
  voltar("/configuracao/adicionais", "ok", "Adicional salvo. O preço cobrado na cotação é o que está na composição do plano.");
}

// Não apaga adicional que ainda está oferecido em algum plano.
export async function excluirAdicional(formData: FormData) {
  await exigirAdmin();
  const id = String(formData.get("id") ?? "");
  const usado = obterCatalogo().planos.some((plano) =>
    Object.values(plano.composicao).some((composicao) => composicao.adicionais.some((item) => item.adicional === id)),
  );
  if (usado) voltar("/configuracao/adicionais", "erro", "Esse adicional ainda é oferecido em algum plano.");
  getDb().prepare("DELETE FROM adicionais WHERE id = ?").run(id);
  invalidarCatalogo();
  voltar("/configuracao/adicionais", "ok", "Adicional excluído.");
}

// Salva nome do plano e a composição de cada regional (serviços e adicionais).
export async function salvarPlano(formData: FormData) {
  await exigirAdmin();
  const id = String(formData.get("id") ?? "");
  const regionalAtiva = String(formData.get("regional_ativa") ?? "");
  const nome = String(formData.get("nome") ?? "").trim();
  const descricao = String(formData.get("descricao") ?? "").trim();
  const tipo = String(formData.get("tipo_veiculo") ?? "");
  const ordem = Number(String(formData.get("ordem") ?? ""));
  const regionais = formData.getAll("regional").map(String);
  if (!nome || !descricao) voltar(`/configuracao/planos/${id}?regional=${regionalAtiva}`, "erro", "Nome e descrição são obrigatórios.");
  if (!["carro", "moto", "caminhao"].includes(tipo)) {
    voltar(`/configuracao/planos/${id}?regional=${regionalAtiva}`, "erro", "Tipo de veículo do plano inválido.");
  }
  if (!Number.isInteger(ordem)) voltar(`/configuracao/planos/${id}?regional=${regionalAtiva}`, "erro", "Ordem inválida.");

  const catalogo = obterCatalogo();
  const plano = catalogo.planos.find((item) => item.id === id);
  if (!plano) voltar("/configuracao/planos", "erro", "Plano não encontrado.");
  if (!catalogo.regionais.some((item) => item.id === regionalAtiva)) {
    voltar("/configuracao/planos", "erro", "Regional da composição não encontrada.");
  }

  const servicosMarcados = new Set(formData.getAll("servico").map(String));
  const servicos = catalogo.servicos
    .filter((servico) => servicosMarcados.has(servico.id))
    .map((servico) => {
      const detalhe = String(formData.get(`detalhe_${servico.id}`) ?? "").trim();
      return detalhe ? { servico: servico.id, detalhe } : { servico: servico.id };
    });

  const adicionaisMarcados = new Set(formData.getAll("adicional").map(String));
  const adicionais = [];
  for (const adicional of catalogo.adicionais) {
    if (!adicionaisMarcados.has(adicional.id)) continue;
    const preco = parseReais(String(formData.get(`preco_${adicional.id}`) ?? ""));
    if (preco == null) {
      voltar(
        `/configuracao/planos/${id}?regional=${regionalAtiva}`,
        "erro",
        `Preço inválido em ${adicional.nome}.`,
      );
    }
    adicionais.push({ adicional: adicional.id, preco_centavos: preco });
  }

  const composicao: Record<string, ComposicaoRegional> = { ...plano.composicao };
  composicao[regionalAtiva] = { servicos, adicionais };

  getDb()
    .prepare(
      "UPDATE planos SET nome = ?, descricao = ?, tipo_veiculo = ?, ordem = ?, regionais = ?, composicao = ? WHERE id = ?",
    )
    .run(nome, descricao, tipo, ordem, JSON.stringify(regionais), JSON.stringify(composicao), id);
  invalidarCatalogo();
  voltar(`/configuracao/planos/${id}?regional=${regionalAtiva}`, "ok", "Plano salvo. Cotações já geradas não mudam.");
}

// Cabeçalho da tabela de preço: nome, vigência e adesão padrão.
export async function salvarTabela(formData: FormData) {
  await exigirAdmin();
  const id = String(formData.get("id") ?? "");
  const nome = String(formData.get("nome") ?? "").trim();
  const vigenteDe = String(formData.get("vigente_de") ?? "");
  const vigenteAteBruto = String(formData.get("vigente_ate") ?? "").trim();
  const adesao = parseReais(String(formData.get("adesao") ?? ""));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(vigenteDe)) voltar(`/configuracao/tabelas/${id}`, "erro", "Início da vigência inválido.");
  if (vigenteAteBruto && !/^\d{4}-\d{2}-\d{2}$/.test(vigenteAteBruto)) {
    voltar(`/configuracao/tabelas/${id}`, "erro", "Fim da vigência inválido.");
  }
  if (vigenteAteBruto && vigenteAteBruto < vigenteDe) {
    voltar(`/configuracao/tabelas/${id}`, "erro", "A vigência termina antes de começar.");
  }
  if (adesao == null) voltar(`/configuracao/tabelas/${id}`, "erro", "Adesão padrão inválida.");
  if (!nome) voltar(`/configuracao/tabelas/${id}`, "erro", "Dê um nome para a tabela.");

  const catalogo = obterCatalogo();
  const tabela = catalogo.tabelas.find((item) => item.id === id);
  if (!tabela) voltar("/configuracao/tabelas", "erro", "Tabela não encontrada.");

  const teto: Record<string, number> = {};
  for (const categoria of catalogo.categorias) {
    const texto = String(formData.get(`teto_${categoria.id}`) ?? "").trim();
    if (!texto) continue;
    const valor = parseReais(texto);
    if (valor == null) voltar(`/configuracao/tabelas/${id}`, "erro", `Teto inválido em ${categoria.nome}.`);
    teto[categoria.id] = valor;
  }

  getDb()
    .prepare(
      `UPDATE tabelas SET nome = ?, vigente_de = ?, vigente_ate = ?, adesao_padrao_centavos = ?, teto_centavos = ? WHERE id = ?`,
    )
    .run(nome, vigenteDe, vigenteAteBruto || null, adesao, JSON.stringify(teto), id);
  invalidarCatalogo();
  voltar(`/configuracao/tabelas/${id}`, "ok", "Vigência e tetos salvos.");
}

// Faixas de FIPE com a mensalidade de cada plano, participação e se cobra rastreador.
export async function salvarFaixas(formData: FormData) {
  await exigirAdmin();
  const id = String(formData.get("tabela_id") ?? "");
  const categoria = String(formData.get("categoria") ?? "");
  const comando = String(formData.get("comando") ?? "salvar");
  const quantidade = Number(String(formData.get("quantidade") ?? "0"));
  const caminho = `/configuracao/tabelas/${id}/faixas?categoria=${categoria}`;
  const catalogo = obterCatalogo();
  const tabela = catalogo.tabelas.find((item) => item.id === id);
  if (!tabela) voltar("/configuracao/tabelas", "erro", "Tabela não encontrada.");
  if (!catalogo.categorias.some((item) => item.id === categoria)) voltar(caminho, "erro", "Categoria inválida.");

  const planos = catalogo.planos.map((plano) => plano.id);
  const editadas: Faixa[] = [];
  let remover = -1;
  if (comando.startsWith("remover:")) remover = Number(comando.slice("remover:".length));

  for (let i = 0; i < quantidade; i++) {
    if (i === remover) continue;
    const de = parseReais(String(formData.get(`de_${i}`) ?? ""));
    const ate = parseReais(String(formData.get(`ate_${i}`) ?? ""));
    if (de == null || ate == null) voltar(caminho, "erro", `Faixa ${i + 1}: informe o valor FIPE inicial e final.`);
    if (de > ate) voltar(caminho, "erro", `Faixa ${i + 1}: o início não pode passar do fim.`);
    const adesaoTexto = String(formData.get(`adesao_${i}`) ?? "").trim();
    let adesao: number | null = null;
    if (adesaoTexto) {
      adesao = parseReais(adesaoTexto);
      if (adesao == null) voltar(caminho, "erro", `Faixa ${i + 1}: adesão inválida.`);
    }
    const tipoPart = String(formData.get(`part_${i}`) ?? "");
    if (tipoPart !== "fixa" && tipoPart !== "percentual") voltar(caminho, "erro", `Faixa ${i + 1}: participação inválida.`);
    const participacao =
      tipoPart === "fixa"
        ? { tipo: "fixa" as const, centavos: parseReais(String(formData.get(`part_valor_${i}`) ?? "")) ?? -1 }
        : { tipo: "percentual" as const, bps: parsePercentualBps(String(formData.get(`part_valor_${i}`) ?? "")) ?? -1 };
    if (tipoPart === "fixa" && participacao.tipo === "fixa" && participacao.centavos < 0) {
      voltar(caminho, "erro", `Faixa ${i + 1}: valor da participação inválido.`);
    }
    if (tipoPart === "percentual" && participacao.tipo === "percentual" && participacao.bps < 0) {
      voltar(caminho, "erro", `Faixa ${i + 1}: percentual inválido.`);
    }
    const mensalidades: Record<string, number> = {};
    for (const plano of planos) {
      const texto = String(formData.get(`mens_${plano}_${i}`) ?? "").trim();
      if (!texto) continue;
      const valor = parseReais(texto);
      if (valor == null) voltar(caminho, "erro", `Faixa ${i + 1}: mensalidade inválida.`);
      mensalidades[plano] = valor;
    }
    editadas.push({
      categoria,
      fipe_de_centavos: de,
      fipe_ate_centavos: ate,
      adesao_centavos: adesao,
      participacao,
      cobra_rastreador: formData.get(`rastreador_${i}`) === "1",
      mensalidades,
    });
  }

  if (comando === "adicionar") {
    const ultimo = editadas[editadas.length - 1];
    editadas.push({
      categoria,
      fipe_de_centavos: ultimo ? ultimo.fipe_ate_centavos + 1 : 0,
      fipe_ate_centavos: ultimo ? ultimo.fipe_ate_centavos + 1 : 0,
      adesao_centavos: null,
      participacao: { tipo: "fixa", centavos: 0 },
      cobra_rastreador: false,
      mensalidades: {},
    });
  }

  const restantes = tabela.faixas.filter((faixa) => faixa.categoria !== categoria);
  const faixas = [...restantes, ...editadas];
  getDb().prepare("UPDATE tabelas SET faixas = ? WHERE id = ?").run(JSON.stringify(faixas), id);
  invalidarCatalogo();
  const mensagem =
    comando === "adicionar" ? "Faixa adicionada. Preencha os valores e salve." : comando.startsWith("remover:") ? "Faixa removida." : "Faixas salvas.";
  voltar(caminho, "ok", mensagem);
}

// Tabela nova começa sem faixa. A faixa é cadastrada na tela seguinte.
export async function criarTabela(formData: FormData) {
  await exigirAdmin();
  const id = slug(String(formData.get("id") ?? ""));
  const nome = String(formData.get("nome") ?? "").trim();
  const regional = String(formData.get("regional") ?? "");
  const origemId = String(formData.get("origem") ?? "");
  const vigenteDe = String(formData.get("vigente_de") ?? "");
  if (!/^[a-z0-9_-]+$/.test(id)) voltar("/configuracao/tabelas", "erro", "Código da tabela inválido.");
  if (!nome) voltar("/configuracao/tabelas", "erro", "Dê um nome para a nova tabela.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(vigenteDe)) voltar("/configuracao/tabelas", "erro", "Informe o início da vigência.");
  const catalogo = obterCatalogo();
  if (!catalogo.regionais.some((item) => item.id === regional)) voltar("/configuracao/tabelas", "erro", "Regional inválida.");
  const origem = catalogo.tabelas.find((item) => item.id === origemId);
  if (!origem) voltar("/configuracao/tabelas", "erro", "Escolha a tabela de origem para copiar faixas e lista.");
  if (catalogo.tabelas.some((item) => item.id === id)) voltar("/configuracao/tabelas", "erro", "Já existe uma tabela com esse código.");
  const db = getDb();
  const pos = (db.prepare("SELECT COALESCE(MAX(pos), -1) + 1 AS pos FROM tabelas").get() as { pos: number }).pos;
  db.prepare(
    `INSERT INTO tabelas (
      pos, id, regional, nome, vigente_de, vigente_ate, adesao_padrao_centavos, lista_de_veiculos, teto_centavos, faixas
    ) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, ?)`,
  ).run(
    pos,
    id,
    regional,
    nome,
    vigenteDe,
    origem.adesao_padrao_centavos,
    origem.lista_de_veiculos,
    JSON.stringify(origem.teto_centavos),
    JSON.stringify(origem.faixas),
  );
  invalidarCatalogo();
  voltar(`/configuracao/tabelas/${id}`, "ok", "Tabela criada a partir da origem. Ajuste a vigência para ela não disputar com a atual.");
}

// Apaga a tabela. Cotações já geradas não mudam, porque o preço ficou no snapshot.
export async function excluirTabela(formData: FormData) {
  await exigirAdmin();
  const id = String(formData.get("id") ?? "");
  if (formData.get("confirmo") !== "1") {
    voltar(`/configuracao/tabelas/${id}`, "erro", "Marque a confirmação para excluir a tabela.");
  }
  getDb().prepare("DELETE FROM tabelas WHERE id = ?").run(id);
  invalidarCatalogo();
  voltar("/configuracao/tabelas", "ok", "Tabela excluída. Cotações já geradas continuam iguais.");
}

// Volta o catálogo inteiro pro dados.json. Útil se alguém editou e quebrou a conferência.
export async function restaurarTabelas() {
  await exigirAdmin();
  restaurarPacoteOriginal();
  voltar("/conferencia", "ok", "Tabelas originais restauradas. As negociações foram mantidas.");
}

// Cria ou edita usuário. Senha curta é recusada antes de gravar o nome.
// Senha em branco na edição deixa a senha antiga.
export async function salvarUsuario(formData: FormData) {
  await exigirAdmin();
  const id = String(formData.get("id") ?? "");
  const novo = formData.get("novo") === "1";
  const nome = String(formData.get("nome") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const papel = String(formData.get("papel") ?? "");
  const whatsapp = String(formData.get("whatsapp") ?? "").replace(/\D/g, "");
  const baseId = String(formData.get("base_id") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");
  if (nome.length < 3) voltar("/configuracao/usuarios", "erro", "Informe o nome.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) voltar("/configuracao/usuarios", "erro", "E-mail inválido.");
  if (papel !== "admin" && papel !== "vendedor") voltar("/configuracao/usuarios", "erro", "Papel inválido.");
  const bases = obterCatalogo().bases.map((base) => base.id);
  if (baseId && !bases.includes(baseId)) voltar("/configuracao/usuarios", "erro", "Base inválida.");
  const db = getDb();
  if (novo) {
    if (senha.length < 6) voltar("/configuracao/usuarios", "erro", "A senha inicial precisa ter ao menos 6 caracteres.");
    try {
      db.prepare(
        `INSERT INTO usuarios (id, nome, email, senha_hash, papel, whatsapp, base_id, ativo)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      ).run(randomUUID(), nome, email, hashSenha(senha), papel, whatsapp, baseId || null);
    } catch {
      voltar("/configuracao/usuarios", "erro", "Já existe um usuário com esse e-mail.");
    }
  } else {
    const atual = db.prepare("SELECT papel FROM usuarios WHERE id = ?").get(id) as { papel: string } | undefined;
    if (!atual) voltar("/configuracao/usuarios", "erro", "Usuário não encontrado.");
    if (senha && senha.length < 6) voltar(`/configuracao/usuarios/${id}`, "erro", "A nova senha precisa ter ao menos 6 caracteres.");
    if (atual.papel === "admin" && papel !== "admin") {
      const admins = db.prepare("SELECT COUNT(*) AS n FROM usuarios WHERE papel = 'admin' AND ativo = 1").get() as { n: number };
      if (admins.n <= 1) voltar("/configuracao/usuarios", "erro", "Precisa restar ao menos um administrador ativo.");
    }
    try {
      db.prepare("UPDATE usuarios SET nome = ?, email = ?, papel = ?, whatsapp = ?, base_id = ? WHERE id = ?").run(
        nome,
        email,
        papel,
        whatsapp,
        baseId || null,
        id,
      );
    } catch {
      voltar("/configuracao/usuarios", "erro", "Já existe um usuário com esse e-mail.");
    }
    if (senha) {
      db.prepare("UPDATE usuarios SET senha_hash = ? WHERE id = ?").run(hashSenha(senha), id);
    }
  }
  voltar("/configuracao/usuarios", "ok", novo ? "Usuário criado." : "Usuário atualizado.");
}

// Liga ou desliga o usuário. Desligado não consegue entrar.
export async function alternarUsuario(formData: FormData) {
  const admin = await exigirAdmin();
  const id = String(formData.get("id") ?? "");
  if (id === admin.id) voltar("/configuracao/usuarios", "erro", "Você não desativa o próprio acesso por aqui.");
  const db = getDb();
  const row = db.prepare("SELECT papel, ativo FROM usuarios WHERE id = ?").get(id) as { papel: string; ativo: number } | undefined;
  if (!row) voltar("/configuracao/usuarios", "erro", "Usuário não encontrado.");
  if (row.papel === "admin" && row.ativo === 1) {
    const admins = db.prepare("SELECT COUNT(*) AS n FROM usuarios WHERE papel = 'admin' AND ativo = 1").get() as { n: number };
    if (admins.n <= 1) voltar("/configuracao/usuarios", "erro", "Precisa restar ao menos um administrador ativo.");
  }
  db.prepare("UPDATE usuarios SET ativo = ? WHERE id = ?").run(row.ativo === 1 ? 0 : 1, id);
  if (row.ativo === 1) db.prepare("DELETE FROM sessoes WHERE usuario_id = ?").run(id);
  voltar("/configuracao/usuarios", "ok", row.ativo === 1 ? "Acesso desativado." : "Acesso reativado.");
}

// A pessoa logada atualiza nome e WhatsApp. E-mail e papel não mudam aqui.
export async function salvarConta(formData: FormData) {
  const usuario = await exigirUsuario();
  const nome = String(formData.get("nome") ?? "").trim();
  const whatsapp = String(formData.get("whatsapp") ?? "").replace(/\D/g, "");
  if (nome.length < 3) voltar("/conta", "erro", "Informe seu nome.");
  if (whatsapp.length < 10) voltar("/conta", "erro", "Informe o WhatsApp com DDD. Ele aparece na proposta.");
  getDb().prepare("UPDATE usuarios SET nome = ?, whatsapp = ? WHERE id = ?").run(nome, whatsapp, usuario.id);
  voltar("/conta", "ok", "Seus dados da proposta foram atualizados.");
}

// Troca a senha de quem está logado. Pede a senha atual antes.
export async function trocarSenha(formData: FormData) {
  const usuario = await exigirUsuario();
  const atual = String(formData.get("atual") ?? "");
  const nova = String(formData.get("nova") ?? "");
  const confirmacao = String(formData.get("confirmacao") ?? "");
  if (nova.length < 6) voltar("/conta/senha", "erro", "A nova senha precisa ter ao menos 6 caracteres.");
  if (nova !== confirmacao) voltar("/conta/senha", "erro", "A confirmação não é igual à nova senha.");
  const row = getDb().prepare("SELECT senha_hash FROM usuarios WHERE id = ?").get(usuario.id) as { senha_hash: string };
  if (!verificarSenha(atual, row.senha_hash)) voltar("/conta/senha", "erro", "A senha atual não confere.");
  getDb().prepare("UPDATE usuarios SET senha_hash = ? WHERE id = ?").run(hashSenha(nova), usuario.id);
  voltar("/conta/senha", "ok", "Senha alterada.");
}
