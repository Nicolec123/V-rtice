// Formulário de regional nova. Os estados vão separados por vírgula.
import Link from "next/link";
import { salvarRegional } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";

export default async function NovaRegional({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const sp = await searchParams;
  return (
    <form action={salvarRegional} className="cartao centro-form" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
      <Aviso erro={sp.erro} />
      <div className="lista-topo">
        <h2>Nova regional</h2>
      </div>
      <input type="hidden" name="novo" value="1" />
      <label className="campo"><span>Código</span><input name="id" placeholder="litoral" required /></label>
      <label className="campo"><span>Nome</span><input name="nome" required /></label>
      <label className="campo"><span>Estados</span><input name="ufs" placeholder="SP, RJ" required /></label>
      <BotaoSubmit>Criar regional</BotaoSubmit>
    </form>
  );
}
