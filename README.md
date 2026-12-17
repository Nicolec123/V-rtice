# Vértice Proteção

Sistema de negociação de proteção veicular: o vendedor cadastra o cliente e o veículo, vê os planos com o preço da tabela vigente e gera uma proposta que não muda mais.

A marca é fictícia. O produto é proteção veicular, não seguro: a proposta deixa isso explícito.

O app publicado está em https://v-rtice-production.up.railway.app. O passo a passo com as telas está em [MANUAL.md](MANUAL.md).

## Como rodar

É preciso Node.js 22.

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Na primeira visita o arquivo `data/vertice.db` é criado e as tabelas do `dados.json` são carregadas. Não há chave de API.

```bash
npm run test:casos
npm run build
npm start
```

## Acessos de teste

| Papel | E-mail | Senha |
|---|---|---|
| Administração | admin@vertice.test | vertice-admin |
| Vendas | vendas@vertice.test | vertice-vendas |

Quem vende cota e anda o funil. Quem administra também edita regionais, bases, serviços, adicionais, planos, tabelas e usuários. Sem login, a única tela aberta é a proposta (`/p/...`).

## O que o sistema faz

1. Nova negociação: cliente, placa, veículo, valor FIPE e estado de circulação.
2. A regional sai do estado. A base do vendedor precisa atender essa regional.
3. A tabela é a vigente na data da cotação. Dá para cotar com data antiga (o Sudeste mudou em 30/09/2026).
4. Planos lado a lado, com mensalidade, adesão, participação e serviços.
5. Adicional soma na mensalidade. Cupom de 5, 10 ou 15% só na mensalidade, com meio centavo para cima. A adesão pode ser combinada.
6. Gerar a cotação grava um retrato numerado, válido por 7 dias. Veículo fora da tabela também é gravado, com o motivo.
7. A proposta abre sem login e no celular. O funil vai de novo lead até venda ou perda.

A consulta FIPE usa a API pública `fipe.parallelum.com.br` e também aceita valor digitado.

## Decisões

- Dinheiro em centavos, inteiro, no motor em `src/lib/cotacao/engine.ts`.
- A lista de veículos fica importada. O que a operação mexe todo dia (preço, vigência, composição, pessoas) tem tela.
- Cotações antigas não são recalculadas quando a tabela muda.
- O banco local é SQLite (`better-sqlite3`), sem chave no código. A stack da vaga cita Supabase; aqui o avaliador cota assim que abre, sem criar projeto nem colar segredo. O esquema está nas tabelas criadas em `src/lib/db.ts`.
- A equipe comercial vê o mesmo funil. A configuração é só da administração.

## IA usada

O teste pede commits com o Claude ou o Codex como autor ou coautor. Este projeto foi feito com o Cursor (Grok). Os commits trazem esse coautor. Não há commit do Claude nem do Codex.

## Manual

O passo a passo de quem vende está em [MANUAL.md](MANUAL.md) e também na tela **Como cotar**, depois do login.
