// Formas dos dados. O motor e a proposta leem esses tipos. Preço sempre em centavos.
export type Regional = {
  id: string;
  nome: string;
  ufs: string[];
};

export type Base = {
  id: string;
  nome: string;
  publico: string;
  regionais: string[];
};

export type Categoria = {
  id: string;
  nome: string;
  tipo_veiculo: string;
  desempate: number;
};

export type Servico = {
  id: string;
  nome: string;
  tipo: string;
};

export type Adicional = {
  id: string;
  nome: string;
  preco_centavos: number;
  conflita_com: string[];
};

export type ItemServico = {
  servico: string;
  detalhe?: string;
};

export type ItemAdicional = {
  adicional: string;
  preco_centavos: number;
};

export type ComposicaoRegional = {
  servicos: ItemServico[];
  adicionais: ItemAdicional[];
};

export type Plano = {
  id: string;
  nome: string;
  descricao: string;
  tipo_veiculo: string;
  ordem: number;
  regionais: string[];
  composicao: Record<string, ComposicaoRegional>;
};

export type ParticipacaoFaixa = {
  tipo: "fixa" | "percentual";
  centavos?: number;
  bps?: number;
};

export type Faixa = {
  categoria: string;
  fipe_de_centavos: number;
  fipe_ate_centavos: number;
  adesao_centavos: number | null;
  participacao: ParticipacaoFaixa;
  cobra_rastreador: boolean;
  mensalidades: Record<string, number | null>;
};

export type Tabela = {
  id: string;
  regional: string;
  nome: string;
  vigente_de: string;
  vigente_ate: string | null;
  adesao_padrao_centavos: number;
  lista_de_veiculos: string;
  teto_centavos: Record<string, number>;
  faixas: Faixa[];
};

export type MarcaLista = {
  marca: string;
  ano_minimo: number | null;
  familias: string[];
  versoes: string[];
};

export type Catalogo = {
  regionais: Regional[];
  bases: Base[];
  categorias: Categoria[];
  servicos: Servico[];
  adicionais: Adicional[];
  planos: Plano[];
  tabelas: Tabela[];
  listas_de_veiculos: Record<string, Record<string, MarcaLista[] | undefined>>;
};

export type EntradaCotacao = {
  data: string;
  base: string;
  uf?: string | null;
  tipo: string;
  marca: string;
  modelo: string;
  ano_modelo?: number | null;
  valor_fipe_centavos: number;
  plano?: string | null;
  adicionais?: Record<string, string[]> | null;
  adesoes?: Record<string, number> | null;
  cupom_pct?: number | null;
};

export type ServicoCalculado = {
  id: string;
  nome: string;
  detalhe: string | null;
  texto: string;
};

export type AdicionalCalculado = {
  id: string;
  nome: string;
  preco_centavos: number;
  marcado: boolean;
};

export type PlanoCalculado = {
  id: string;
  nome: string;
  descricao: string;
  selecionado: boolean;
  servicos: ServicoCalculado[];
  adicionais: AdicionalCalculado[];
  mensalidade_original_centavos: number;
  adicionais_centavos: number;
  mensalidade_final_centavos: number;
  adesao_original_centavos: number;
  adesao_final_centavos: number;
};

export type ParticipacaoCalculada = {
  tipo: "fixa" | "percentual";
  bps: number | null;
  valor_centavos: number;
};

export type ResultadoErro = {
  status: "erro";
  codigo: string;
  mensagem: string;
};

export type ResultadoFora = {
  status: "fora_da_tabela";
  regional: string;
  regional_nome: string;
  tabela: string;
  tabela_nome: string;
  categoria: string | null;
  categoria_nome: string | null;
  motivo: string;
  mensagem: string;
  teto_centavos: number | null;
  cobre_desde: number | null;
  valida_ate: string;
};

export type ResultadoOk = {
  status: "ok";
  regional: string;
  regional_nome: string;
  tabela: string;
  tabela_nome: string;
  categoria: string;
  categoria_nome: string;
  faixa: [number, number];
  participacao: ParticipacaoCalculada;
  cobra_rastreador: boolean;
  adesao_tabela_centavos: number;
  adesao_final_centavos: number;
  cupom_pct: number | null;
  planos: PlanoCalculado[];
  valida_ate: string;
};

export type Resultado = ResultadoErro | ResultadoFora | ResultadoOk;

export type ConferenciaOk = {
  status: "ok";
  regional: string;
  tabela: string;
  categoria: string;
  faixa: [number, number];
  participacao: ParticipacaoCalculada;
  cobra_rastreador: boolean;
  adesao_final_centavos: number;
  planos: {
    plano: string;
    selecionado: boolean;
    qtd_servicos: number;
    adicionais_marcados: string[];
    mensalidade_original_centavos: number;
    adicionais_centavos: number;
    mensalidade_final_centavos: number;
    adesao_original_centavos: number;
    adesao_final_centavos: number;
  }[];
  valida_ate: string;
};

export type ConferenciaFora = {
  status: "fora_da_tabela";
  regional: string;
  tabela: string;
  categoria: string | null;
  motivo: string;
  teto_centavos: number | null;
  cobre_desde: number | null;
};

export type Conferencia = ResultadoErro | ConferenciaFora | ConferenciaOk;
