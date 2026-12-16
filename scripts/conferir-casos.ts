import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { cotar, paraConferencia } from "../src/lib/cotacao/engine";
import type { Catalogo, EntradaCotacao } from "../src/lib/cotacao/tipos";

type Caso = {
  id: string;
  titulo: string;
  entrada: EntradaCotacao;
  esperado: unknown;
};

const bruto = JSON.parse(fs.readFileSync(path.join(process.cwd(), "dados.json"), "utf8")) as Catalogo & {
  casos_de_conferencia: { casos: Caso[] };
};

function diferenca(esperado: unknown, obtido: unknown, caminho = "$"): string[] {
  if (esperado === obtido) return [];
  if (typeof esperado !== typeof obtido || esperado === null || obtido === null || typeof esperado !== "object") {
    return [`${caminho}: esperado ${JSON.stringify(esperado)} · obtido ${JSON.stringify(obtido)}`];
  }
  if (Array.isArray(esperado)) {
    if (!Array.isArray(obtido)) return [`${caminho}: esperado lista · obtido ${JSON.stringify(obtido)}`];
    const msgs: string[] = [];
    if (esperado.length !== obtido.length) {
      msgs.push(`${caminho}: tamanho ${esperado.length} · obtido ${obtido.length}`);
    }
    const limite = Math.max(esperado.length, obtido.length);
    for (let i = 0; i < limite; i++) msgs.push(...diferenca(esperado[i], obtido[i], `${caminho}[${i}]`));
    return msgs;
  }
  const a = esperado as Record<string, unknown>;
  const b = obtido as Record<string, unknown>;
  const msgs: string[] = [];
  for (const chave of Object.keys(a)) msgs.push(...diferenca(a[chave], b[chave], `${caminho}.${chave}`));
  return msgs;
}

let falhas = 0;

for (const caso of bruto.casos_de_conferencia.casos) {
  const obtido = paraConferencia(cotar(bruto, caso.entrada));
  const diffs = diferenca(caso.esperado, obtido);
  if (diffs.length === 0) {
    console.log(`ok  ${caso.id}`);
  } else {
    falhas += 1;
    console.log(`FALHOU ${caso.id} — ${caso.titulo}`);
    for (const linha of diffs) console.log("  " + linha);
  }
}

function extra(nome: string, entrada: EntradaCotacao, assert: (obtido: ReturnType<typeof paraConferencia>) => string | null) {
  const mensagem = assert(paraConferencia(cotar(bruto, entrada)));
  if (mensagem) {
    falhas += 1;
    console.log(`FALHOU extra ${nome}: ${mensagem}`);
  } else {
    console.log(`ok  extra ${nome}`);
  }
}

const baseP01: EntradaCotacao = {
  data: "2026-12-14",
  base: "ligados-internos",
  uf: "SP",
  tipo: "carro",
  marca: "Hyundai",
  modelo: "Creta Attitude 1.6 16V Flex Aut.",
  ano_modelo: 2018,
  valor_fipe_centavos: 7782900,
};

extra("uf minúscula", { ...baseP01, uf: "sp", plano: "principal" }, (r) =>
  r.status === "ok" && r.regional === "sudeste" && r.planos[1].mensalidade_final_centavos === 32905
    ? null
    : JSON.stringify(r),
);

extra("cupom 15 meio centavo", { ...baseP01, cupom_pct: 15 }, (r) => {
  if (r.status !== "ok") return JSON.stringify(r);
  const essencial = r.planos.find((p) => p.plano === "essencial");
  const principal = r.planos.find((p) => p.plano === "principal");
  if (essencial?.mensalidade_final_centavos !== 23379) return `essencial ${essencial?.mensalidade_final_centavos}`;
  if (principal?.mensalidade_final_centavos !== 27969) return `principal ${principal?.mensalidade_final_centavos}`;
  if (essencial.adesao_final_centavos !== 24999) return "adesão mudou com o cupom";
  return null;
});

extra("adesão combinada", { ...baseP01, plano: "principal", adesoes: { principal: 10000 } }, (r) => {
  if (r.status !== "ok") return JSON.stringify(r);
  if (r.adesao_final_centavos !== 10000) return `topo ${r.adesao_final_centavos}`;
  const principal = r.planos.find((p) => p.plano === "principal");
  const essencial = r.planos.find((p) => p.plano === "essencial");
  if (principal?.adesao_final_centavos !== 10000 || principal.adesao_original_centavos !== 24999) return "principal";
  if (essencial?.adesao_final_centavos !== 24999) return "essencial não devia mudar";
  return null;
});

extra("plano indisponível", {
  data: "2026-12-14",
  base: "ligados-041",
  uf: "BA",
  tipo: "carro",
  marca: "Jeep",
  modelo: "COMPASS SPORT T270 1.3 TB 4x2 Flex Aut.",
  ano_modelo: 2022,
  valor_fipe_centavos: 9938800,
  plano: "essencial",
}, (r) => (r.status === "erro" && r.codigo === "plano_indisponivel" ? null : JSON.stringify(r)));

extra("base inexistente", { ...baseP01, base: "nao-existe" }, (r) =>
  r.status === "erro" && r.codigo === "base_inexistente" ? null : JSON.stringify(r),
);

extra("uf desconhecida", { ...baseP01, uf: "XX" }, (r) =>
  r.status === "erro" && r.codigo === "uf_sem_regional" ? null : JSON.stringify(r),
);

