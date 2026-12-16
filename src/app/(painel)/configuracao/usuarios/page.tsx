import { alternarUsuario, salvarUsuario } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { exigirAdmin } from "@/lib/auth";
import { obterCatalogo } from "@/lib/catalogo";
import { getDb } from "@/lib/db";

type UsuarioLinha = {
  id: string;
  nome: string;
  email: string;
  papel: string;
  whatsapp: string;
  base_id: string | null;
  ativo: number;
};

export default async function Usuarios({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const sp = await searchParams;
  const eu = await exigirAdmin();
  const bases = obterCatalogo().bases;
  const usuarios = getDb()
    .prepare("SELECT id, nome, email, papel, whatsapp, base_id, ativo FROM usuarios ORDER BY nome")
    .all() as UsuarioLinha[];

  return (
    <div>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="grade">
        {usuarios.map((usuario) => (
          <form key={usuario.id} action={salvarUsuario} className="cartao" style={{ padding: "0.9rem", display: "grid", gap: "0.55rem" }}>
            <input type="hidden" name="id" value={usuario.id} />
            <strong>{usuario.ativo ? "Ativo" : "Desativado"}</strong>
            <div className="grade grade-2">
              <label className="campo"><span>Nome</span><input name="nome" defaultValue={usuario.nome} /></label>
              <label className="campo"><span>E-mail</span><input name="email" type="email" defaultValue={usuario.email} /></label>
              <label className="campo"><span>WhatsApp</span><input name="whatsapp" defaultValue={usuario.whatsapp} /></label>
              <label className="campo">
                <span>Papel</span>
                <select name="papel" defaultValue={usuario.papel}>
                  <option value="vendedor">Vendas</option>
                  <option value="admin">Administração</option>
                </select>
              </label>
              <label className="campo">
                <span>Base</span>
                <select name="base_id" defaultValue={usuario.base_id ?? ""}>
                  <option value="">Sem base</option>
                  {bases.map((base) => (
                    <option key={base.id} value={base.id}>{base.nome}</option>
                  ))}
                </select>
              </label>
              <label className="campo"><span>Nova senha</span><input name="senha" type="password" placeholder="em branco mantém" /></label>
            </div>
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
              <BotaoSubmit>Salvar usuário</BotaoSubmit>
            </div>
            {usuario.id !== eu.id ? (
              <button className="btn btn-ghost" type="submit" formAction={alternarUsuario}>
                {usuario.ativo ? "Desativar acesso" : "Reativar acesso"}
              </button>
            ) : null}
          </form>
        ))}
        <form action={salvarUsuario} className="cartao" style={{ padding: "0.9rem", display: "grid", gap: "0.55rem" }}>
          <h2 style={{ margin: 0 }}>Novo usuário</h2>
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
      </div>
    </div>
  );
}
