export function hojeSp(): string {
  return diaSp(new Date());
}

export function diaSp(valor: Date | string): string {
  const data = typeof valor === "string" ? new Date(valor) : valor;
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(data);
}
