// Data de hoje em São Paulo, no formato 2026-12-17. Não uso o fuso do servidor.
export function hojeSp(): string {
  return diaSp(new Date());
}

// en-CA devolve ano-mês-dia. O timeZone garante que 21h em SP não vire o dia seguinte.
export function diaSp(valor: Date | string): string {
  const data = typeof valor === "string" ? new Date(valor) : valor;
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(data);
}
