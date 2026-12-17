"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";
import { Paginacao } from "@/shared/ui/Paginacao";

export type LinhaTabela = {
  id: string;
  ordem: Record<string, string>;
  celulas: React.ReactNode[];
};

/** Tabela com cabeçalho escuro e setas para ordenar. A ação da linha entra na última célula. */
export function GradeTabela({
  colunas,
  linhas,
}: {
  colunas: { chave: string; nome: string; ordena?: boolean }[];
  linhas: LinhaTabela[];
}) {
  const inicial = colunas.find((coluna) => coluna.ordena !== false)?.chave ?? "";
  const [chave, setChave] = useState(inicial);
  const [dir, setDir] = useState<"asc" | "desc">("asc");
  const [pagina, setPagina] = useState(1);
  const [por, setPor] = useState(20);
  const ordenadas = useMemo(() => {
    const copia = [...linhas];
    copia.sort((a, b) => {
      const cmp = (a.ordem[chave] ?? "").localeCompare(b.ordem[chave] ?? "", "pt-BR", { numeric: true });
      return dir === "asc" ? cmp : -cmp;
    });
    return copia;
  }, [linhas, chave, dir]);

  function alternar(nova: string) {
    if (nova === chave) setDir((atual) => (atual === "asc" ? "desc" : "asc"));
    else {
      setChave(nova);
      setDir("asc");
    }
    setPagina(1);
  }

  const paginas = ordenadas.length === 0 ? 0 : Math.ceil(ordenadas.length / por);
  const paginaSegura = paginas === 0 ? 0 : Math.min(pagina, paginas);
  const visiveis = ordenadas.slice((Math.max(paginaSegura, 1) - 1) * por, Math.max(paginaSegura, 1) * por);

  return (
    <div className="tabela-rola">
      <table className="tabela-dados">
        <thead>
          <tr>
            {colunas.map((coluna) => (
              <th key={coluna.chave}>
                {coluna.ordena === false ? (
                  coluna.nome
                ) : (
                  <button type="button" className="ordem" onClick={() => alternar(coluna.chave)}>
                    {coluna.nome}
                    {chave === coluna.chave ? (
                      dir === "asc" ? <ChevronUp size={15} /> : <ChevronDown size={15} />
                    ) : (
                      <ChevronsUpDown size={15} />
                    )}
                  </button>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visiveis.length === 0 ? (
            <tr>
              <td className="tabela-vazia" colSpan={colunas.length}>Nenhum resultado.</td>
            </tr>
          ) : visiveis.map((linha) => (
            <tr key={linha.id}>
              {linha.celulas.map((celula, indice) => (
                <td key={`${linha.id}-${indice}`}>{celula}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Paginacao pagina={paginaSegura} total={ordenadas.length} por={por} onMudar={(proxima, tamanho) => { setPagina(proxima); setPor(tamanho); }} />
    </div>
  );
}
