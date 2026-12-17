import type { Faixa } from "@/lib/cotacao/tipos";
import { bpsParaCampo, centavosParaCampo } from "@/lib/dinheiro";

type Plano = { id: string; nome: string };

function valorMensalidade(faixa: Faixa, planoId: string) {
  const valor = faixa.mensalidades[planoId];
  return typeof valor === "number" ? centavosParaCampo(valor) : "";
}

function valorParticipacao(faixa: Faixa) {
  return faixa.participacao.tipo === "percentual"
    ? bpsParaCampo(faixa.participacao.bps ?? 0)
    : centavosParaCampo(faixa.participacao.centavos ?? 0);
}

/** Uma faixa da tabela. Oculta preserva as outras faixas quando só uma é editada. */
export function CamposFaixa({
  faixa,
  indice,
  planos,
  oculto,
}: {
  faixa: Faixa;
  indice: number;
  planos: Plano[];
  oculto: boolean;
}) {
  if (oculto) {
    return (
      <>
        <input type="hidden" name={`de_${indice}`} value={centavosParaCampo(faixa.fipe_de_centavos)} />
        <input type="hidden" name={`ate_${indice}`} value={centavosParaCampo(faixa.fipe_ate_centavos)} />
        <input type="hidden" name={`adesao_${indice}`} value={faixa.adesao_centavos == null ? "" : centavosParaCampo(faixa.adesao_centavos)} />
        <input type="hidden" name={`part_${indice}`} value={faixa.participacao.tipo} />
        <input type="hidden" name={`part_valor_${indice}`} value={valorParticipacao(faixa)} />
        {faixa.cobra_rastreador ? <input type="hidden" name={`rastreador_${indice}`} value="1" /> : null}
        {planos.map((plano) => (
          <input key={plano.id} type="hidden" name={`mens_${plano.id}_${indice}`} value={valorMensalidade(faixa, plano.id)} />
        ))}
      </>
    );
  }

  return (
    <div className="grade" style={{ gap: "0.7rem" }}>
      <div className="grade grade-3">
        <label className="campo"><span>FIPE de</span><input name={`de_${indice}`} defaultValue={centavosParaCampo(faixa.fipe_de_centavos)} /></label>
        <label className="campo"><span>FIPE até</span><input name={`ate_${indice}`} defaultValue={centavosParaCampo(faixa.fipe_ate_centavos)} /></label>
        <label className="campo"><span>Adesão da faixa</span><input name={`adesao_${indice}`} defaultValue={faixa.adesao_centavos == null ? "" : centavosParaCampo(faixa.adesao_centavos)} placeholder="usa a padrão" /></label>
        <label className="campo">
          <span>Participação</span>
          <select name={`part_${indice}`} defaultValue={faixa.participacao.tipo}>
            <option value="fixa">Fixa, em reais</option>
            <option value="percentual">Percentual da FIPE</option>
          </select>
        </label>
        <label className="campo"><span>Valor ou %</span><input name={`part_valor_${indice}`} defaultValue={valorParticipacao(faixa)} /></label>
        <label className="check" style={{ alignSelf: "center" }}>
          <input type="checkbox" name={`rastreador_${indice}`} value="1" defaultChecked={faixa.cobra_rastreador} />
          <span>Exige rastreador</span>
        </label>
      </div>
      <div className="grade grade-3">
        {planos.map((plano) => (
          <label key={plano.id} className="campo">
            <span>{plano.nome}</span>
            <input name={`mens_${plano.id}_${indice}`} defaultValue={valorMensalidade(faixa, plano.id)} placeholder="sem este plano" />
          </label>
        ))}
      </div>
    </div>
  );
}
