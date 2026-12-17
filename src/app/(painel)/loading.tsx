/**
 * O Next mostra isto no lugar da página enquanto a rota nova carrega.
 * O menu fica no lugar. A pessoa vê a espera na tela que clicou, não um branco.
 */
export default function CarregandoPainel() {
  return (
    <div className="carregando" role="status" aria-live="polite">
      <p className="olho">Carregando a tela</p>
      <div className="esqueleto esqueleto-titulo" />
      <div className="esqueleto esqueleto-linha" />
      <div className="grade-metricas">
        <div className="esqueleto esqueleto-card" />
        <div className="esqueleto esqueleto-card" />
        <div className="esqueleto esqueleto-card" />
        <div className="esqueleto esqueleto-card" />
      </div>
    </div>
  );
}
