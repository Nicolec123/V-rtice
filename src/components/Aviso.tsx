export function Aviso({ erro, ok }: { erro?: string; ok?: string }) {
  if (erro) return <p className="aviso aviso-erro">{erro}</p>;
  if (ok) return <p className="aviso aviso-ok">{ok}</p>;
  return null;
}
