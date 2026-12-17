import type { ReactNode } from "react";
import { Voltar } from "@/shared/ui/Voltar";

/** Título, frase e, embaixo, o voltar. */
export function TituloPagina({
  olho,
  titulo,
  subtitulo,
  acao,
}: {
  olho?: string;
  titulo: string;
  subtitulo?: ReactNode;
  acao?: ReactNode;
}) {
  return (
    <header className="titulo-pagina">
      <div className="titulo-linha">
        <div>
          {olho ? <p className="olho">{olho}</p> : null}
          <h1>{titulo}</h1>
        </div>
        {acao ? <div className="titulo-acao">{acao}</div> : null}
      </div>
      {subtitulo ? <p className="subtitulo">{subtitulo}</p> : null}
      <Voltar />
    </header>
  );
}
