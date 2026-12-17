// Edição de usuário. A senha da própria pessoa não é enviada neste formulário.
import Link from "next/link";
import { notFound } from "next/navigation";
import { alternarUsuario, salvarUsuario } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { CampoSenha } from "@/components/CampoSenha";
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

export default async function EditarUsuario({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erro?: string; ok?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const eu = await exigirAdmin();
  const usuario = getDb()
    .prepare("SELECT id, nome, email, papel, whatsapp, base_id, ativo FROM usuarios WHERE id = ?")
    .get(id) as UsuarioLinha | undefined;
  if (!usuario) notFound();
  const bases = obterCatalogo().bases;

  return (
    <form action={salvarUsuario} className="cartao centro-edicao" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="lista-topo">
        <h2>Editar {usuario.nome}</h2>
      </div>
      <input type="hidden" name="id" value={usuario.id} />
      <p className="ajuda" style={{ margin: 0 }}>{usuario.ativo ? "Acesso ativo" : "Acesso desativado"}</p>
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
        {usuario.id === eu.id ? (
          <div>
            <CampoSenha rotulo="Sua senha" autoComplete="current-password" copiar naoEnviar required={false} />
            <p className="ajuda" style={{ margin: "0.35rem 0 0" }}>Se o navegador preencher a senha deste computador, dá para olhar e copiar. Trocar é em Minha conta. Salvar aqui não muda a senha.</p>
          </div>
        ) : (
          <div>
            <CampoSenha name="senha" rotulo="Nova senha" autoComplete="new-password" minLength={6} required={false} copiar />
            <p className="ajuda" style={{ margin: "0.35rem 0 0" }}>Em branco, a senha dela continua a mesma. Ela troca a própria em Minha conta.</p>
          </div>
        )}
      </div>
      <div className="acoes-form">
        <BotaoSubmit pergunta="Salvar este usuário?">Salvar usuário</BotaoSubmit>
        {usuario.id !== eu.id ? (
          <BotaoSubmit variante="ink" formAction={alternarUsuario} pergunta={usuario.ativo ? "Desativar o acesso desta pessoa?" : "Reativar o acesso desta pessoa?"}>
            {usuario.ativo ? "Desativar acesso" : "Reativar acesso"}
          </BotaoSubmit>
        ) : null}
      </div>
    </form>
  );
}
