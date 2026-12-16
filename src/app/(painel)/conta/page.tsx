import { salvarConta, trocarSenha } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { exigirUsuario } from "@/lib/auth";

export default async function Conta({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const usuario = await exigirUsuario();
  const sp = await searchParams;
  return (
    <div>
      <h1 style={{ marginTop: 0 }}>Minha conta</h1>
      <p style={{ color: "var(--color-ink-soft)" }}>O nome e o WhatsApp daqui aparecem na proposta que o cliente abre.</p>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="grade grade-2">
        <form action={salvarConta} className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
          <h2 style={{ margin: 0 }}>Na proposta</h2>
          <label className="campo">
            <span>Nome</span>
            <input name="nome" defaultValue={usuario.nome} required />
          </label>
          <label className="campo">
            <span>WhatsApp</span>
            <input name="whatsapp" defaultValue={usuario.whatsapp} required />
          </label>
          <p className="ajuda" style={{ margin: 0 }}>{usuario.email} · {usuario.papel === "admin" ? "Administração" : "Vendas"}</p>
          <BotaoSubmit>Salvar dados</BotaoSubmit>
        </form>
        <form action={trocarSenha} className="cartao" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
          <h2 style={{ margin: 0 }}>Senha</h2>
          <label className="campo">
            <span>Senha atual</span>
            <input name="atual" type="password" required />
          </label>
          <label className="campo">
            <span>Nova senha</span>
            <input name="nova" type="password" required minLength={6} />
          </label>
          <BotaoSubmit variante="ink">Trocar senha</BotaoSubmit>
        </form>
      </div>
    </div>
  );
}
