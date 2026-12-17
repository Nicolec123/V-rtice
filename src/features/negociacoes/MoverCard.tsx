"use client";

import { useFormStatus } from "react-dom";
import { moverEtapa } from "@/actions/negociacoes";
import { ETAPAS } from "@/lib/etapas";

/**
 * Lista as etapas ativas.
 * Se o card já está perdido, a opção "Perdida" aparece só para mostrar o estado atual.
 */
function opcoesDaEtapa(etapaAtual: string) {
  return ETAPAS.filter((etapa) => etapa.id !== "perdida" || etapa.id === etapaAtual);
}

/** Filho do form: useFormStatus só funciona aqui dentro, não no componente que declara o form. */
function SelectEtapa({ etapaAtual, cliente }: { etapaAtual: string; cliente: string }) {
  const { pending } = useFormStatus();

  return (
    <label className="campo mover-campo">
      <span>{pending ? "Salvando a etapa…" : "Mover para"}</span>
      <select
        name="etapa"
        defaultValue={etapaAtual}
        aria-label={`Etapa de ${cliente}`}
        disabled={pending}
        onChange={(evento) => {
          // Escolher "Perdida" neste select não envia: o motivo fica no bloco de baixo.
          if (evento.target.value === "perdida") return;
          evento.target.form?.requestSubmit();
        }}
      >
        {opcoesDaEtapa(etapaAtual).map((etapa) => (
          <option key={etapa.id} value={etapa.id}>
            {etapa.nome}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Um gesto muda a etapa. A ação no servidor é a mesma de antes. */
export function MoverCard({ id, etapaAtual, cliente }: { id: string; etapaAtual: string; cliente: string }) {
  return (
    <form action={moverEtapa} className="mover-card">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="volta" value="/negociacoes" />
      <SelectEtapa etapaAtual={etapaAtual} cliente={cliente} />
    </form>
  );
}
