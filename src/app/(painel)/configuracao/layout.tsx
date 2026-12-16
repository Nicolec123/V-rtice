import { ConfigNav } from "@/components/ConfigNav";
import { exigirAdmin } from "@/lib/auth";

export default async function ConfigLayout({ children }: { children: React.ReactNode }) {
  await exigirAdmin();
  return (
    <div>
      <p className="ajuda" style={{ margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>Administração</p>
      <h1 style={{ margin: "0.15rem 0 0.6rem" }}>Configuração</h1>
      <ConfigNav />
      {children}
    </div>
  );
}
