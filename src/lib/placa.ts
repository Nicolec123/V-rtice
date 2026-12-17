// Tira hífen e deixa maiúsculo. "abc-1d23" vira "ABC1D23".
export function normalizarPlaca(valor: string): string {
  return valor.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

// Aceita placa antiga (ABC1234) e Mercosul (ABC1D23).
export function placaValida(valor: string): boolean {
  return /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(normalizarPlaca(valor));
}

// Coloca o hífen pra mostrar: ABC-1D23.
export function formatarPlaca(valor: string): string {
  const placa = normalizarPlaca(valor);
  if (placa.length <= 3) return placa;
  return `${placa.slice(0, 3)}-${placa.slice(3)}`;
}
