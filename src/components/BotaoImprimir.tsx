"use client";

// Botão de imprimir a proposta. Na impressão ele some (classe no-print).

import { Printer } from "lucide-react";

export function BotaoImprimir() {
  return (
    <button className="btn btn-imprimir" type="button" onClick={() => window.print()}>
      <Printer size={16} aria-hidden />
      Imprimir
    </button>
  );
}
