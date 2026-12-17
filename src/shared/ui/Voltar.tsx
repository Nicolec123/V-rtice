"use client";

import { usePathname, useRouter } from "next/navigation";

/** Páginas do menu. O voltar só entra numa página aberta dentro delas. */
const RAIZES = new Set([
  "/",
  "/negociacoes",
  "/negociacoes/nova",
  "/cotacoes",
  "/como-cotar",
  "/conta",
  "/configuracao",
  "/configuracao/regionais",
  "/configuracao/bases",
  "/configuracao/servicos",
  "/configuracao/adicionais",
  "/configuracao/planos",
  "/configuracao/tabelas",
  "/configuracao/usuarios",
  "/conferencia",
]);

export function Voltar() {
  const caminho = usePathname();
  const router = useRouter();
  if (RAIZES.has(caminho)) return null;

  return (
    <div className="voltar-linha">
      <button className="btn btn-ink btn-miudo" type="button" onClick={() => router.back()}>
        Voltar
      </button>
    </div>
  );
}
