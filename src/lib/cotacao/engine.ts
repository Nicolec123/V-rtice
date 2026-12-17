import { dividirMeioCentavoPraCima, formatarReais } from "@/lib/dinheiro";
import type {
  Catalogo,
  Conferencia,
  EntradaCotacao,
  Plano,
  PlanoCalculado,
  Regional,
  Resultado,
  ResultadoErro,
  Tabela,
} from "@/lib/cotacao/tipos";

// Motor da cotação. A tela só mostra o que essa função devolver. Não muda preço na mão.
const TIPOS = new Set(["carro", "moto", "caminhao"]);
const CUPONS = new Set([5, 10, 15]);

// Tira acento, espaço e pontuação pra comparar "HYUNDAI" com "Hyundai".
export function normalizarNome(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

// Soma dias numa data "2026-12-14" sem depender do fuso. A proposta vale +7 dias.
export function somarDias(iso: string, dias: number): string {
  const [ano, mes, dia] = iso.split("-").map(Number);
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  data.setUTCDate(data.getUTCDate() + dias);
  return data.toISOString().slice(0, 10);
}

// Recusa 2026-02-31. O Date do JS aceitaria e empurraria pro mês seguinte.
function dataValida(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [ano, mes, dia] = iso.split("-").map(Number);
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  return data.getUTCFullYear() === ano && data.getUTCMonth() === mes - 1 && data.getUTCDate() === dia;
}

function erro(codigo: string, mensagem: string): ResultadoErro {
  return { status: "erro", codigo, mensagem };
}

function nomeCategoria(catalogo: Catalogo, id: string | null): string | null {
  if (!id) return null;
  return catalogo.categorias.find((c) => c.id === id)?.nome ?? id;
}

type Classe = {
  categoriaId: string;
  desempate: number;
  tipo: "versao" | "familia";
  comprimento: number;
  anoMinimo: number | null;
};

// Descobre a categoria (carro, importado, moto...). Caminhão é direto.
// Nos outros, primeiro procura a versão exata. Se não achar, a família mais longa.
// Se empatar, ganha quem tem o desempate menor.
function classificarVeiculo(
  catalogo: Catalogo,
  tabela: Tabela,
  tipo: string,
  marca: string,
  modelo: string,
): { classe: Classe | null; direto: boolean } {
  if (tipo === "caminhao") {
    const categoria = catalogo.categorias.find((c) => c.id === "caminhao");
    if (!categoria) return { classe: null, direto: true };
    return {
      direto: true,
      classe: {
        categoriaId: categoria.id,
        desempate: categoria.desempate,
        tipo: "versao",
        comprimento: 0,
        anoMinimo: null,
      },
    };
  }

  const lista = catalogo.listas_de_veiculos[tabela.lista_de_veiculos] ?? {};
  const categorias = catalogo.categorias.filter((c) => c.tipo_veiculo === tipo);
  const marcaN = normalizarNome(marca);
  const modeloN = normalizarNome(modelo);
  const achados: Classe[] = [];

  for (const categoria of categorias) {
    const marcas = lista[categoria.id] ?? [];
    const entrada = marcas.find((item) => normalizarNome(item.marca) === marcaN);
    if (!entrada) continue;

    const versao = (entrada.versoes ?? []).some((item) => normalizarNome(item) === modeloN);
    if (versao) {
      achados.push({
        categoriaId: categoria.id,
        desempate: categoria.desempate,
        tipo: "versao",
        comprimento: modeloN.length,
        anoMinimo: entrada.ano_minimo,
      });
      continue;
    }

    let familia = "";
    for (const item of entrada.familias ?? []) {
      const normal = normalizarNome(item);
      if (normal && modeloN.startsWith(normal) && normal.length > familia.length) {
        familia = normal;
      }
    }
    if (familia) {
      achados.push({
        categoriaId: categoria.id,
        desempate: categoria.desempate,
        tipo: "familia",
        comprimento: familia.length,
        anoMinimo: entrada.ano_minimo,
      });
    }
  }

  // Versão exata ganha de família. "Corolla Cross" não pode cair na família "Corolla".
  const versoes = achados.filter((item) => item.tipo === "versao");
  const pool = versoes.length > 0 ? versoes : achados;
  pool.sort((a, b) => b.comprimento - a.comprimento || a.desempate - b.desempate);
  return { classe: pool[0] ?? null, direto: false };
}

// Confere o que chegou antes de procurar tabela. Cupom só pode ser 5, 10 ou 15.
function validarEntrada(entrada: EntradaCotacao): ResultadoErro | null {
  if (!dataValida(entrada.data)) {
    return erro("entrada_invalida", "Data da cotação inválida.");
  }
  if (!TIPOS.has(entrada.tipo)) {
    return erro("entrada_invalida", "Tipo de veículo inválido. Use carro, moto ou caminhão.");
  }
  if (!entrada.marca?.trim() || !entrada.modelo?.trim()) {
    return erro("entrada_invalida", "Informe a marca e o modelo do veículo.");
  }
  if (!Number.isInteger(entrada.valor_fipe_centavos) || entrada.valor_fipe_centavos < 0) {
    return erro("entrada_invalida", "Valor FIPE inválido.");
  }
  if (entrada.ano_modelo !== undefined && entrada.ano_modelo !== null) {
    if (!Number.isInteger(entrada.ano_modelo) || entrada.ano_modelo < 1900 || entrada.ano_modelo > 2100) {
      return erro("entrada_invalida", "Ano do modelo inválido.");
    }
  }
  if (entrada.cupom_pct !== undefined && entrada.cupom_pct !== null && !CUPONS.has(entrada.cupom_pct)) {
    return erro("entrada_invalida", "Cupom inválido. Use 5, 10 ou 15%.");
  }
  if (entrada.adesoes != null) {
    if (typeof entrada.adesoes !== "object" || Array.isArray(entrada.adesoes)) {
      return erro("entrada_invalida", "Adesão combinada inválida.");
    }
    for (const valor of Object.values(entrada.adesoes)) {
      if (!Number.isInteger(valor) || valor < 0) {
        return erro("entrada_invalida", "A adesão combinada precisa ser zero ou um valor positivo, em centavos.");
      }
    }
  }
  if (entrada.adicionais != null) {
    if (typeof entrada.adicionais !== "object" || Array.isArray(entrada.adicionais)) {
      return erro("entrada_invalida", "Adicionais inválidos.");
    }
    for (const lista of Object.values(entrada.adicionais)) {
      if (!Array.isArray(lista) || lista.some((item) => typeof item !== "string")) {
        return erro("entrada_invalida", "Adicionais inválidos.");
      }
    }
  }
  return null;
}

// Pega a tabela da regional que vale na data. Se tiver mais de uma, fica a que começou por último.
function escolherTabela(catalogo: Catalogo, regional: Regional, data: string): Tabela | null {
  const candidatas = catalogo.tabelas.filter((tabela) => {
    if (tabela.regional !== regional.id) return false;
    if (tabela.vigente_de > data) return false;
    if (tabela.vigente_ate && tabela.vigente_ate < data) return false;
    return true;
  });
  candidatas.sort((a, b) => b.vigente_de.localeCompare(a.vigente_de));
  return candidatas[0] ?? null;
}

// Monta um plano: serviços da regional, adicionais marcados, cupom e adesão combinada.
// Adicional que não está na composição é ignorado. Dois que se excluem geram erro.
function montarPlano(
  catalogo: Catalogo,
  plano: Plano,
  regionalId: string,
  mensalidadeTabela: number,
  adesaoTabela: number,
  entrada: EntradaCotacao,
): PlanoCalculado | ResultadoErro {
  const composicao = plano.composicao[regionalId] ?? { servicos: [], adicionais: [] };
  const oferecidos = new Map(composicao.adicionais.map((item) => [item.adicional, item.preco_centavos]));
  const pedidos = entrada.adicionais?.[plano.id] ?? [];
  const marcados = new Set(pedidos.filter((id) => oferecidos.has(id)));

  for (const id of marcados) {
    const definicao = catalogo.adicionais.find((item) => item.id === id);
    if (!definicao) continue;
    for (const outro of definicao.conflita_com ?? []) {
      if (marcados.has(outro)) {
        const nomeOutro = catalogo.adicionais.find((item) => item.id === outro)?.nome ?? outro;
        return erro(
          "adicionais_conflitantes",
          `${definicao.nome} e ${nomeOutro} não podem ir juntos no mesmo plano.`,
        );
      }
    }
  }

  let adicionaisCentavos = 0;
  const adicionais = composicao.adicionais.map((item) => {
    const definicao = catalogo.adicionais.find((extra) => extra.id === item.adicional);
    const marcado = marcados.has(item.adicional);
    if (marcado) adicionaisCentavos += item.preco_centavos;
    return {
      id: item.adicional,
      nome: definicao?.nome ?? item.adicional,
      preco_centavos: item.preco_centavos,
      marcado,
    };
  });

  // Cupom só na mensalidade final. Adesão e participação não mudam.
  const base = mensalidadeTabela + adicionaisCentavos;
  const cupom = entrada.cupom_pct ?? null;
  const mensalidadeFinal =
    cupom == null ? base : dividirMeioCentavoPraCima(base * (100 - cupom), 100);

  let adesaoFinal = adesaoTabela;
  if (entrada.adesoes && Object.prototype.hasOwnProperty.call(entrada.adesoes, plano.id)) {
    adesaoFinal = entrada.adesoes[plano.id];
  }

  const servicos = composicao.servicos.map((item) => {
    const definicao = catalogo.servicos.find((servico) => servico.id === item.servico);
    const nome = definicao?.nome ?? item.servico;
    const detalhe = item.detalhe?.trim() ? item.detalhe.trim() : null;
    return {
      id: item.servico,
      nome,
      detalhe,
      texto: detalhe ? `${nome} — ${detalhe}` : nome,
    };
  });

  return {
    id: plano.id,
    nome: plano.nome,
    descricao: plano.descricao,
    selecionado: entrada.plano === plano.id,
    servicos,
    adicionais,
    mensalidade_original_centavos: mensalidadeTabela,
    adicionais_centavos: adicionaisCentavos,
    mensalidade_final_centavos: mensalidadeFinal,
    adesao_original_centavos: adesaoTabela,
    adesao_final_centavos: adesaoFinal,
  };
}

// Função principal. Devolve ok, erro ou fora da tabela. A proposta usa esse objeto inteiro.
export function cotar(catalogo: Catalogo, entrada: EntradaCotacao): Resultado {
  const invalida = validarEntrada(entrada);
  if (invalida) return invalida;

  const base = catalogo.bases.find((item) => item.id === entrada.base);
  if (!base) return erro("base_inexistente", "Base não encontrada.");

  const uf = (entrada.uf ?? "").trim().toUpperCase();
  let regional: Regional | undefined;
  // Sem UF, só aceito se a base tiver uma regional só. Com UF, a regional é a do estado.
  if (!uf) {
    if (base.regionais.length !== 1) {
      return erro("uf_obrigatoria", "Escolha o estado de circulação.");
    }
    regional = catalogo.regionais.find((item) => item.id === base.regionais[0]);
    if (!regional) return erro("uf_sem_regional", "A base não tem uma regional válida.");
  } else {
    regional = catalogo.regionais.find((item) => item.ufs.some((sigla) => sigla.toUpperCase() === uf));
    if (!regional) return erro("uf_sem_regional", "Esse estado não faz parte de nenhuma regional.");
  }

  if (!base.regionais.includes(regional.id)) {
    return erro("regional_fora_da_base", "A base não atende a regional deste estado.");
  }

  const tabela = escolherTabela(catalogo, regional, entrada.data);
  if (!tabela) return erro("sem_tabela_vigente", "Não há tabela vigente nesta data para a regional.");

  const validaAte = somarDias(entrada.data, 7);
  const { classe } = classificarVeiculo(catalogo, tabela, entrada.tipo, entrada.marca, entrada.modelo);

  if (!classe) {
    return {
      status: "fora_da_tabela",
      regional: regional.id,
      regional_nome: regional.nome,
      tabela: tabela.id,
      tabela_nome: tabela.nome,
      categoria: null,
      categoria_nome: null,
      motivo: "nao_coberto",
      mensagem: "Sem plano disponível para esse veículo.",
      teto_centavos: null,
      cobre_desde: null,
      valida_ate: validaAte,
    };
  }

  const foraBase = {
    status: "fora_da_tabela" as const,
    regional: regional.id,
    regional_nome: regional.nome,
    tabela: tabela.id,
    tabela_nome: tabela.nome,
    categoria: classe.categoriaId,
    categoria_nome: nomeCategoria(catalogo, classe.categoriaId),
    valida_ate: validaAte,
  };

  if (entrada.ano_modelo != null && classe.anoMinimo != null && entrada.ano_modelo < classe.anoMinimo) {
    return {
      ...foraBase,
      motivo: "ano_nao_coberto",
      mensagem: `Este veículo só tem cobertura a partir de ${classe.anoMinimo}.`,
      teto_centavos: null,
      cobre_desde: classe.anoMinimo,
    };
  }

  // Acima do teto a gente não cota. Não existe "usar o teto no lugar do valor".
  const teto = tabela.teto_centavos?.[classe.categoriaId];
  if (typeof teto === "number" && entrada.valor_fipe_centavos > teto) {
    return {
      ...foraBase,
      motivo: "acima_do_teto",
      mensagem: `Valor FIPE acima do teto de ${formatarReais(teto)}. Não cotamos pelo teto.`,
      teto_centavos: teto,
      cobre_desde: null,
    };
  }

  const faixa = tabela.faixas.find(
    (item) =>
      item.categoria === classe.categoriaId &&
      item.fipe_de_centavos <= entrada.valor_fipe_centavos &&
      entrada.valor_fipe_centavos <= item.fipe_ate_centavos,
  );
  if (!faixa) {
    return {
      ...foraBase,
      motivo: "sem_faixa",
      mensagem: "Não há faixa de preço para esta categoria.",
      teto_centavos: null,
      cobre_desde: null,
    };
  }

  const planosOrdenados = [...catalogo.planos].sort((a, b) => a.ordem - b.ordem);
  // Carro nacional: Essencial e Principal. Importado e caminhonete: só Principal. Moto: só Motocicleta.
  const disponiveis = planosOrdenados.filter((plano) => {
    if (!plano.regionais.includes(regional.id)) return false;
    const preco = faixa.mensalidades?.[plano.id];
    return typeof preco === "number";
  });

  if (disponiveis.length === 0) {
    return erro("sem_plano_na_faixa", "A faixa de preço não tem plano disponível.");
  }

  const planoPedido = entrada.plano?.trim() || "";
  if (planoPedido && !disponiveis.some((plano) => plano.id === planoPedido)) {
    return erro("plano_indisponivel", "O plano escolhido não está disponível para este veículo.");
  }

  const adesaoTabela = faixa.adesao_centavos ?? tabela.adesao_padrao_centavos;
  const planos: PlanoCalculado[] = [];
  for (const plano of disponiveis) {
    const mensalidade = faixa.mensalidades[plano.id];
    if (typeof mensalidade !== "number") continue;
    const montado = montarPlano(catalogo, plano, regional.id, mensalidade, adesaoTabela, {
      ...entrada,
      plano: planoPedido || null,
    });
    if ("status" in montado && montado.status === "erro") return montado;
    planos.push(montado as PlanoCalculado);
  }

  let participacaoValor = 0;
  let bps: number | null = null;
  if (faixa.participacao.tipo === "percentual") {
    bps = faixa.participacao.bps ?? 0;
    participacaoValor = dividirMeioCentavoPraCima(entrada.valor_fipe_centavos * bps, 10_000);
  } else {
    participacaoValor = faixa.participacao.centavos ?? 0;
  }

  const escolhido = planos.find((plano) => plano.selecionado);
  const categoria = catalogo.categorias.find((item) => item.id === classe.categoriaId);

  return {
    status: "ok",
    regional: regional.id,
    regional_nome: regional.nome,
    tabela: tabela.id,
    tabela_nome: tabela.nome,
    categoria: classe.categoriaId,
    categoria_nome: categoria?.nome ?? classe.categoriaId,
    faixa: [faixa.fipe_de_centavos, faixa.fipe_ate_centavos],
    participacao: {
      tipo: faixa.participacao.tipo,
      bps,
      valor_centavos: participacaoValor,
    },
    cobra_rastreador: Boolean(faixa.cobra_rastreador),
    adesao_tabela_centavos: adesaoTabela,
    // A adesão da cotação é a do plano escolhido. Sem escolha, fica a da tabela.
    adesao_final_centavos: escolhido ? escolhido.adesao_final_centavos : adesaoTabela,
    cupom_pct: entrada.cupom_pct ?? null,
    planos,
    valida_ate: validaAte,
  };
}

// Enxuga o resultado pro teste dos 10 casos. Tira texto de serviço e deixa os números.
export function paraConferencia(resultado: Resultado): Conferencia {
  if (resultado.status === "erro") {
    return { status: "erro", codigo: resultado.codigo, mensagem: resultado.mensagem };
  }
  if (resultado.status === "fora_da_tabela") {
    return {
      status: "fora_da_tabela",
      regional: resultado.regional,
      tabela: resultado.tabela,
      categoria: resultado.categoria,
      motivo: resultado.motivo,
      teto_centavos: resultado.teto_centavos,
      cobre_desde: resultado.cobre_desde,
    };
  }
  return {
    status: "ok",
    regional: resultado.regional,
    tabela: resultado.tabela,
    categoria: resultado.categoria,
    faixa: resultado.faixa,
    participacao: resultado.participacao,
    cobra_rastreador: resultado.cobra_rastreador,
    adesao_final_centavos: resultado.adesao_final_centavos,
    planos: resultado.planos.map((plano) => ({
      plano: plano.id,
      selecionado: plano.selecionado,
      qtd_servicos: plano.servicos.length,
      adicionais_marcados: plano.adicionais.filter((item) => item.marcado).map((item) => item.id),
      mensalidade_original_centavos: plano.mensalidade_original_centavos,
      adicionais_centavos: plano.adicionais_centavos,
      mensalidade_final_centavos: plano.mensalidade_final_centavos,
      adesao_original_centavos: plano.adesao_original_centavos,
      adesao_final_centavos: plano.adesao_final_centavos,
    })),
    valida_ate: resultado.valida_ate,
  };
}
