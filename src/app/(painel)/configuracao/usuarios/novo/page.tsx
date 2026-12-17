// Cria um usuário. A senha inicial é definida aqui. Depois a pessoa troca em Minha conta.
import Link from "next/link";
import { salvarUsuario } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { obterCatalogo } from "@/lib/catalogo";

export default async function NovoUsuario({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const sp = await searchParams;
  const bases = obterCatalogo().bases;
  return (
    <form action={salvarUsuario} className="cartao centro-largo" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
      <Aviso erro={sp.erro} />
      <div className="lista-topo">
        <h2>Novo usuário</h2>
      </div>
      <input type="hidden" name="novo" value="1" />
      <div className="grade grade-2">
        <label className="campo"><span>Nome</span><input name="nome" required /></label>
        <label className="campo"><span>E-mail</span><input name="email" type="email" required /></label>
        <label className="campo"><span>WhatsApp</span><input name="whatsapp" /></label>
        <label className="campo"><span>Senha</span><input name="senha" type="text" required minLength={6} /></label>
        <label className="campo">
          <span>Papel</span>
          <select name="papel" defaultValue="vendedor">
            <option value="vendedor">Vendas</option>
            <option value="admin">Administração</option>
          </select>
        </label>
        <label className="campo">
          <span>Base</span>
          <select name="base_id" defaultValue="ligados-internos">
            {bases.map((base) => (
              <option key={base.id} value={base.id}>{base.nome}</option>
            ))}
          </select>
        </label>
      </div>
      <BotaoSubmit>Criar usuário</BotaoSubmit>
    </form>
  );
}
