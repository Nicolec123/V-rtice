// Área de configuração. exigirAdmin barra o vendedor antes de mostrar o menu.
import { ConfigNav } from "@/components/ConfigNav";
import { exigirAdmin } from "@/lib/auth";
import { Voltar } from "@/shared/ui/Voltar";

export default async function ConfigLayout({ children }: { children: React.ReactNode }) {
  await exigirAdmin();
  return (
    <div>
      <header className="titulo-pagina">
        <p className="olho">Administração</p>
        <h1>Configuração</h1>
        <Voltar />
      </header>
      <ConfigNav />
      {children}
    </div>
  );
}
