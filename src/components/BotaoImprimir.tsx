"use client";

export function BotaoImprimir() {
  return (
    <button className="btn btn-ghost btn-miudo" type="button" onClick={() => window.print()}>
      Imprimir
    </button>
  );
}
