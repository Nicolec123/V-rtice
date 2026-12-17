// Minha conta: nome e WhatsApp de quem está logado.
import Link from "next/link";
import { salvarConta } from "@/actions/config";
import { Aviso } from "@/components/Aviso";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { TituloPagina } from "@/shared/ui/TituloPagina";
import { exigirUsuario } from "@/lib/auth";

export default async function Conta({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const usuario = await exigirUsuario();
  const sp = await searchParams;
  return (
    <div>
      <TituloPagina
        olho="Conta"
        titulo="Minha conta"
        subtitulo="O nome e o WhatsApp daqui aparecem na proposta que o cliente abre."
      />
      <Aviso erro={sp.erro} ok={sp.ok} />
      <form action={salvarConta} className="cartao conta-cartao">
        <div className="lista-topo">
          <h2>O que o cliente vê</h2>
          <Link className="btn btn-ghost btn-miudo" href="/conta/senha">Trocar senha</Link>
        </div>
        <label className="campo">
          <span>Nome</span>
          <input name="nome" defaultValue={usuario.nome} required />
        </label>
        <label className="campo">
          <span>WhatsApp</span>
          <input name="whatsapp" defaultValue={usuario.whatsapp} required />
        </label>
        <p className="ajuda">{usuario.email} · {usuario.papel === "admin" ? "Administração" : "Vendas"}</p>
        <BotaoSubmit pergunta="Salvar nome e WhatsApp da proposta?">Salvar dados</BotaoSubmit>
      </form>
    </div>
  );
}
