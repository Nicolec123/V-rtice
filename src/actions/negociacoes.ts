"use server";

// Ações da negociação: criar, salvar, prever o preço e congelar a proposta.
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirUsuario } from "@/lib/auth";
import { obterCatalogo } from "@/lib/catalogo";
import { cotar } from "@/lib/cotacao/engine";
import type { Resultado } from "@/lib/cotacao/tipos";
import { agoraIso, getDb, proximoNumero } from "@/lib/db";
import { etapaValida } from "@/lib/etapas";
import { nomeUf } from "@/lib/ufs";
import { limparAjuste, validarCadastro, type Ajuste, type CadastroLimpo, type CadastroNegociacao } from "@/lib/negociacao";
import { tokenSessao } from "@/lib/senha";

function basesValidas(): string[] {
  return obterCatalogo().bases.map((base) => base.id);
}

// Depois de gravar, o Início e o funil precisam ler o banco de novo.
function atualizarTelas(id?: string) {
  revalidatePath("/");
  revalidatePath("/negociacoes");
  revalidatePath("/cotacoes");
  if (id) revalidatePath(`/negociacoes/${id}`);
}

// Atualiza cliente, veículo e o ajuste (plano, cupom, adesão). Não mexe na etapa.
function gravarNegociacao(id: string, dados: CadastroLimpo, ajuste: ReturnType<typeof limparAjuste>) {
  getDb()
    .prepare(
      `UPDATE negociacoes SET
        cliente_nome = ?, cliente_celular = ?, cliente_email = ?, placa = ?, tipo = ?,
        marca = ?, modelo = ?, ano_modelo = ?, valor_fipe_centavos = ?, uf = ?,
        base_id = ?, ajuste_json = ?, data_cotacao = ?, atualizada_em = ?
       WHERE id = ?`,
    )
    .run(
      dados.cliente_nome,
      dados.cliente_celular,
      dados.cliente_email,
      dados.placa,
      dados.tipo,
      dados.marca,
      dados.modelo,
      dados.ano_modelo,
      dados.valor_fipe_centavos,
      dados.uf,
      dados.base_id,
      JSON.stringify(ajuste),
      dados.data,
      agoraIso(),
      id,
    );
}

// Começa no funil como "Novo lead". O número sai do contador (NEG-0001, 0002...).
export async function criarNegociacao(entrada: CadastroNegociacao): Promise<{ erro: string } | void> {
  const usuario = await exigirUsuario();
  const validado = validarCadastro(entrada, usuario, basesValidas());
  if (!("ok" in validado)) return { erro: validado.erro };

  const id = randomUUID();
  const numero = proximoNumero("negociacao");
  const agora = agoraIso();
  const dados = validado.cadastro;
  getDb()
    .prepare(
      `INSERT INTO negociacoes (
        id, numero, etapa, cliente_nome, cliente_celular, cliente_email, placa, tipo, marca, modelo,
        ano_modelo, valor_fipe_centavos, uf, base_id, vendedor_id, motivo_perda, ajuste_json, data_cotacao, criada_em, atualizada_em
      ) VALUES (?, ?, 'novo_lead', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, '{}', ?, ?, ?)`,
    )
    .run(
      id,
      numero,
      dados.cliente_nome,
      dados.cliente_celular,
      dados.cliente_email,
      dados.placa,
      dados.tipo,
      dados.marca,
      dados.modelo,
      dados.ano_modelo,
      dados.valor_fipe_centavos,
      dados.uf,
      dados.base_id,
      usuario.id,
      dados.data,
      agora,
      agora,
    );
  atualizarTelas(id);
  redirect(`/negociacoes/${id}`);
}

// Salva o que foi digitado sem gerar proposta. Dá pra voltar depois e cotar.
export async function salvarCadastro(entrada: {
  id: string;
  cadastro: CadastroNegociacao;
  ajuste: Ajuste;
}): Promise<{ erro: string } | { ok: true }> {
  const usuario = await exigirUsuario();
  const existe = getDb().prepare("SELECT id FROM negociacoes WHERE id = ?").get(entrada.id);
  if (!existe) return { erro: "Negociação não encontrada." };
  const validado = validarCadastro(entrada.cadastro, usuario, basesValidas());
  if (!("ok" in validado)) return { erro: validado.erro };
  gravarNegociacao(entrada.id, validado.cadastro, limparAjuste(entrada.ajuste));
  atualizarTelas(entrada.id);
  return { ok: true };
}

// Só chama o motor. A tela de preview usa isso e não grava nada.
function calcular(dados: CadastroLimpo, ajuste: ReturnType<typeof limparAjuste>) {
  return cotar(obterCatalogo(), {
    data: dados.data,
    base: dados.base_id,
    uf: dados.uf,
    tipo: dados.tipo,
    marca: dados.marca,
    modelo: dados.modelo,
    ano_modelo: dados.ano_modelo,
    valor_fipe_centavos: dados.valor_fipe_centavos,
    plano: ajuste.plano,
    adicionais: ajuste.adicionais,
    adesoes: ajuste.adesoes,
    cupom_pct: ajuste.cupom_pct,
  });
}

// Preço ao vivo, enquanto a pessoa mexe em plano e adicional. Ainda não é a proposta.
export async function preverCotacao(entrada: {
  cadastro: CadastroNegociacao;
  ajuste: Ajuste;
}): Promise<Resultado> {
  const usuario = await exigirUsuario();
  const validado = validarCadastro(entrada.cadastro, usuario, basesValidas());
  if (!("ok" in validado)) {
    return { status: "erro", codigo: "entrada_invalida", mensagem: validado.erro };
  }
  return calcular(validado.cadastro, limparAjuste(entrada.ajuste));
}

