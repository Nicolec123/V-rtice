import { placaValida, normalizarPlaca, formatarPlaca } from "@/lib/placa";
import { ufConhecida } from "@/lib/ufs";
import type { Usuario } from "@/lib/auth";

export type CadastroNegociacao = {
  cliente_nome: string;
  cliente_celular: string;
  cliente_email: string;
  placa: string;
  tipo: string;
  marca: string;
  modelo: string;
  ano_modelo: number | null;
  valor_fipe_centavos: number;
  uf: string;
  base_id?: string;
  data?: string;
};

export type Ajuste = {
  plano?: string | null;
  adicionais?: Record<string, string[]>;
  adesoes?: Record<string, number | null>;
  cupom_pct?: number | null;
};

export type CadastroLimpo = {
  cliente_nome: string;
  cliente_celular: string;
  cliente_email: string;
  placa: string;
  tipo: "carro" | "moto" | "caminhao";
  marca: string;
  modelo: string;
  ano_modelo: number;
  valor_fipe_centavos: number;
  uf: string;
  base_id: string;
  data: string;
};

// Confere o formulário antes de gravar. Vendedor não escolhe base: usa a do cadastro dele.
export function validarCadastro(
  dados: CadastroNegociacao,
  usuario: Usuario,
  basesValidas: string[],
): { erro: string } | { ok: true; cadastro: CadastroLimpo } {
  const nome = dados.cliente_nome?.trim() ?? "";
  if (nome.length < 3) return { erro: "Informe o nome do cliente." };

  const celular = (dados.cliente_celular ?? "").replace(/\D/g, "");
  if (celular.length < 10 || celular.length > 13) return { erro: "Informe um celular com DDD." };

  const email = (dados.cliente_email ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erro: "E-mail do cliente inválido." };

  if (!placaValida(dados.placa ?? "")) {
    return { erro: "Placa inválida. Use o padrão antigo (ABC1234) ou Mercosul (ABC1D23)." };
  }

  if (!["carro", "moto", "caminhao"].includes(dados.tipo)) return { erro: "Escolha o tipo do veículo." };

  const marca = dados.marca?.trim() ?? "";
  const modelo = dados.modelo?.trim() ?? "";
  if (marca.length < 2 || modelo.length < 2) return { erro: "Informe marca e modelo como na tabela FIPE." };

  const ano = dados.ano_modelo;
  if (ano == null || !Number.isInteger(ano) || ano < 1900 || ano > 2100) {
    return { erro: "Informe o ano do modelo." };
  }

  if (!Number.isInteger(dados.valor_fipe_centavos) || dados.valor_fipe_centavos <= 0) {
    return { erro: "Informe o valor FIPE." };
  }

  const uf = (dados.uf ?? "").trim().toUpperCase();
  if (!ufConhecida(uf)) return { erro: "Escolha o estado onde o veículo circula." };

  let baseId = usuario.base_id ?? "";
  if (usuario.papel === "admin") {
    baseId = (dados.base_id || usuario.base_id || "").trim();
  }
  if (!baseId || !basesValidas.includes(baseId)) {
    return { erro: "Defina a base de vendas. Quem administra escolhe; o vendedor usa a base do cadastro." };
  }

  const data = (dados.data ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return { erro: "Data da cotação inválida." };

  return {
    ok: true,
    cadastro: {
      cliente_nome: nome,
      cliente_celular: celular,
      cliente_email: email,
      placa: formatarPlaca(normalizarPlaca(dados.placa)),
      tipo: dados.tipo as CadastroLimpo["tipo"],
      marca,
      modelo,
      ano_modelo: ano,
      valor_fipe_centavos: dados.valor_fipe_centavos,
      uf,
      base_id: baseId,
      data,
    },
  };
}

// Tira lixo do ajuste (plano, adicionais, adesão, cupom) antes de mandar pro motor.
export function limparAjuste(ajuste: Ajuste | null | undefined): {
  plano: string | null;
  adicionais: Record<string, string[]>;
  adesoes: Record<string, number>;
  cupom_pct: number | null;
} {
  const plano = ajuste?.plano?.trim() || null;
  const adicionais: Record<string, string[]> = {};
  for (const [planoId, lista] of Object.entries(ajuste?.adicionais ?? {})) {
    adicionais[planoId] = [...new Set(lista.filter((item) => typeof item === "string" && item))];
  }
  const adesoes: Record<string, number> = {};
  for (const [planoId, valor] of Object.entries(ajuste?.adesoes ?? {})) {
    if (typeof valor === "number" && Number.isInteger(valor) && valor >= 0) adesoes[planoId] = valor;
  }
  const cupom = ajuste?.cupom_pct;
  const cupom_pct = cupom === 5 || cupom === 10 || cupom === 15 ? cupom : null;
  return { plano, adicionais, adesoes, cupom_pct };
}
