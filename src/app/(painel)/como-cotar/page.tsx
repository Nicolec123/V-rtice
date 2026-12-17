// Guia de como cotar. O botão de começar uma negociação fica no topo, do lado do título.
import Link from "next/link";
import { TituloPagina } from "@/shared/ui/TituloPagina";

const PASSOS = [
  { titulo: "Abra uma negociação", texto: "Nome, celular, e-mail, placa e o estado onde o carro circula. A regional sai desse estado." },
  { titulo: "Traga o veículo da FIPE", texto: "Carregue as marcas ou digite à mão se a consulta pública recusar. O valor também pode ser digitado." },
  { titulo: "Compare os planos", texto: "Essencial e Principal no carro nacional. Importado e caminhonete mostram só o Principal. Moto mostra Motocicleta." },
  { titulo: "Ajuste sem mexer na tabela", texto: "Adicional soma na mensalidade. Cupom de 5, 10 ou 15% só na mensalidade. A adesão pode ser combinada." },
  { titulo: "Gere a cotação", texto: "Ela ganha número e congela. Se a tabela mudar amanhã, esta proposta continua igual. A validade é de 7 dias." },
  { titulo: "Mande e acompanhe", texto: "O link abre no celular, sem login. No funil, a negociação anda até a venda ou a perda — perda pede o motivo." },
];

export default function ComoCotar() {
  return (
    <div>
      <TituloPagina
        olho="Guia"
        titulo="Como cotar"
        subtitulo="A mesa foi pensada para quem está no telefone: primeiro o cliente, depois o preço, por último o link."
        acao={<Link className="btn btn-primary" href="/negociacoes/nova">Começar uma negociação</Link>}
      />
      <ol className="grade" style={{ padding: 0, listStyle: "none", counterReset: "passo" }}>
        {PASSOS.map((passo, indice) => (
          <li key={passo.titulo} className="cartao" style={{ padding: "0.9rem 1rem" }}>
            <p className="ajuda" style={{ margin: 0 }}>0{indice + 1}</p>
            <h2 style={{ margin: "0.15rem 0" }}>{passo.titulo}</h2>
            <p style={{ margin: 0 }}>{passo.texto}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
