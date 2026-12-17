// Cadastro de um serviço novo (cobertura, assistência ou clube).
import Link from "next/link";
import { salvarServico } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";

export default async function NovoServico({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const sp = await searchParams;
  return (
    <form action={salvarServico} className="cartao centro-form" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
      <Aviso erro={sp.erro} />
      <div className="lista-topo">
        <h2>Novo serviço</h2>
      </div>
      <input type="hidden" name="novo" value="1" />
      <label className="campo"><span>Código</span><input name="id" required placeholder="carro_reserva_extra" /></label>
      <label className="campo"><span>Nome</span><input name="nome" required /></label>
      <label className="campo"><span>Tipo</span><input name="tipo" defaultValue="cobertura" /></label>
      <BotaoSubmit>Criar serviço</BotaoSubmit>
    </form>
  );
}
