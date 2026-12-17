"use client";

import { useState } from "react";

/** O excluir só habilita depois da confirmação marcada. */
export function TravaExcluir({
  children,
  rotulo,
  nomeCampo,
}: {
  children: React.ReactNode;
  rotulo: string;
  nomeCampo?: string;
}) {
  const [marcado, setMarcado] = useState(false);
  return (
    <div className="trava-excluir">
      <label className={`check check-grande ${marcado ? "marcada" : ""}`}>
        <input
          type="checkbox"
          name={nomeCampo}
          value="1"
          checked={marcado}
          onChange={(evento) => setMarcado(evento.target.checked)}
        />
        <span>{rotulo}</span>
      </label>
      <fieldset disabled={!marcado} className="trava-campo">
        {children}
      </fieldset>
    </div>
  );
}
