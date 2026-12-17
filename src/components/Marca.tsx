// Logo da Vértice. Uso no menu, no login e no topo da proposta.
export function Marca({ clara = false, compacta = false, grande = false }: { clara?: boolean; compacta?: boolean; grande?: boolean }) {
  return (
    <span className={`marca ${clara ? "marca-clara" : ""} ${grande ? "marca-grande" : ""}`}>
      <svg viewBox="0 0 32 32" aria-hidden="true" className="marca-sinal">
        <path d="M5 25 L16 6 L27 25" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <path d="M11 25 L16 16 L21 25 Z" fill="currentColor" />
      </svg>
      {compacta ? null : (
        <span>
          <strong>Vértice</strong>
          <small>proteção veicular</small>
        </span>
      )}
    </span>
  );
}
