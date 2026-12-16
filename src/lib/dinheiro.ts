/** Dinheiro em centavos inteiros. Meio centavo sobe. */

export function dividirMeioCentavoPraCima(numerador: number, denominador: number): number {
  if (denominador <= 0) {
    throw new Error("denominador inválido");
  }
  const quociente = Math.floor(numerador / denominador);
  const resto = numerador % denominador;
  if (resto * 2 >= denominador) return quociente + 1;
  return quociente;
}

export function formatarReais(centavos: number): string {
  return (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function formatarPercentualBps(bps: number): string {
  return (
    (bps / 100).toLocaleString("pt-BR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }) + "%"
  );
}

/** "1.234,56", "249,99" ou "249.99" → centavos. */
export function parseReais(texto: string): number | null {
  let t = texto.trim().replace(/[R$\s]/g, "");
  if (!t) return null;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const [inteiro, frac = ""] = t.split(".");
  return Number(inteiro) * 100 + Number(frac.padEnd(2, "0"));
}

export function centavosParaCampo(centavos: number): string {
  const inteiro = Math.floor(centavos / 100);
  const frac = String(centavos % 100).padStart(2, "0");
  return `${inteiro.toLocaleString("pt-BR")},${frac}`;
}

/** "7" ou "7,5" → 700 ou 750 bps. */
export function parsePercentualBps(texto: string): number | null {
  const t = texto.trim().replace("%", "").replace(/\s/g, "").replace(",", ".");
  if (!t) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const [inteiro, frac = ""] = t.split(".");
  return Number(inteiro) * 100 + Number(frac.padEnd(2, "0"));
}

export function bpsParaCampo(bps: number): string {
  const inteiro = Math.floor(bps / 100);
  const frac = bps % 100;
  if (frac === 0) return String(inteiro);
  return `${inteiro},${String(frac).padStart(2, "0").replace(/0$/, "")}`;
}
