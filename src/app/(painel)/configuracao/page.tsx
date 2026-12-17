// Índice da configuração, com atalho pra cada cadastro.
import Link from "next/link";
import { obterCatalogo } from "@/lib/catalogo";

export default function ConfigInicio() {
  const catalogo = obterCatalogo();
  const cartoes = [
    { href: "/configuracao/regionais", nome: "Regionais", n: catalogo.regionais.length, texto: "Estados de cada uma" },
    { href: "/configuracao/bases", nome: "Bases", n: catalogo.bases.length, texto: "Quem atende qual regional" },
    { href: "/configuracao/servicos", nome: "Serviços", n: catalogo.servicos.length, texto: "O que entra no plano" },
    { href: "/configuracao/adicionais", nome: "Adicionais", n: catalogo.adicionais.length, texto: "Preço e o que se exclui" },
    { href: "/configuracao/planos", nome: "Planos", n: catalogo.planos.length, texto: "Composição por regional" },
    { href: "/configuracao/tabelas", nome: "Tabelas", n: catalogo.tabelas.length, texto: "Vigência e faixas" },
    { href: "/configuracao/usuarios", nome: "Usuários", n: "acessos", texto: "Quem vende e quem administra" },
  ];
  return (
    <div className="grade grade-2">
      {cartoes.map((cartao) => (
        <Link key={cartao.href} href={cartao.href} className="cartao" style={{ padding: "1rem", textDecoration: "none" }}>
          <p className="ajuda" style={{ margin: 0 }}>{cartao.n}</p>
          <h2 style={{ margin: "0.15rem 0" }}>{cartao.nome}</h2>
          <p style={{ margin: 0 }}>{cartao.texto}</p>
        </Link>
      ))}
    </div>
  );
}