extra("uf obrigatória", { ...baseP01, uf: "" }, (r) =>
  r.status === "erro" && r.codigo === "uf_obrigatoria" ? null : JSON.stringify(r),
);

extra("cupom inválido", { ...baseP01, cupom_pct: 7 }, (r) =>
  r.status === "erro" && r.codigo === "entrada_invalida" ? null : JSON.stringify(r),
);

extra("tabela 29/09", {
  ...baseP01,
  data: "2026-09-29",
  marca: "Mercedes-Benz",
  modelo: "CLA-200 Urban 1.6 TB 16V/Flex Aut.",
  ano_modelo: 2014,
  valor_fipe_centavos: 9236100,
}, (r) => (r.status === "ok" && r.tabela === "sudeste-2026-09-18" ? null : JSON.stringify(r)));

extra("tabela 30/09", {
  ...baseP01,
  data: "2026-09-30",
  marca: "Mercedes-Benz",
  modelo: "CLA-200 Urban 1.6 TB 16V/Flex Aut.",
  ano_modelo: 2014,
  valor_fipe_centavos: 9236100,
}, (r) => (r.status === "ok" && r.tabela === "sudeste-2026-09-30" ? null : JSON.stringify(r)));

extra("ano não coberto", {
  ...baseP01,
  marca: "Ford",
  modelo: "Ecosport SE 1.6",
  ano_modelo: 1990,
  valor_fipe_centavos: 2000000,
}, (r) =>
  r.status === "fora_da_tabela" && r.motivo === "ano_nao_coberto" && r.cobre_desde === 1993 && r.categoria === "carro"
    ? null
    : JSON.stringify(r),
);

extra("sem ano não confere mínimo", {
  ...baseP01,
  marca: "Ford",
  modelo: "Ecosport SE 1.6",
  ano_modelo: null,
  valor_fipe_centavos: 2000000,
}, (r) => (r.status === "ok" && r.categoria === "carro" ? null : JSON.stringify(r)));

extra("caminhão sem faixa", {
  ...baseP01,
  tipo: "caminhao",
  marca: "Ford",
  modelo: "Cargo 816",
  valor_fipe_centavos: 15000000,
}, (r) =>
  r.status === "fora_da_tabela" && r.motivo === "sem_faixa" && r.categoria === "caminhao" ? null : JSON.stringify(r),
);

extra("participação meio centavo", { ...baseP01, valor_fipe_centavos: 7782950 }, (r) => {
  if (r.status !== "ok") return JSON.stringify(r);
  return r.participacao.valor_centavos === 544807 ? null : String(r.participacao.valor_centavos);
});

const copia = structuredClone(bruto);
const essencial = copia.planos.find((p) => p.id === "essencial");
if (!essencial) throw new Error("sem essencial");
essencial.composicao.sudeste.adicionais = essencial.composicao.sudeste.adicionais.map((item) =>
  item.adicional === "vidros_75" ? item : item,
);
const vidros = copia.adicionais.find((a) => a.id === "vidros_75");
const reserva = copia.adicionais.find((a) => a.id === "carro_reserva_mais_15_dias");
if (!vidros || !reserva) throw new Error("sem adicional");
vidros.conflita_com = ["carro_reserva_mais_15_dias"];
const conflito = paraConferencia(
  cotar(copia, {
    ...baseP01,
    plano: "essencial",
    adicionais: { essencial: ["vidros_75", "carro_reserva_mais_15_dias"] },
  }),
);
if (conflito.status === "erro" && conflito.codigo === "adicionais_conflitantes") {
  console.log("ok  extra adicionais conflitantes");
} else {
  falhas += 1;
  console.log("FALHOU extra adicionais conflitantes", JSON.stringify(conflito));
}

const ignorado = paraConferencia(
  cotar(bruto, { ...baseP01, adicionais: { essencial: ["nao_existe"] } }),
);
if (ignorado.status === "ok" && ignorado.planos[0].adicionais_marcados.length === 0 && ignorado.planos[0].mensalidade_final_centavos === 27505) {
  console.log("ok  extra adicional ignorado");
} else {
  falhas += 1;
  console.log("FALHOU extra adicional ignorado", JSON.stringify(ignorado));
}

async function conferirBanco() {
  const arquivo = path.join(os.tmpdir(), `vertice-conferencia-${Date.now()}.db`);
  process.env.VERTICE_DB = arquivo;
  const { obterCatalogo, fecharBanco } = await import("../src/lib/catalogo");
  try {
    const catalogo = obterCatalogo();
    for (const caso of bruto.casos_de_conferencia.casos) {
      const obtido = paraConferencia(cotar(catalogo, caso.entrada));
      const diffs = diferenca(caso.esperado, obtido);
      if (diffs.length) {
        falhas += 1;
        console.log(`FALHOU banco ${caso.id}`);
        for (const linha of diffs.slice(0, 8)) console.log("  " + linha);
      }
    }
    console.log(falhas === 0 ? "ok  banco semeado" : "banco conferido com falhas acima");
  } finally {
    fecharBanco();
    fs.rmSync(arquivo, { force: true });
    fs.rmSync(arquivo + "-wal", { force: true });
    fs.rmSync(arquivo + "-shm", { force: true });
  }
}

conferirBanco().then(() => {
  if (falhas > 0) {
    console.log(`\n${falhas} falha(s)`);
    process.exit(1);
  }
  console.log("\nTudo certo.");
});
