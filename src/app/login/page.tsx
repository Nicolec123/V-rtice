// Tela de login. Quem já tem sessão cai direto no início.
import { redirect } from "next/navigation";
import { acaoEntrar } from "@/actions/auth";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { CampoSenha } from "@/components/CampoSenha";
import { Marca } from "@/components/Marca";
import { usuarioAtual } from "@/lib/auth";

function CenaProtecao() {
  return (
    <svg className="login-cena" viewBox="0 0 560 210" role="img" aria-label="Um carro sob um escudo, ao lado de uma proposta.">
      <path d="M28 168 H532" stroke="#e7b08a" strokeWidth="1.4" opacity="0.45" />
      <path d="M118 78 L148 78 L168 48 H248 L268 78 H332 V128 H118 Z" fill="none" stroke="#f6f1e8" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M176 78 L192 54 H240 L256 78" fill="none" stroke="#e7b08a" strokeWidth="2" />
      <circle cx="168" cy="132" r="16" fill="none" stroke="#f6f1e8" strokeWidth="2.2" />
      <circle cx="286" cy="132" r="16" fill="none" stroke="#f6f1e8" strokeWidth="2.2" />
      <path d="M78 46 L108 28 L138 46 V92 L108 110 L78 92 Z" fill="none" stroke="#e7b08a" strokeWidth="2.2" />
      <path d="M96 62 L104 72 L122 52" fill="none" stroke="#f6f1e8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="368" y="42" width="132" height="108" rx="10" fill="none" stroke="#f6f1e8" strokeWidth="2" />
      <path d="M388 70 H480 M388 90 H468 M388 110 H444" stroke="#e7b08a" strokeWidth="2" strokeLinecap="round" />
      <circle cx="468" cy="124" r="10" fill="none" stroke="#e7b08a" strokeWidth="2" />
      <path d="M463 124 L467 128 L474 119" fill="none" stroke="#f6f1e8" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default async function Login({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  if (await usuarioAtual()) redirect("/");
  const { erro } = await searchParams;
  return (
    <main className="login-pagina">
      <section className="login-lado">
        <Marca clara grande />
        <div>
          <p className="olho">Vértice</p>
          <h1>Entre para cotar.</h1>
          <p>O preço certo, antes de prometer. Cadastre o cliente, veja os planos lado a lado e mande uma proposta que não muda.</p>
          <CenaProtecao />
        </div>
        <p className="login-nota">A proposta que o cliente abre não pede esta senha.</p>
      </section>
      <section className="login-form-lado">
        <form action={acaoEntrar} className="login-cartao">
          <p className="olho">Acesso</p>
          <h2>Entrar</h2>
          <Aviso erro={erro} />
          <label className="campo">
            <span>E-mail</span>
            <input name="email" type="email" autoComplete="username" required placeholder="nome@empresa.com" />
          </label>
          <CampoSenha name="senha" rotulo="Senha" autoComplete="current-password" />
          <BotaoSubmit confirmar={false}>Entrar</BotaoSubmit>
        </form>
      </section>
    </main>
  );
}
