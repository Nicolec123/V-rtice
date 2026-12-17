// Chamadas da FIPE no navegador. O cache evita pedir a lista de marcas toda vez que abre um formulário.
type Opcao = { code: string; name: string };

const cache = new Map<string, Opcao[]>();
const emCurso = new Map<string, Promise<Opcao[]>>();

/** Uma consulta de marcas por tipo. Quem chega depois espera a mesma resposta. */
export function pedirMarcas(tipo: string): Promise<Opcao[]> {
  const guardado = cache.get(tipo);
  if (guardado) return Promise.resolve(guardado);
  const andamento = emCurso.get(tipo);
  if (andamento) return andamento;
  const pedido = fetch(`/api/fipe?tipo=${tipo}&recurso=brands`)
    .then(async (resposta) => {
      const corpo = (await resposta.json()) as { erro?: string; opcoes?: Opcao[] };
      if (!resposta.ok) throw new Error(corpo.erro || "Falha na FIPE.");
      const opcoes = corpo.opcoes ?? [];
      cache.set(tipo, opcoes);
      return opcoes;
    })
    .finally(() => {
      emCurso.delete(tipo);
    });
  emCurso.set(tipo, pedido);
  return pedido;
}

/** Dispara as três listas assim que a pessoa entra no painel. */
export function aquecerMarcas() {
  for (const tipo of ["cars", "motorcycles", "trucks"]) {
    void pedirMarcas(tipo).catch(() => undefined);
  }
}
