// Troca de senha. Pede a senha atual antes de gravar a nova.
import { trocarSenha } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { CampoSenha } from "@/components/CampoSenha";
import { TituloPagina } from "@/shared/ui/TituloPagina";

export default async function Senha({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const sp = await searchParams;
  return (
    <div>
      <TituloPagina
        olho="Conta"
        titulo="Senha"
        subtitulo="A senha não aparece na proposta. Só entra quem conhece ela."
      />
      <Aviso erro={sp.erro} ok={sp.ok} />
      <form action={trocarSenha} className="cartao centro-form" style={{ padding: "1.1rem", display: "grid", gap: "0.85rem" }}>
        <h2>Trocar senha</h2>
        <CampoSenha name="atual" rotulo="Senha atual" autoComplete="current-password" />
        <CampoSenha name="nova" rotulo="Nova senha" autoComplete="new-password" minLength={6} />
        <CampoSenha name="confirmacao" rotulo="Confirmar senha" autoComplete="new-password" minLength={6} />
        <BotaoSubmit variante="ink" pergunta="Trocar a senha de acesso?">Trocar senha</BotaoSubmit>
      </form>
    </div>
  );
}
