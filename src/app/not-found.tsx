// Página de quando a rota não existe, inclusive proposta com token errado.
import Link from "next/link";
import { Marca } from "@/components/Marca";

export default function NaoEncontrado() {
  return (
    <main className="proposta">
      <Marca />
      <div className="folha" style={{ marginTop: "1rem" }}>
        <h1>Não encontramos essa página.</h1>
        <p>Se era uma proposta, confira o link que o vendedor enviou.</p>
        <Link className="btn btn-ink" href="/login">
          Ir para o acesso
        </Link>
      </div>
    </main>
  );
}
