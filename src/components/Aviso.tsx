"use client";

import { useEffect, useState } from "react";

/** Sucesso, erro e alerta somem sozinhos depois de 5 segundos. */
export function Aviso({ erro, ok }: { erro?: string; ok?: string }) {
  const texto = erro || ok || "";
  const [visivel, setVisivel] = useState(Boolean(texto));

  useEffect(() => {
    setVisivel(Boolean(texto));
    if (!texto) return;
    const timer = setTimeout(() => setVisivel(false), 5000);
    return () => clearTimeout(timer);
  }, [texto]);

  if (!visivel || !texto) return null;
  return <p className={erro ? "aviso aviso-erro" : "aviso aviso-ok"}>{texto}</p>;
}
