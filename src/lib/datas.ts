// "2026-12-21" vira "21/12/2026". Não passo pelo Date pra não mudar o dia por causa de fuso.
export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.slice(0, 10).split("-");
  if (!dia) return iso;
  return `${dia}/${mes}/${ano}`;
}

// Data e hora da emissão, sempre no horário de São Paulo.
export function formatarDataHora(iso: string): string {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return formatarData(iso);
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(data);
}