// Congela a cotação. O snapshot guarda cliente, veículo e todos os planos.
// Se a tabela mudar depois, a proposta antiga continua igual.
export async function gerarCotacao(entrada: {
  id: string;
  cadastro: CadastroNegociacao;
  ajuste: Ajuste;
}): Promise<{ ok: false; mensagem: string; resultado: Resultado } | { ok: true; token: string; numero: string; resultado: Resultado }> {
  const usuario = await exigirUsuario();
  const row = getDb()
    .prepare("SELECT id, numero, etapa, vendedor_id FROM negociacoes WHERE id = ?")
    .get(entrada.id) as { id: string; numero: number; etapa: string; vendedor_id: string } | undefined;
  if (!row) return { ok: false, mensagem: "Negociação não encontrada.", resultado: { status: "erro", codigo: "entrada_invalida", mensagem: "Negociação não encontrada." } };

  const validado = validarCadastro(entrada.cadastro, usuario, basesValidas());
  if (!("ok" in validado)) {
    const resultado: Resultado = { status: "erro", codigo: "entrada_invalida", mensagem: validado.erro };
    return { ok: false, mensagem: validado.erro, resultado };
  }
  const ajuste = limparAjuste(entrada.ajuste);
  const resultado = calcular(validado.cadastro, ajuste);
  if (resultado.status === "erro") return { ok: false, mensagem: resultado.mensagem, resultado };

  gravarNegociacao(entrada.id, validado.cadastro, ajuste);

  const vendedor = getDb()
    .prepare("SELECT nome, whatsapp FROM usuarios WHERE id = ?")
    .get(row.vendedor_id) as { nome: string; whatsapp: string };
  const base = obterCatalogo().bases.find((item) => item.id === validado.cadastro.base_id);
  const numero = proximoNumero("cotacao");
  const token = tokenSessao();
  const agora = agoraIso();
  const dados = validado.cadastro;
  const snapshot = {
    numero: String(numero).padStart(6, "0"),
    numero_negociacao: String(row.numero).padStart(4, "0"),
    gerada_em: agora,
    vendedor: {
      nome: vendedor?.nome ?? usuario.nome,
      whatsapp: vendedor?.whatsapp ?? usuario.whatsapp,
      base_nome: base?.nome ?? dados.base_id,
    },
    cliente: {
      nome: dados.cliente_nome,
      celular: dados.cliente_celular,
      email: dados.cliente_email,
    },
    veiculo: {
      placa: dados.placa,
      tipo: dados.tipo,
      marca: dados.marca,
      modelo: dados.modelo,
      ano_modelo: dados.ano_modelo,
      valor_fipe_centavos: dados.valor_fipe_centavos,
      uf: dados.uf,
      uf_nome: nomeUf(dados.uf),
    },
    resultado,
  };

  getDb()
    .prepare(
      `INSERT INTO cotacoes (id, numero, token, negociacao_id, vendedor_id, snapshot, criada_em)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(randomUUID(), numero, token, entrada.id, usuario.id, JSON.stringify(snapshot), agora);

  // A primeira proposta tira o card de "Novo lead" e coloca em "Cotação".
  if (row.etapa === "novo_lead") {
    getDb()
      .prepare("UPDATE negociacoes SET etapa = 'cotacao', atualizada_em = ? WHERE id = ?")
      .run(agora, entrada.id);
  }

  atualizarTelas(entrada.id);
  return { ok: true, token, numero: snapshot.numero, resultado };
}

// Arrasta o card no funil. Perdida precisa de um motivo com pelo menos 3 letras.
export async function moverEtapa(formData: FormData) {
  await exigirUsuario();
  const id = String(formData.get("id") ?? "");
  const etapa = String(formData.get("etapa") ?? "");
  const motivo = String(formData.get("motivo") ?? "").trim();
  const volta = String(formData.get("volta") ?? `/negociacoes/${id}`);
  const destino = volta.startsWith("/") ? volta : `/negociacoes/${id}`;

  if (!etapaValida(etapa)) redirect(`${destino}?erro=${encodeURIComponent("Etapa inválida.")}`);
  if (etapa === "perdida" && motivo.length < 3) {
    redirect(`${destino}?erro=${encodeURIComponent("Conte o motivo da perda, em uma frase.")}`);
  }

  const existe = getDb().prepare("SELECT id FROM negociacoes WHERE id = ?").get(id);
  if (!existe) redirect("/negociacoes?erro=Negocia%C3%A7%C3%A3o%20n%C3%A3o%20encontrada.");

  getDb()
    .prepare(
      `UPDATE negociacoes
       SET etapa = ?, motivo_perda = ?, atualizada_em = ?
       WHERE id = ?`,
    )
    .run(etapa, etapa === "perdida" ? motivo : null, agoraIso(), id);

  atualizarTelas(id);
  redirect(`${destino}?ok=${encodeURIComponent("Etapa atualizada.")}`);
}

// Quando o vendedor manda a proposta, o card vai pra "Em negociação".
export async function marcarEnviada(formData: FormData) {
  await exigirUsuario();
  const id = String(formData.get("id") ?? "");
  const row = getDb().prepare("SELECT etapa FROM negociacoes WHERE id = ?").get(id) as { etapa: string } | undefined;
  if (!row) redirect("/negociacoes");
  if (row.etapa === "novo_lead" || row.etapa === "cotacao") {
    getDb()
      .prepare("UPDATE negociacoes SET etapa = 'em_negociacao', atualizada_em = ? WHERE id = ?")
      .run(agoraIso(), id);
  }
  atualizarTelas(id);
  redirect(`/negociacoes/${id}?ok=${encodeURIComponent("Negociação marcada como enviada ao cliente.")}`);
}
