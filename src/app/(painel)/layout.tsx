// Moldura logada: menu + conteúdo. Sem sessão, exigirUsuario manda pra /login.
import { exigirUsuario } from "@/lib/auth";
import { Menu } from "@/components/Menu";
import { AquecerRotas } from "@/shared/ui/AquecerRotas";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const usuario = await exigirUsuario();
  return (
    <div className="painel">
      <Menu nome={usuario.nome} papel={usuario.papel} />
      <AquecerRotas />
      <div className="miolo">{children}</div>
    </div>
  );
}
