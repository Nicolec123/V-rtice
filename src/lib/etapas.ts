// Colunas do funil, na ordem em que aparecem no quadro.
export const ETAPAS = [
  { id: "novo_lead", nome: "Novo lead", pista: "Acabou de chegar" },
  { id: "cotacao", nome: "Cotação", pista: "Proposta gerada" },
  { id: "em_negociacao", nome: "Em negociação", pista: "Cliente recebeu" },
  { id: "venda", nome: "Venda", pista: "Fechou" },
  { id: "perdida", nome: "Perdida", pista: "Não fechou" },
] as const;

export type EtapaId = (typeof ETAPAS)[number]["id"];

export function nomeEtapa(id: string): string {
  return ETAPAS.find((e) => e.id === id)?.nome ?? id;
}

// Impede alguém de gravar uma etapa que não existe, tipo "vendido".
export function etapaValida(id: string): id is EtapaId {
  return ETAPAS.some((e) => e.id === id);
}
