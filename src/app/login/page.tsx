import { redirect } from "next/navigation";
import { acaoEntrar } from "@/actions/auth";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { Marca } from "@/components/Marca";
import { usuarioAtual } from "@/lib/auth";

export default async function Login({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  if (await usuarioAtual()) redirect("/");
  const { erro } = await searchParams;
  return (
    <main className="grade" style={{ minHeight: "100vh", gridTemplateColumns: "1fr" }}>
      <section style={{ display: "grid", alignItems: "stretch" }}>
        <div className="miolo" style={{ maxWidth: 980, margin: "0 auto", width: "100%", display: "grid", gap: "1.2rem" }}>
          <div className="grade grade-2" style={{ alignItems: "center", paddingTop: "6vh" }}>
            <div>
              <Marca />
              <h1 style={{ fontSize: "clamp(2.4rem, 5vw, 4.2rem)", lineHeight: 0.95, margin: "1rem 0 0.6rem" }}>
                O preço certo, antes de prometer.
              </h1>
              <p style={{ fontSize: "1.05rem", maxWidth: "36rem", color: "var(--color-ink-soft)" }}>
                Cadastre o cliente, veja os planos lado a lado e mande uma proposta que não muda — mesmo se a tabela mudar amanhã.
              </p>
            </div>
            <form action={acaoEntrar} className="cartao" style={{ padding: "1.2rem", display: "grid", gap: "0.8rem" }}>
              <h2 style={{ margin: 0 }}>Entrar</h2>
              <Aviso erro={erro} />
              <label className="campo">
                <span>E-mail</span>
                <input name="email" type="email" autoComplete="username" required />
              </label>
              <label className="campo">
                <span>Senha</span>
                <input name="senha" type="password" autoComplete="current-password" required />
              </label>
              <BotaoSubmit>Entrar na mesa</BotaoSubmit>
              <p className="ajuda">Sem login, ninguém vê negociação nem mexe na tabela.</p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
