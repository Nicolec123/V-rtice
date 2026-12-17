// Começa uma negociação. Ainda não gera a proposta: isso fica na mesa, no último passo.
import { NovaNegociacaoForm } from "@/components/NovaNegociacaoForm";
import { exigirUsuario } from "@/lib/auth";
import { obterCatalogo } from "@/lib/catalogo";
import { TituloPagina } from "@/shared/ui/TituloPagina";

export default async function NovaNegociacao() {
  const usuario = await exigirUsuario();
  const bases = obterCatalogo().bases.map((base) => ({ id: base.id, nome: base.nome }));
  return (
    <div>
      <TituloPagina
        olho="Negociações"
        titulo="Nova negociação"
        subtitulo="Primeiro o cliente. Continuar libera o veículo. Só então entram o estado e a data da cotação."
      />
      <NovaNegociacaoForm admin={usuario.papel === "admin"} bases={bases} baseInicial={usuario.base_id ?? bases[0]?.id ?? ""} />
    </div>
  );
}
