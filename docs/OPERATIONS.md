# Publicação e operação

Quem publica é o **Workers Builds**, da Cloudflare. O CI só testa. O repositório é
público: nada de segredo, token nem identificador de conta aqui, em PRs ou em
issues.

## Ambientes

Cada ambiente é um Worker próprio, feito do mesmo código:

| | Homologação | Produção |
| --- | --- | --- |
| Worker | `derivada-institucional-staging` | `derivada-institucional` |
| Endereço | `https://staging.derivadaengenharia.com` | nenhum: o `www` continua no WordPress |
| Branch de produção, no painel | `development` | `main` |
| Builds de prévia, no painel | desligados | desligados |
| Build | `npm run build:staging` | `npm run build` |
| Deploy | `npx cf deploy --prebuilt` | `npx cf deploy --prebuilt` |
| Buscadores | bloqueados em toda resposta (`X-Robots-Tag`) | liberados |

O nome do Worker, por ambiente, está em
[`cloudflare.config.ts`](../cloudflare.config.ts). O Worker de produção só recebe
rota no `www` na virada. Até lá ele não tem endereço, nem no `workers.dev`, e não
precisa estar ligado ao repositório.

**Por que dois Workers, e não um Preview como no site da WizeCode:** um Preview
responde em `<nome>.<domínio>`. Para ele atender em
`staging.derivadaengenharia.com`, a Cloudflare criaria o curinga
`*.derivadaengenharia.com` no DNS em que o WordPress está.

### O que impede publicar errado

- **Outra branch:** os builds de prévia ficam desligados. Se alguém os ligar,
  `site/integrations/publish-check.ts` interrompe o build de qualquer branch que
  não seja a do ambiente, e nada é publicado.
- **Ambiente trocado:** a mesma trava recusa o build de produção na `development`
  e o de homologação na `main`.
- **Código quebrado:** o Workers Builds **não espera o CI**. A proteção é o merge:
  a `development` e a `main` só devem aceitar PR com os checks verdes
  ([`TESTING.md`](TESTING.md#ci)).

O CI confere a trava de branch e simula a publicação dos dois ambientes.

## Configuração na Cloudflare

Feita uma vez, à mão, por quem administra a conta. O domínio e o Worker precisam
estar na **mesma conta**.

1. Em Workers & Pages, crie o Worker `derivada-institucional-staging` a partir
   deste repositório, com a branch, os comandos e os builds de prévia da tabela
   acima. O Node vem do `.nvmrc`. Não há variável nem segredo.
2. Confira que o primeiro build publicou.
3. Confira que o DNS não tem registro para `staging`. Depois, no Worker, adicione o
   domínio personalizado `staging.derivadaengenharia.com`, só para produção (não
   para Previews). A Cloudflare cria o registro e o certificado.
4. Crie uma regra de configuração na zona, só para esse endereço, que desligue o
   Rocket Loader e a ofuscação de e-mail. Os dois alteram o HTML publicado.
5. Confira a publicação, como abaixo.

O domínio fica fora do `cloudflare.config.ts` de propósito: com ele no arquivo, cada
deploy automático substituiria, sem perguntar, um registro de DNS que já existisse.
O deploy não remove o domínio cadastrado no painel.

## Conferir depois de publicar

No commit que foi publicado:

```bash
npm run check:staging
```

Ele faz o build e compara com o endereço real: cada página e arquivo, os
redirecionamentos e o bloqueio de buscadores em toda resposta. Só lê.

O `www` precisa continuar no WordPress. Este comando deve imprimir um número maior
que zero:

```bash
curl -s https://www.derivadaengenharia.com/ | grep -o wp-content | wc -l
```

## Voltar uma versão

1. **Rápido:** no Worker, em Deployments, escolha a versão anterior e **Rollback**.
2. **Definitivo:** reverta a mudança por PR na `development`. Sem isso, o próximo
   merge publica o problema de novo.
3. Rode `npm run check:staging` no commit da versão que ficou no ar.

Nada disso afeta o `www`.
