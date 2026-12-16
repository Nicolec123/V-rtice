import { restaurarTabelas } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { exigirAdmin } from "@/lib/auth";
import { obterCatalogo } from "@/lib/catalogo";
import { cotar, paraConferencia } from "@/lib/cotacao/engine";
import type { EntradaCotacao } from "@/lib/cotacao/tipos";
import { lerPacote } from "@/lib/db";

type Caso = { id: string; titulo: string; entrada: EntradaCotacao; esperado: unknown };

function igual(esperado: unknown, obtido: unknown): boolean {
  if (esperado === obtido) return true;
  if (typeof esperado !== typeof obtido || esperado === null || obtido === null || typeof esperado !== "object") return false;
  if (Array.isArray(esperado)) {
    if (!Array.isArray(obtido) || esperado.length !== obtido.length) return false;
    return esperado.every((item, indice) => igual(item, obtido[indice]));
  }
  const a = esperado as Record<string, unknown>;
  const b = obtido as Record<string, unknown>;
  const chaves = Object.keys(a);
  if (chaves.length !== Object.keys(b).length) return false;
  return chaves.every((chave) => igual(a[chave], b[chave]));
}

export default async function Conferencia({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  await exigirAdmin();
  const sp = await searchParams;
  const pacote = lerPacote();
  const catalogo = obterCatalogo();
  const casos = pacote.casos_de_conferencia.casos as Caso[];
  const resultados = casos.map((caso) => {
    const obtido = paraConferencia(cotar(catalogo, caso.entrada));
    return { caso, ok: igual(caso.esperado, obtido), obtido };
  });
  const passou = resultados.filter((item) => item.ok).length;

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>Conferência</h1>
      <p style={{ color: "var(--color-ink-soft)" }}>
        Os 10 casos oficiais rodando na tabela que está no banco agora. {passou} de {resultados.length} batem ao centavo.
      </p>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="cartao" style={{ overflow: "auto" }}>
        <table className="tabela-dados">
          <thead>
            <tr>
              <th>Caso</th>
              <th>Situação</th>
              <th>O que o caso pede</th>
            </tr>
          </thead>
          <tbody>
            {resultados.map((item) => (
              <tr key={item.caso.id}>
                <td>{item.caso.id}</td>
                <td>{item.ok ? "Bate" : "Diferente"}</td>
                <td>{item.caso.titulo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form action={restaurarTabelas} style={{ marginTop: "1rem" }}>
        <BotaoSubmit variante="ink">Restaurar tabelas originais</BotaoSubmit>
        <p className="ajuda">Devolve regionais, bases, planos, preços e listas do pacote. Negociações e usuários ficam.</p>
      </form>
    </div>
  );
}
