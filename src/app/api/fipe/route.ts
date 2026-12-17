// Consulta a FIPE por nós, pra não expor a API no navegador e pra poder guardar o resultado.
// Só entra quem está logado. A resposta fica 10 minutos na memória.
import { NextResponse } from "next/server";
import { usuarioAtual } from "@/lib/auth";
import { parseReais } from "@/lib/dinheiro";

export const runtime = "nodejs";

const TIPOS = new Set(["cars", "motorcycles", "trucks"]);
const cache = new Map<string, { expira: number; corpo: unknown }>();

// A FIPE às vezes manda um array, às vezes { modelos } ou { anos }. Eu deixo tudo no mesmo formato.
function listaDe(corpo: unknown): { code: string; name: string }[] {
  const bruto = Array.isArray(corpo)
    ? corpo
    : corpo && typeof corpo === "object" && Array.isArray((corpo as { modelos?: unknown }).modelos)
      ? (corpo as { modelos: unknown[] }).modelos
      : corpo && typeof corpo === "object" && Array.isArray((corpo as { anos?: unknown }).anos)
        ? (corpo as { anos: unknown[] }).anos
        : [];
  return bruto
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const code = "code" in item ? String(item.code) : "codigo" in item ? String(item.codigo) : "";
      const name = "name" in item ? String(item.name) : "nome" in item ? String(item.nome) : "";
      if (!code || !name) return null;
      return { code, name };
    })
    .filter((item): item is { code: string; name: string } => Boolean(item));
}

export async function GET(request: Request) {
  const usuario = await usuarioAtual();
  if (!usuario) return NextResponse.json({ erro: "Faça login para consultar a FIPE." }, { status: 401 });

  const url = new URL(request.url);
  const tipo = url.searchParams.get("tipo") ?? "";
  const recurso = url.searchParams.get("recurso") ?? "";
  const marca = url.searchParams.get("marca") ?? "";
  const modelo = url.searchParams.get("modelo") ?? "";
  const ano = url.searchParams.get("ano") ?? "";
  if (!TIPOS.has(tipo)) return NextResponse.json({ erro: "Tipo FIPE inválido." }, { status: 400 });
  if (marca && !/^\d+$/.test(marca)) return NextResponse.json({ erro: "Marca inválida." }, { status: 400 });
  if (modelo && !/^\d+$/.test(modelo)) return NextResponse.json({ erro: "Modelo inválido." }, { status: 400 });
  if (ano && !/^\d+(-\d+)?$/.test(ano)) return NextResponse.json({ erro: "Ano inválido." }, { status: 400 });

  let caminho = "";
  if (recurso === "brands") caminho = `/${tipo}/brands`;
  else if (recurso === "models" && marca) caminho = `/${tipo}/brands/${marca}/models`;
  else if (recurso === "years" && marca && modelo) caminho = `/${tipo}/brands/${marca}/models/${modelo}/years`;
  else if (recurso === "price" && marca && modelo && ano) caminho = `/${tipo}/brands/${marca}/models/${modelo}/years/${ano}`;
  else return NextResponse.json({ erro: "Consulta FIPE incompleta." }, { status: 400 });

  // Se a mesma consulta já veio faz menos de 10 min, não chamo a FIPE de novo.
  const agora = Date.now();
  const guardado = cache.get(caminho);
  let corpo = guardado && guardado.expira > agora ? guardado.corpo : null;
  if (!corpo) {
    try {
      const resposta = await fetch(`https://fipe.parallelum.com.br/api/v2${caminho}`, {
        headers: { accept: "application/json" },
        cache: "no-store",
      });
      if (!resposta.ok) {
        return NextResponse.json(
          { erro: "A FIPE limitou ou recusou a consulta. Digite marca, modelo, ano e valor à mão." },
          { status: 502 },
        );
      }
      corpo = await resposta.json();
      cache.set(caminho, { expira: agora + 10 * 60 * 1000, corpo });
    } catch {
      return NextResponse.json(
        { erro: "Não foi possível falar com a FIPE agora. Digite os dados à mão." },
        { status: 502 },
      );
    }
  }

  if (recurso === "price" && corpo && typeof corpo === "object") {
    const dados = corpo as { price?: string; brand?: string; model?: string; modelYear?: number };
    const valor = typeof dados.price === "string" ? parseReais(dados.price) : null;
    if (valor == null) {
      return NextResponse.json({ erro: "A FIPE não devolveu um preço legível. Digite o valor à mão." }, { status: 502 });
    }
    return NextResponse.json({
      marca: dados.brand ?? "",
      modelo: dados.model ?? "",
      ano: typeof dados.modelYear === "number" ? dados.modelYear : null,
      valor_centavos: valor,
    });
  }

  return NextResponse.json({ opcoes: listaDe(corpo) });
}
