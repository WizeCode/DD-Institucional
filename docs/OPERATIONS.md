# Publicação e operação

Quem publica é o **Workers Builds**, da Cloudflare. O CI só testa. O repositório é
público: nada de segredo, token nem identificador de conta aqui, em PRs ou em
issues.

## Ambientes

Há um Worker só, `derivada-institucional`. A homologação é um
[Preview](https://developers.cloudflare.com/workers/previews/) dele, como no site da
WizeCode:

| | Homologação | Produção |
| --- | --- | --- |
| Endereço | `https://staging.site.derivadaengenharia.com` | nenhum: o `www` continua no WordPress |
| Quando | push na `development` | push na `main` |
| No painel | builds de prévia (Previews Base) | configuração de produção |
| Buscadores | bloqueados em toda resposta (`X-Robots-Tag`) | liberados |

Comandos da homologação, build e deploy:

```bash
[ "$WORKERS_CI_BRANCH" != development ] || npm run build:preview
```

```bash
[ "$WORKERS_CI_BRANCH" != development ] || npx cf previews deploy --prebuilt --preview-name staging
```

Comandos da produção, build e deploy:

```bash
npm run build
```

```bash
npx cf deploy --prebuilt
```

O Worker de produção só recebe rota no `www` na virada. Até lá ele não tem endereço,
nem no `workers.dev`.

Um Preview responde em `<nome>.<domínio ligado aos Previews>`. O domínio é
`site.derivadaengenharia.com`, usado só para isso: a Cloudflare cria o curinga
`*.site.derivadaengenharia.com`, que não alcança o `www` nem a raiz.

A Cloudflare bloqueia buscadores nos Previews do `workers.dev`, mas **não** nos de
domínio próprio. Quem bloqueia aqui é `site/integrations/edge-rules.ts` e, na rota do
formulário, que é gerada por código, `site/lib/server/form-endpoint.ts`.

### O que impede publicar errado

- **Outra branch:** os builds de prévia valem para todas as branches. A trava fica no
  próprio comando: fora da `development`, ele termina com sucesso sem publicar.
  **Não a remova.** Sem ela, `site/integrations/publish-check.ts` ainda interrompe o
  build, mas não segura quem altere esse arquivo na própria branch.
  O Workers Builds cria sozinho um Preview vazio com o nome da branch, como
  `development`; ele não publica nada.
- **Ambiente trocado:** o `cf` recusa publicar um build de Preview em produção, e o
  contrário. O `publish-check.ts` recusa o build de produção na `development` e o de
  Preview na `main`.
- **Fork:** a trava compara só o nome da branch, e um fork pode ter uma chamada
  `development`. A documentação do Workers Builds não diz se um PR de fork gera
  build. **Teste pendente:** abrir um PR assim e ver que nenhum build aparece.
- **Código quebrado:** o Workers Builds **não espera o CI**. A proteção é o merge:
  a `development` e a `main` só devem aceitar PR com os checks verdes
  ([`TESTING.md`](TESTING.md#ci)).

O CI simula a publicação de produção e confere que ela recusa o Preview e que o
`publish-check.ts` recusa as outras branches.

## Configuração na Cloudflare

Feita uma vez, à mão, por quem administra a conta. O domínio e o Worker precisam
estar na **mesma conta**.

1. Crie o Worker `derivada-institucional` e ligue-o a este repositório, com `main`
   como branch de produção, os builds de prévia **ligados** e os comandos acima.
   O Node vem do `.nvmrc`. A configuração do formulário está em
   [`FORMS.md`](FORMS.md); sem os segredos dela, o deploy da
   produção é recusado.
   Enquanto a `main` não tiver o site, o build dela **falha, e é o esperado**: a
   homologação não depende dele.
2. Desligue o `workers.dev` nas duas chaves, a de produção e a de Preview. O
   `cloudflare.config.ts` só as desliga quando a produção publicar pela primeira vez.
   Não ligue rota nem domínio de produção.
3. Confira que o DNS não tem registro para `site` nem `*.site`. Depois, no Worker,
   adicione o domínio `site.derivadaengenharia.com` **só para Preview**. A Cloudflare
   cria o curinga e o certificado, que pode demorar. Ela recusa o domínio (erro
   100124) enquanto o Worker não tiver um deploy de produção, mesmo que já tenha um
   Preview. Por isso a produção tem hoje uma versão provisória, que só responde 404
   com `noindex` e não tem endereço público. O primeiro deploy da `main` a substitui.
4. Crie uma regra de configuração na zona, só para
   `staging.site.derivadaengenharia.com`, que desligue o Rocket Loader e a ofuscação
   de e-mail. Os dois alteram o HTML publicado.
5. Faça um push na `development` e confira a publicação, como abaixo.

O domínio fica fora do `cloudflare.config.ts` de propósito: com ele no arquivo, cada
deploy automático substituiria, sem perguntar, um registro de DNS que já existisse.
O deploy não remove o domínio cadastrado no painel.

## Domínio sem `www`: regra para a virada

**Ainda não foi aplicada.** Hoje quem leva `derivadaengenharia.com` ao `www` é o
WordPress. A regra abaixo assume esse papel e precisa estar ativa **antes** de o
WordPress ser desligado. Ela pode entrar antes da virada: o resultado é o mesmo de
hoje.

No painel da zona, em **Rules** → **Redirect Rules**, crie uma *Single Redirect*:

| Campo | Valor |
| --- | --- |
| Nome | `Raiz para www` |
| Condição | *Wildcard pattern* |
| Request URL | `http*://derivadaengenharia.com/*` |
| Target URL | `https://www.derivadaengenharia.com/${2}` |
| Status code | `301` |
| Preserve query string | ligado |

O `${2}` é o caminho: o `${1}` é o `*` de `http*`. O registro de DNS da raiz precisa
continuar existindo, com o proxy ligado, senão a regra não é executada.

Também é o WordPress que leva `http://www` para `https://`. Na virada, confira se
**Always Use HTTPS** está ligado na zona; sem ele, o Worker responderia em `http`.

Para conferir, os dois primeiros devem responder 301 para
`https://www.derivadaengenharia.com/solucoes/automacao?origem=teste`, e o terceiro,
um redirecionamento permanente para o mesmo endereço:

```bash
curl -sI "https://derivadaengenharia.com/solucoes/automacao?origem=teste"
curl -sI "http://derivadaengenharia.com/solucoes/automacao?origem=teste"
curl -sI "http://www.derivadaengenharia.com/solucoes/automacao?origem=teste"
```

Enquanto o `www` estiver no WordPress, ele ainda acrescenta a barra final depois.

## Robôs de IA

O `robots.txt` permite todos, de busca e de treinamento; a lista está em
`site/data/robots.data.ts`. Duas opções da zona podem contrariá-lo, em **Security** →
**Settings** → **AI Crawler and Agent access policies**: bloquear os robôs, ou inserir
regras próprias antes das nossas (*Bot Preference Sync*). As três políticas precisam
ficar em **Allow**. O `check:staging` acusa se a Cloudflare alterar o arquivo.

## Conferir depois de publicar

No commit que foi publicado:

```bash
npm run check:staging
```

Ele faz o build e compara com o endereço real: cada página e arquivo, os
redirecionamentos e o bloqueio de buscadores em cada uma dessas respostas. Os
arquivos de `/_astro/` ficam de fora: o nome deles muda com o conteúdo, e as páginas
que os citam são comparadas. Só lê: da rota do formulário, confere que ela responde e
não é indexada, sem enviar nada. Atrás de um proxy, rode com
`NODE_USE_ENV_PROXY=1`.

O `www` precisa continuar no WordPress. Este comando deve imprimir um número maior
que zero:

```bash
curl -s https://www.derivadaengenharia.com/ | grep -o wp-content | wc -l
```

## Voltar uma versão

**Homologação:** reverta a mudança por PR na `development`. O merge publica a versão
revertida. O Rollback do painel não serve: ele age sobre a produção, e um Preview
sempre mostra a última publicação dele.

**Produção**, quando tiver endereço:

1. **Rápido:** no Worker, em Deployments, escolha a versão anterior e **Rollback**.
2. **Definitivo:** reverta a mudança por PR, até a `main`. Sem isso, o próximo merge
   publica o problema de novo.

Hoje, nada disso afeta o `www`.
