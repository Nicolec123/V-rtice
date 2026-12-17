"use client";

// Botão de formulário que mostra 'Salvando…' enquanto a action roda.

import { useState } from "react";
import { useFormStatus } from "react-dom";

type Variante = "primary" | "ghost" | "danger" | "ink" | "editar" | "whatsapp";

export function BotaoSubmit({
  children,
  aguardando,
  variante = "primary",
  nome,
  valor,
  confirmar = true,
  pergunta,
  nota,
  formAction,
  disabled,
}: {
  children: React.ReactNode;
  aguardando?: string;
  variante?: Variante;
  nome?: string;
  valor?: string;
  confirmar?: boolean;
  pergunta?: string;
  nota?: string;
  formAction?: (formData: FormData) => void | Promise<void>;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  const [aberto, setAberto] = useState(false);
  const classe = `btn btn-${variante}`;
  const texto = pergunta ?? "Confirma esta ação?";

  if (!confirmar) {
    return (
      <button className={classe} type="submit" name={nome} value={valor} formAction={formAction} disabled={pending || disabled}>
        {pending ? aguardando ?? "Aguarde…" : children}
      </button>
    );
  }

  return (
    <>
      <button className={classe} type="button" disabled={pending || disabled} onClick={() => setAberto(true)}>
        {pending ? aguardando ?? "Aguarde…" : children}
      </button>
      {aberto ? (
        <div className="popup" role="dialog" aria-modal="true" aria-label="Confirmar">
          <div className="popup-caixa confirma">
            <p className="olho">Confirmar</p>
            <h2>{texto}</h2>
            {nota ? <p className="ajuda">{nota}</p> : null}
            <div className="popup-acoes">
              <button className="btn btn-ghost" type="button" onClick={() => setAberto(false)}>
                Cancelar
              </button>
              <button className={classe} type="submit" name={nome} value={valor} formAction={formAction} disabled={pending}>
                {pending ? aguardando ?? "Aguarde…" : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
