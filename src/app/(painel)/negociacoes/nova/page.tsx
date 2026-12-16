import { NovaNegociacaoForm } from "@/components/NovaNegociacaoForm";
import { exigirUsuario } from "@/lib/auth";
import { obterCatalogo } from "@/lib/catalogo";

export default async function NovaNegociacao() {
  const usuario = await exigirUsuario();
  const bases = obterCatalogo().bases.map((base) => ({ id: base.id, nome: base.nome }));
  return (
    <div>
      <p className="ajuda" style={{ margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>Passo 1</p>
      <h1 style={{ marginTop: "0.2rem" }}>Nova negociação</h1>
      <p style={{ maxWidth: "40rem", color: "var(--color-ink-soft)" }}>
        Primeiro quem compra e o que circula. Na tela seguinte você compara os planos, marca adicional e gera a proposta.
      </p>
      <NovaNegociacaoForm admin={usuario.papel === "admin"} bases={bases} baseInicial={usuario.base_id ?? bases[0]?.id ?? ""} />
    </div>
  );
}
