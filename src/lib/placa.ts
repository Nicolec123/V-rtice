export function normalizarPlaca(valor: string): string {
  return valor.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function placaValida(valor: string): boolean {
  return /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(normalizarPlaca(valor));
}

export function formatarPlaca(valor: string): string {
  const placa = normalizarPlaca(valor);
  if (placa.length <= 3) return placa;
  return `${placa.slice(0, 3)}-${placa.slice(3)}`;
}
