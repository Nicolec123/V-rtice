"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

const TAMANHOS = [20, 50, 100];

function janela(pagina: number, paginas: number): (number | "…")[] {
  if (paginas <= 7) return Array.from({ length: paginas }, (_, indice) => indice + 1);
  const itens: (number | "…")[] = [1];
  const inicio = Math.max(2, pagina - 1);
  const fim = Math.min(paginas - 1, pagina + 1);
  if (inicio > 2) itens.push("…");
  for (let numero = inicio; numero <= fim; numero += 1) itens.push(numero);
  if (fim < paginas - 1) itens.push("…");
  itens.push(paginas);
  return itens;
}

/** Barra de página: quantidade por vez, intervalo e anterior/próxima. */
export function Paginacao({
  pagina,
  total,
  por,
  onMudar,
  caminho,
  extras,
}: {
  pagina: number;
  total: number;
  por: number;
  onMudar?: (pagina: number, por: number) => void;
  caminho?: string;
  extras?: Record<string, string>;
}) {
  const router = useRouter();
  const paginas = total === 0 ? 0 : Math.ceil(total / por);
  const atual = paginas === 0 ? 0 : Math.min(Math.max(1, pagina), paginas);
  const de = total === 0 ? 0 : (atual - 1) * por + 1;
  const ate = total === 0 ? 0 : Math.min(total, atual * por);

  function endereco(proxima: number, tamanho: number) {
    const params = new URLSearchParams({ ...(extras ?? {}), pagina: String(proxima), por: String(tamanho) });
    return `${caminho}?${params.toString()}`;
  }

  function ir(proxima: number, tamanho = por) {
    if (onMudar) onMudar(proxima, tamanho);
    else if (caminho) router.push(endereco(proxima, tamanho));
  }

  const numeros = paginas > 0 ? janela(atual, paginas) : [];

  return (
    <footer className="paginacao">
      <label className="por-pagina">
        <span>Por página</span>
        <select
          value={por}
          onChange={(evento) => ir(1, Number(evento.target.value))}
          aria-label="Quantidade de resultados por página"
        >
          {TAMANHOS.map((tamanho) => (
            <option key={tamanho} value={tamanho}>{tamanho}</option>
          ))}
        </select>
      </label>
      <p className="paginacao-resumo">{total === 0 ? "Nenhum resultado" : `${de}–${ate} de ${total}`}</p>
      <nav className="paginacao-nav" aria-label="Páginas">
        {caminho && atual > 1 ? (
          <Link className="paginacao-seta" href={endereco(atual - 1, por)}>Anterior</Link>
        ) : (
          <button className="paginacao-seta" type="button" disabled={atual <= 1} onClick={() => ir(atual - 1)}>Anterior</button>
        )}
        {numeros.map((item, indice) =>
          item === "…" ? (
            <span key={`e-${indice}`} className="paginacao-reticencias">…</span>
          ) : caminho ? (
            <Link key={item} className={item === atual ? "atual" : ""} href={endereco(item, por)} aria-current={item === atual ? "page" : undefined}>{item}</Link>
          ) : (
            <button key={item} className={item === atual ? "atual" : ""} type="button" onClick={() => ir(item)} aria-current={item === atual ? "page" : undefined}>{item}</button>
          ),
        )}
        {caminho && atual > 0 && atual < paginas ? (
          <Link className="paginacao-seta" href={endereco(atual + 1, por)}>Próxima</Link>
        ) : (
          <button className="paginacao-seta" type="button" disabled={atual === 0 || atual >= paginas} onClick={() => ir(atual + 1)}>Próxima</button>
        )}
      </nav>
    </footer>
  );
}
