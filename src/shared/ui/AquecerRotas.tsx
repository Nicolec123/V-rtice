"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { aquecerMarcas } from "@/lib/fipeCliente";

const ROTAS = ["/", "/negociacoes", "/negociacoes/nova", "/cotacoes", "/conta", "/configuracao", "/conferencia", "/como-cotar"];

/** Pede as telas do menu em segundo plano, para o clique seguinte não esperar a compilação. */
export function AquecerRotas() {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setTimeout(() => {
      for (const rota of ROTAS) router.prefetch(rota);
      aquecerMarcas();
    }, 400);
    return () => window.clearTimeout(timer);
  }, [router]);
  return null;
}
