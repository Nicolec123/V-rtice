"use client";

/** Progressão: o próximo passo só habilita depois de Continuar. */
export function Passos({
  itens,
  atual,
  liberado = itens.length - 1,
  onIr,
}: {
  itens: string[];
  atual: number;
  liberado?: number;
  onIr?: (indice: number) => void;
}) {
  return (
    <ol className="passos">
      {itens.map((nome, indice) => {
        const travado = indice > liberado;
        const classe = [indice === atual ? "atual" : "", indice < atual ? "feito" : "", travado ? "travado" : ""].filter(Boolean).join(" ");
        const rotulo = `${indice + 1}. ${nome}`;
        return (
          <li key={nome} className={classe}>
            {onIr ? (
              <button type="button" disabled={travado} onClick={() => onIr(indice)}>
                {rotulo}
              </button>
            ) : (
              <span>{rotulo}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
