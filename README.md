# Calculadora de Partilha – Inventário (Web App)

App para cálculo de partilha de bens em inventário, com motor de regras jurídicas baseado no Código Civil (Lei 10.406/2002), CPC (Lei 13.105/2015), Lei 11.441/2007, Resolução 35 do CNJ, e Tema 809 do STF (equiparação do companheiro).

## Executar

1) Requisitos: Node.js 18+ e npm
2) Instalar dependências:
```
npm install
```
3) Rodar em desenvolvimento:
```
npm run dev
```
4) Build e preview:
```
npm run build
npm run preview
```

## Funcionalidades

- Configuração do cenário (data do óbito, regime de bens, testamento, ITCMD).
- Cadastro de herdeiros por níveis, com representação (estirpe).
- Cadastro de bens (comuns vs. particulares), dívidas, custas e colação.
- Cálculo de meação vs. herança, vocação hereditária, concorrência do cônjuge, reserva mínima de 1/4 (art. 1.832), colação.
- Quadro-resumo, esboço de partilha e árvore genealógica simples.

## Base Legal (triéptico normativo)

- CC/2002 (Lei 10.406/2002): art. 1.829 (vocação), arts. 1.851 a 1.856 (representação), art. 1.832 (reserva de 1/4), arts. 1.639 a 1.688 (regimes), arts. 2.002 a 2.012 (colação).
- CPC/2015 (Lei 13.105/2015): arts. 611, 653, 664 e 665.
- Lei 11.441/2007; Resolução 35 do CNJ.
- ITCMD: CF, art. 155, I e leis estaduais (ex.: Lei 10.705/00 – SP).
- Tema 809 do STF: equipara o companheiro ao cônjuge.

## Observações de Implementação

- Comunhão parcial: por padrão, este app considera concorrência do cônjuge com descendentes mesmo sem bens particulares, para refletir o exemplo fornecido. Isso é configurável em “Concorrência do cônjuge na comunhão parcial sem bens particulares”.
- Representação: filhos pré-mortos podem ser representados por netos, rateio por estirpe.
- Colação: cálculo simplificado – usa base colacionável para percentuais e compensa as doações nos quinhões.

## Testes
```
npm test
```

