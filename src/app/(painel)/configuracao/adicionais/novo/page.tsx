// Formulário pra criar um adicional novo.
import Link from "next/link";
import { salvarAdicional } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";

export default async function NovoAdicional({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const sp = await searchParams;
  return (
    <form action={salvarAdicional} className="cartao centro-form" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
      <Aviso erro={sp.erro} />
      <div className="lista-topo">
        <h2>Novo adicional</h2>
      </div>
      <input type="hidden" name="novo" value="1" />
      <label className="campo"><span>Código</span><input name="id" required /></label>
      <label className="campo"><span>Nome</span><input name="nome" required /></label>
      <label className="campo"><span>Preço</span><input name="preco" defaultValue="0,00" required /></label>
      <BotaoSubmit>Criar adicional</BotaoSubmit>
    </form>
  );
}
