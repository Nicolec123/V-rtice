// Uma negociação aberta: funil, a mesa de cotação e as propostas já congeladas.
import Link from "next/link";
import { notFound } from "next/navigation";
import { moverEtapa } from "@/actions/negociacoes";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { MesaCotacao } from "@/components/MesaCotacao";
import { exigirUsuario } from "@/lib/auth";
import { obterCatalogo } from "@/lib/catalogo";
import type { Resultado } from "@/lib/cotacao/tipos";
import { formatarDataHora } from "@/lib/datas";
import { formatarReais } from "@/lib/dinheiro";
import { getDb, hojeSp } from "@/lib/db";
import { ETAPAS, nomeEtapa } from "@/lib/etapas";
import { MarcarPerdida } from "@/features/negociacoes/MarcarPerdida";
import { Voltar } from "@/shared/ui/Voltar";
import type { Ajuste } from "@/lib/negociacao";

type Negociacao = {
  id: string;
  numero: number;
  etapa: string;
  cliente_nome: string;
  cliente_celular: string;
  cliente_email: string;
  placa: string;
  tipo: string;
  marca: string;
  modelo: string;
  ano_modelo: number | null;
  valor_fipe_centavos: number;
  uf: string;
  base_id: string;
  motivo_perda: string | null;
  ajuste_json: string;
  data_cotacao: string;
};

type CotacaoLista = { numero: number; token: string; criada_em: string; snapshot: string };

export default async function NegociacaoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erro?: string; ok?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const usuario = await exigirUsuario();
  const row = getDb().prepare("SELECT * FROM negociacoes WHERE id = ?").get(id) as Negociacao | undefined;
  if (!row) notFound();
  const cotacoes = getDb()
    .prepare("SELECT numero, token, criada_em, snapshot FROM cotacoes WHERE negociacao_id = ? ORDER BY numero DESC")
    .all(id) as CotacaoLista[];
  let ajuste: Ajuste = {};
  try {
    ajuste = JSON.parse(row.ajuste_json) as Ajuste;
  } catch {
    ajuste = {};
  }
  const bases = obterCatalogo().bases.map((base) => ({ id: base.id, nome: base.nome }));

  return (
    <div>
      <header className="titulo-pagina">
        <div className="titulo-linha">
          <div>
            <p className="olho">NEG-{String(row.numero).padStart(4, "0")}</p>
            <h1>{row.cliente_nome}</h1>
          </div>
          <span className="selo">{nomeEtapa(row.etapa)}</span>
        </div>
        <Voltar />
      </header>
      <Aviso erro={sp.erro} ok={sp.ok} />
      {row.motivo_perda ? <p className="aviso aviso-erro">Perdida: {row.motivo_perda}</p> : null}
      <div className="cartao barra-neg">
        <p className="ajuda">A etapa preenchida é a atual. As outras movem o card.</p>
        <div className="etapas-funil">
          {ETAPAS.filter((etapa) => etapa.id !== "perdida").map((etapa) =>
            etapa.id === row.etapa ? (
              <span key={etapa.id} className="etapa-atual">{etapa.nome}</span>
            ) : (
              <form key={etapa.id} action={moverEtapa}>
                <input type="hidden" name="id" value={row.id} />
                <input type="hidden" name="etapa" value={etapa.id} />
                <input type="hidden" name="volta" value={`/negociacoes/${row.id}`} />
                <BotaoSubmit variante="ghost" pergunta={etapa.id === "venda" ? "Marcar esta negociação como venda?" : `Mover para ${etapa.nome}?`}>
                  {etapa.nome}
                </BotaoSubmit>
              </form>
            ),
          )}
          {row.etapa === "perdida" ? null : <MarcarPerdida id={row.id} volta={`/negociacoes/${row.id}`} />}
        </div>
      </div>

      <MesaCotacao
        admin={usuario.papel === "admin"}
        bases={bases}
        clienteWhatsapp={row.cliente_celular}
        inicial={{
          id: row.id,
          numero: String(row.numero).padStart(4, "0"),
          cliente_nome: row.cliente_nome,
          cliente_celular: row.cliente_celular,
          cliente_email: row.cliente_email,
          placa: row.placa,
          tipo: row.tipo,
          marca: row.marca,
          modelo: row.modelo,
          ano_modelo: row.ano_modelo,
          valor_fipe_centavos: row.valor_fipe_centavos,
          uf: row.uf,
          base_id: row.base_id,
          data: row.data_cotacao || hojeSp(),
          ajuste,
        }}
      />

      <section className="bloco">
        <div className="bloco-topo">
          <h2>Cotações desta negociação</h2>
        </div>
        {cotacoes.length === 0 ? <p className="ajuda">Ainda não há retrato gravado. Gerar a cotação congela os números.</p> : null}
        <div className="grade">
          {cotacoes.map((cotacao) => {
            const snapshot = JSON.parse(cotacao.snapshot) as { resultado: Resultado; numero: string };
            const resumo =
              snapshot.resultado.status === "ok"
                ? snapshot.resultado.planos.find((plano) => plano.selecionado)?.nome ?? "Sem plano escolhido"
                : snapshot.resultado.status === "fora_da_tabela"
                  ? "Fora da tabela"
                  : "Erro";
            const preco =
              snapshot.resultado.status === "ok"
                ? formatarReais(
                    (snapshot.resultado.planos.find((plano) => plano.selecionado) ?? snapshot.resultado.planos[0])
                      .mensalidade_final_centavos,
                  )
                : "—";
            return (
              <article key={cotacao.token} className="cartao" style={{ padding: "0.8rem", display: "flex", justifyContent: "space-between", gap: "0.8rem", flexWrap: "wrap" }}>
                <div>
                  <strong>Proposta {String(cotacao.numero).padStart(6, "0")}</strong>
                  <div className="ajuda">
                    {resumo} · {preco}/mês · {formatarDataHora(cotacao.criada_em)}
                  </div>
                </div>
                <Link className="btn btn-ghost btn-miudo" href={`/p/${cotacao.token}`}>
                  Abrir proposta
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
