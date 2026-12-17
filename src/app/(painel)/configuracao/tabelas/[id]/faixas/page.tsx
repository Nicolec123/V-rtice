// Faixas de FIPE da tabela. Cada faixa tem a mensalidade dos planos.
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";
import { Aviso } from "@/components/Aviso";
import { obterCatalogo } from "@/lib/catalogo";
import { formatarReais, parseReais } from "@/lib/dinheiro";
import { Paginacao } from "@/shared/ui/Paginacao";

export default async function Faixas({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ categoria?: string; q?: string; pagina?: string; por?: string; erro?: string; ok?: string; ordem?: string; dir?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const catalogo = obterCatalogo();
  const tabela = catalogo.tabelas.find((item) => item.id === id);
  if (!tabela) notFound();
  const categoria = catalogo.categorias.some((item) => item.id === sp.categoria) ? sp.categoria! : catalogo.categorias[0].id;
  const valor = parseReais(sp.q ?? "");
  const texto = (sp.q ?? "").trim().toLowerCase();
  const faixas = tabela.faixas
    .map((faixa, indice) => ({ faixa, indice }))
    .filter((item) => item.faixa.categoria === categoria)
    .map((item, indice) => ({ ...item, indice }))
    .filter((item) => {
      if (!texto) return true;
      if (valor != null) return item.faixa.fipe_de_centavos <= valor && valor <= item.faixa.fipe_ate_centavos;
      const rotulo = `${formatarReais(item.faixa.fipe_de_centavos)} ${formatarReais(item.faixa.fipe_ate_centavos)}`.toLowerCase();
      return rotulo.includes(texto);
    });
  const ordem = sp.ordem === "ate" || sp.ordem === "part" ? sp.ordem : "de";
  const sentido = sp.dir === "desc" ? -1 : 1;
  faixas.sort((a, b) => {
    const valor = (item: (typeof faixas)[number]) =>
      ordem === "ate" ? item.faixa.fipe_ate_centavos : ordem === "part" ? (item.faixa.participacao.tipo === "percentual" ? 1 : 0) : item.faixa.fipe_de_centavos;
    return (valor(a) - valor(b)) * sentido;
  });
  const por = sp.por === "50" || sp.por === "100" ? Number(sp.por) : 20;
  const paginas = faixas.length === 0 ? 0 : Math.ceil(faixas.length / por);
  const pagina = paginas === 0 ? 0 : Math.min(paginas, Math.max(1, Number(sp.pagina) || 1));
  const visiveis = paginas === 0 ? [] : faixas.slice((pagina - 1) * por, pagina * por);
  const consulta = (extra: Record<string, string>) => {
    const params = new URLSearchParams({ categoria, por: String(por), ...extra });
    if (sp.q) params.set("q", sp.q);
    if (!extra.ordem && sp.ordem) params.set("ordem", sp.ordem);
    if (!extra.dir && sp.dir) params.set("dir", sp.dir);
    return `/configuracao/tabelas/${tabela.id}/faixas?${params.toString()}`;
  };
  const ordenar = (chave: string) => consulta({ ordem: chave, dir: sp.ordem === chave && sp.dir !== "desc" ? "desc" : "asc", pagina: "1" });
  const Seta = ({ chave }: { chave: string }) =>
    sp.ordem === chave ? (sp.dir === "desc" ? <ChevronDown size={15} /> : <ChevronUp size={15} />) : <ChevronsUpDown size={15} />;

  return (
    <div>
      <Aviso erro={sp.erro} ok={sp.ok} />
      <div className="lista-intro">
        <div>
          <h2>Faixas de {tabela.nome}</h2>
          <p>{faixas.length} faixas nesta categoria.</p>
        </div>
        <Link className="btn btn-primary" href={`/configuracao/tabelas/${tabela.id}/faixas/nova?categoria=${categoria}`}>Nova faixa</Link>
      </div>
      <div className="cartao lista-caixa">
      <nav className="menu-config" aria-label="Categoria">
        {catalogo.categorias.map((item) => (
          <Link key={item.id} href={`/configuracao/tabelas/${tabela.id}/faixas?categoria=${item.id}&por=${por}`} className={item.id === categoria ? "ativo" : ""}>
            {item.nome}
          </Link>
        ))}
      </nav>
      <form className="filtro-discreto" method="get">
        <input type="hidden" name="categoria" value={categoria} />
        <label className="campo">
          <span>Achar pela FIPE</span>
          <input name="q" defaultValue={sp.q ?? ""} placeholder="77.829,00" />
        </label>
        <button className="btn btn-ink" type="submit">Buscar</button>
        <Link className="acao-vigencia" href={`/configuracao/tabelas/${tabela.id}`}>Vigência</Link>
      </form>
      <div className="tabela-rola">
        <table className="tabela-dados">
          <thead>
            <tr>
              <th><Link className="ordem" href={ordenar("de")}>De <Seta chave="de" /></Link></th>
              <th><Link className="ordem" href={ordenar("ate")}>Até <Seta chave="ate" /></Link></th>
              <th><Link className="ordem" href={ordenar("part")}>Participação <Seta chave="part" /></Link></th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {visiveis.length === 0 ? (
              <tr>
                <td className="tabela-vazia" colSpan={4}>Nenhuma faixa com esse filtro.</td>
              </tr>
            ) : visiveis.map((item) => (
              <tr key={item.indice}>
                <td>{formatarReais(item.faixa.fipe_de_centavos)}</td>
                <td>{formatarReais(item.faixa.fipe_ate_centavos)}</td>
                <td>{item.faixa.participacao.tipo === "percentual" ? "Percentual" : "Fixa"}</td>
                <td>
                  <Link className="acao-editar" href={`/configuracao/tabelas/${tabela.id}/faixas/${item.indice}?categoria=${categoria}`}>Editar</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Paginacao
          pagina={pagina}
          total={faixas.length}
          por={por}
          caminho={`/configuracao/tabelas/${tabela.id}/faixas`}
          extras={{
            categoria,
            ...(sp.q ? { q: sp.q } : {}),
            ...(sp.ordem ? { ordem: sp.ordem } : {}),
            ...(sp.dir ? { dir: sp.dir } : {}),
          }}
        />
      </div>
      </div>
    </div>
  );
}
