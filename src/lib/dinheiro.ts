// Dinheiro fica em centavos (inteiro). Assim R$ 275,05 vira 27505 e a conta não perde 1 centavo.

// Divisão do cupom e da participação. Se sobrar meio centavo ou mais, sobe 1.
export function dividirMeioCentavoPraCima(numerador: number, denominador: number): number {
  if (denominador <= 0) {
    throw new Error("denominador inválido");
  }
  const quociente = Math.floor(numerador / denominador);
  const resto = numerador % denominador;
  // resto * 2 >= denominador é o "meio pra cima" sem usar número com vírgula
  if (resto * 2 >= denominador) return quociente + 1;
  return quociente;
}

// 27505 vira "R$ 275,05" no formato do Brasil
export function formatarReais(centavos: number): string {
  return (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

// bps é o percentual vezes 100. 700 vira "7%". Usei isso pra não guardar 7,5 como 7.49999.
export function formatarPercentualBps(bps: number): string {
  return (
    (bps / 100).toLocaleString("pt-BR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }) + "%"
  );
}

// Lê o que a pessoa digitou ("1.234,56", "249,99" ou "249.99") e devolve centavos.
export function parseReais(texto: string): number | null {
  let t = texto.trim().replace(/[R$\s]/g, "");
  if (!t) return null;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const [inteiro, frac = ""] = t.split(".");
  return Number(inteiro) * 100 + Number(frac.padEnd(2, "0"));
}

// O contrário do parse: coloca o valor de volta no input, com vírgula.
export function centavosParaCampo(centavos: number): string {
  const inteiro = Math.floor(centavos / 100);
  const frac = String(centavos % 100).padStart(2, "0");
  return `${inteiro.toLocaleString("pt-BR")},${frac}`;
}

// "7" ou "7,5" vira 700 ou 750. Guardo assim pra participação percentual.
export function parsePercentualBps(texto: string): number | null {
  const t = texto.trim().replace("%", "").replace(/\s/g, "").replace(",", ".");
  if (!t) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const [inteiro, frac = ""] = t.split(".");
  return Number(inteiro) * 100 + Number(frac.padEnd(2, "0"));
}

// Mostra o percentual no campo. 700 vira "7", 750 vira "7,5".
export function bpsParaCampo(bps: number): string {
  const inteiro = Math.floor(bps / 100);
  const frac = bps % 100;
  if (frac === 0) return String(inteiro);
  return `${inteiro},${String(frac).padStart(2, "0").replace(/0$/, "")}`;
}
