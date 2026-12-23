import { Funil } from "@/features/negociacoes/Funil";

/** A rota só monta a feature. A regra da tela mora em features/negociacoes. */
export default function PaginaFunil({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; erro?: string; ok?: string; etapa?: string; visao?: string; de?: string; ate?: string; pagina?: string; por?: string }>;
}) {
  return <Funil searchParams={searchParams} />;// monta a feature.
}
