"use client";

import { useState } from "react";
import { moverEtapa } from "@/actions/negociacoes";
import { BotaoSubmit } from "@/components/BotaoSubmit";

/** O motivo só aparece depois do clique. O botão em si não tem fundo. */
export function MarcarPerdida({ id, volta }: { id: string; volta: string }) {
  const [aberto, setAberto] = useState(false);

  if (!aberto) {
    return (
      <button className="acao-perigo" type="button" onClick={() => setAberto(true)}>
        Marcar perdida
      </button>
    );
  }

  return (
    <form action={moverEtapa} className="motivo-perda">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="etapa" value="perdida" />
      <input type="hidden" name="volta" value={volta} />
      <label className="campo">
        <span>Por que não fechou</span>
        <textarea name="motivo" required minLength={3} placeholder="O motivo fica no histórico da negociação" />
      </label>
      <div className="popup-acoes">
        <button className="btn btn-ghost btn-miudo" type="button" onClick={() => setAberto(false)}>
          Cancelar
        </button>
        <BotaoSubmit variante="danger" pergunta="Marcar como perdida? O motivo fica gravado.">
          Confirmar perda
        </BotaoSubmit>
      </div>
    </form>
  );
}
