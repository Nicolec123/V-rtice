// Lista de quem entra no sistema. Dá pra desligar o acesso sem apagar a pessoa.
import Link from "next/link";
import { Aviso } from "@/components/Aviso";
import { GradeTabela } from "@/shared/ui/GradeTabela";
import { getDb } from "@/lib/db";

type UsuarioLinha = { id: string; nome: string; email: string; papel: string; base_id: string | null; ativo: number };

export default async function Usuarios({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string; q?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().toLowerCase();
  const usuarios = (getDb()
    .prepare("SELECT id, nome, email, papel, base_id, ativo FROM usuarios ORDER BY nome")
    .all() as UsuarioLinha[]).filter((usuario) => {
    if (!q) return true;
    return `${usuario.nome} ${usuario.email} ${usuario.papel}`.toLowerCase().includes(q);
  });

  return (
    <div>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="lista-intro">
        <div>
          <h2>Usuários</h2>
          <p>Quem vende e quem administra.</p>
        </div>
      </div>
      <div className="cartao lista-caixa">
        <Link className="btn btn-primary" href="/configuracao/usuarios/novo">Novo usuário</Link>
        <form className="filtro-discreto" method="get">
          <label className="campo"><span>Buscar</span><input name="q" defaultValue={sp.q ?? ""} placeholder="Nome ou e-mail" /></label>
          <button className="btn btn-ink" type="submit">Buscar</button>
        </form>
        {usuarios.length === 0 ? <p className="ajuda">Nenhum usuário com esse filtro.</p> : (
          <GradeTabela
            colunas={[
              { chave: "nome", nome: "Nome" },
              { chave: "papel", nome: "Papel" },
              { chave: "ativo", nome: "Situação" },
              { chave: "acao", nome: "Ações", ordena: false },
            ]}
            linhas={usuarios.map((usuario) => ({
              id: usuario.id,
              ordem: { nome: usuario.nome, papel: usuario.papel, ativo: usuario.ativo ? "Ativo" : "Desativado" },
              celulas: [
                <span key="n">{usuario.nome}<div className="ajuda">{usuario.email}</div></span>,
                usuario.papel === "admin" ? "Administração" : "Vendas",
                usuario.ativo ? "Ativo" : "Desativado",
                <Link key="e" className="acao-editar" href={`/configuracao/usuarios/${usuario.id}`}>Editar</Link>,
              ],
            }))}
          />
        )}
      </div>
    </div>
  );
}
