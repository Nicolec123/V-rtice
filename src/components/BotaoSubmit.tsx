"use client";

import { useFormStatus } from "react-dom";

export function BotaoSubmit({
  children,
  aguardando,
  variante = "primary",
  nome,
  valor,
}: {
  children: React.ReactNode;
  aguardando?: string;
  variante?: "primary" | "ghost" | "danger" | "ink";
  nome?: string;
  valor?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button className={`btn btn-${variante}`} type="submit" name={nome} value={valor} disabled={pending}>
      {pending ? aguardando ?? "Aguarde…" : children}
    </button>
  );
}
