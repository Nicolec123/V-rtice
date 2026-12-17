# Como cotar na Vértice

A Vértice é uma associação de proteção veicular. A proposta não é um seguro: a cobertura depende da adesão e da aceitação da associação. O texto da proposta deixa isso explícito.

Quem vende entra, cadastra o cliente e o veículo, compara os planos e gera uma proposta numerada. O link abre no celular, sem login. Se a tabela mudar depois, a proposta já gerada continua com os mesmos números.

## Acessos

| Papel | E-mail | Senha |
|---|---|---|
| Administração | admin@vertice.test | vertice-admin |
| Vendas | vendas@vertice.test | vertice-vendas |

Vendas cota e anda o funil. Administração também edita regionais, bases, serviços, adicionais, planos, tabelas e usuários.

## 1. Abrir a negociação

Entre e clique em **Nova negociação**. A barra tem três passos: Cliente, Veículo, Onde e quando. O próximo passo só abre depois de **Continuar**.

No cliente, preencha nome, celular e e-mail. No veículo, placa, tipo, marca, modelo, ano e valor FIPE. No último passo, o estado onde o veículo circula. A regional sai desse estado. A base de quem vende já vem escolhida; a administração pode trocar a base.

**Criar negociação** abre a mesa. A proposta ainda não foi gerada.

## 2. Trazer o veículo

No passo do veículo, o bloco **Buscar na FIPE** lista marca, modelo e ano da tabela pública. Ao escolher o ano, o valor preenche sozinho.

Se a consulta recusar, digite marca, modelo, ano e valor nos campos de baixo. O valor aceita o formato `77.829,00`.

A data da cotação fica no passo **Onde e quando**, começa em hoje (horário de São Paulo) e pode ser alterada. Isso importa quando a tabela mudou: no Sudeste, a tabela antiga vale até 29/09/2026 e a nova começa em 30/09/2026.

## 3. Comparar os planos

Na negociação aberta, a mesa segue em quatro passos. Cliente, veículo e data podem ser revistos. O preço aparece no passo **Plano e proposta**.

A mesa mostra só os planos que a tabela oferece para aquele veículo e aquela regional.

- Carro nacional: Essencial e Principal.
- Importado e caminhonete especial: só o Principal.
- Moto: Motocicleta.
- Van e caminhão não têm faixa de preço hoje. A cotação grava o motivo e a proposta explica que não há plano.

Escolha um plano. Dá para:

- marcar adicional (soma na mensalidade daquele plano);
- aplicar cupom de 5%, 10% ou 15% (só na mensalidade final, com meio centavo para cima);
- combinar outra adesão. Em branco, vale a adesão da tabela.

A participação em evento vem da faixa: valor fixo ou percentual da FIPE. Ela não entra na mensalidade.

## 4. Gerar e mandar

Clique em **Gerar cotação**. O sistema grava um retrato com número (por exemplo `000001`) e validade de 7 dias a partir da data da cotação.

**Abrir proposta** mostra a página pública. O link pode ir no WhatsApp. A página tem botão de imprimir e não pede login.

No carro nacional a proposta mostra os dois planos, com **Escolhido** no que foi marcado. Exemplo: Hyundai Creta Attitude 1.6 16V Flex Aut., FIPE R$ 77.829,00, circulando em São Paulo, cotado em 15/12/2026 na base Ligados Internos, plano Principal: adesão R$ 249,99, participação R$ 5.448,03, Essencial R$ 275,05 e Principal R$ 329,05. Válida até 22/12/2026.

## 5. Andar no funil

Ao gerar, a negociação sai de **Novo lead** e vai para **Cotação**.

**Marcar como enviada** leva para **Em negociação**. **Marcar venda** fecha. **Marcar perdida** pede o motivo. O funil, em **Funil**, mostra as colunas e permite mover também por lá.

## 6. Conferir e configurar

Quem administra abre **Conferência**. Os 10 casos oficiais rodam na tabela que está no banco. Com o pacote original, os 10 batem ao centavo.

**Configuração** edita regionais, bases, serviços, adicionais, a composição de cada plano por regional e as tabelas (vigência, adesão padrão, teto e faixas). Uma tabela nova pode copiar outra. **Restaurar tabelas originais** devolve o pacote do `dados.json`. Cotações já geradas não são recalculadas.

## O que não muda

- Dinheiro em centavos, sem arredondar para fora da regra do meio centavo.
- Veículo fora da lista, ano abaixo do mínimo, valor acima do teto ou sem faixa não recebe um preço inventado. A proposta guarda o motivo.
- Adicional desconhecido é ignorado. Adicionais que se excluem impedem a cotação.
- Sem estado, a cotação só segue se a base atender exatamente uma regional.
