/**
 * Registro único do menu.
 * A rota continua em app/ (o Next exige isso).
 * O rótulo e quem pode ver ficam só aqui, para o menu não repetir a lista.
 * Papel "todos" = vendas e administração. Papel "admin" = só configuração.
 */

export type PapelModulo = "todos" | "admin";

export type Modulo = {
  href: string;
  nome: string;
  papel: PapelModulo;
};

export const MODULOS: Modulo[] = [
  { href: "/", nome: "Início", papel: "todos" },
  { href: "/negociacoes", nome: "Funil", papel: "todos" },
  { href: "/negociacoes/nova", nome: "Nova negociação", papel: "todos" },
  { href: "/cotacoes", nome: "Cotações", papel: "todos" },
  { href: "/como-cotar", nome: "Como cotar", papel: "todos" },
  { href: "/conta", nome: "Minha conta", papel: "todos" },
  { href: "/configuracao", nome: "Configuração", papel: "admin" },
  { href: "/conferencia", nome: "Conferência", papel: "admin" },
];

/** Devolve só os módulos da pessoa que está na mesa. */
export function modulosDe(papel: "admin" | "vendedor"): Modulo[] {
  return MODULOS.filter((modulo) => modulo.papel === "todos" || papel === "admin");
}

/**
 * Um item fica marcado quando a URL é a dele.
 * O funil também marca a negociação aberta, mas não marca "Nova negociação".
 */
export function moduloAtivo(href: string, caminho: string): boolean {
  if (href === "/") return caminho === "/";
  if (href === "/negociacoes") {
    return caminho === "/negociacoes" || /^\/negociacoes\/(?!nova$).+/.test(caminho);
  }
  return caminho === href || caminho.startsWith(`${href}/`);
}
