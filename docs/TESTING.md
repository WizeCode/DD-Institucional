# Testes e CI

Há **um só ponto de teste**: o site rodando, visto por HTTP e pelo navegador. Não
há teste unitário do site; a exceção é a trava de envio, que é da própria suíte
(`guard.spec.ts`). A suíte faz o build de produção e o de homologação, sobe os
dois no mesmo motor da Cloudflare (`workerd`) e os visita. Os testes usam o de
produção; só o bloqueio de buscadores (`indexing.spec.ts`) e o GTM desligado na
homologação (`consent.spec.ts`) usam os dois; os do formulário (`route.spec.ts`)
usam os dois e cópias do de produção com a configuração errada. Nenhum teste chama terceiros: o navegador só
alcança o próprio site.

## Como rodar

```bash
npx playwright install chromium
```

```bash
npm run test:e2e
```

| Comando | O que faz |
| --- | --- |
| `npm run test:e2e` | tudo |
| `npm run test:e2e:pages` | rotas, textos, metadados, redirecionamento e 404 |
| `npm run test:e2e:forms` | rota, entrega, backup, validação, Turnstile, logs, o evento de Lead e as medidas do formulário |
| `npm run test:e2e:interaction` | menus, rodapé, teclado, Avaliações, aviso de cookies, a ordem do consentimento e os cliques no WhatsApp |
| `npm run test:e2e -- -- --headed` | o que vem depois do segundo `--` vai para o Playwright |
| `npm run e2e:site` | só o site, para repetir testes sem novo build |

Com o `e2e:site` aberto, a suíte o reaproveita **sem refazer o build**. Depois de
mudar o código, reinicie-o.

`E2E_BASE_URL` aponta a suíte para outro endereço, `E2E_WORKERS` muda o paralelismo
e `E2E_SKIP_BUILD=1` usa os últimos builds feitos pela suíte. O relatório fica em
`playwright-report/`. Em outro endereço, o bloqueio de buscadores não é testado pela
suíte: use `npm run check:staging` ([`OPERATIONS.md`](OPERATIONS.md)).

## Onde fica cada coisa

```
e2e/
  tests/pages/         um arquivo por página
  tests/forms/         o formulário de orçamento
  tests/interaction/   um arquivo por parte interativa
  support/             checkPage() e a comparação de texto
  contract/            o tipo das diferenças declaradas e as que vários testes usam
  snapshots/text/      textos de referência
  site/, scripts/      sobem o site e os destinos simulados, chamam o Playwright e conferem o publicado
```

## Textos de referência

`e2e/snapshots/text/` guarda o texto das oito páginas do site em WordPress, lido
em dezembro de 2026 das páginas públicas: o `innerText` do conteúdo principal numa
janela de 1440 px, uma linha por bloco. O cabeçalho e o rodapé eram iguais nas oito
páginas e ficam em `header.txt` e `footer.txt`. Não há dado de Lead.

São a fonte da verdade. **Nunca os edite para um teste passar**: se o site novo
difere de propósito, declare a diferença; se difere sem querer, corrija o site.

### Quais páginas já são comparadas

| Página | Referência | Comparada |
| --- | --- | --- |
| `/politica-de-privacidade` | `politica-de-privacidade` | sim |
| cabeçalho e rodapé | `header`, `footer` | sim |
| `/` | `home` | sim |
| `/solucoes/climatizacao` | `solucoes-climatizacao` | sim |
| `/solucoes/seguranca` | `solucoes-seguranca` | sim |
| `/solucoes/automacao` | `solucoes-automacao` | sim |
| `/solucoes/energia-solar` | `solucoes-energia-solar` | sim |
| `/solucoes/quadro-eletrico` | `solucoes-quadro-eletrico` | sim |
| `/solucoes/instalacao-eletrica` | `solucoes-instalacao-eletrica` | sim |

As seis Soluções saem de uma única estrutura e são conferidas por um único arquivo,
`solutions.spec.ts`.

### Como ligar a comparação de uma página

Crie **um arquivo novo** em `e2e/tests/pages/`, sem mexer nos outros:

```ts
// e2e/tests/pages/<pagina>.spec.ts
import { checkPage } from "../../support/check-page"

checkPage({
    path: "/solucoes/<slug>",
    reference: "solucoes-<slug>",
    title: "<título da página atual>",
    description: "<descrição da página atual>",
    heading: "<título principal>",
})
```

`checkPage()` cobre a resposta 200, o conteúdo sem JavaScript, o texto palavra por
palavra, o título, a descrição, o endereço canônico, os dados de compartilhamento, a
permissão aos buscadores e o redirecionamento da barra final.

Uma página nova também entra em `site/data/sitemap.data.ts` e nas listas de
`search.spec.ts` (sitemap) e `structured-data.spec.ts` (dados estruturados).

## Diferenças propositais

O que o site novo faz diferente é declarado **no teste que o confere**, com o
motivo, o valor antigo e o novo (em `e2e/contract/`, se vários testes a usam):

```ts
const contactAnchor: Difference = {
    reason: "Por que mudou, e onde foi decidido (#2).",
    before: "#contato",
    after: "/#contato",
}
```

Para texto, passe a lista em `textDifferences` do `checkPage()`. Uma diferença cujo
`before` não está na referência faz o teste falhar, então não sobra declaração
velha. A suíte imprime no fim todas as que usou.

As que não são texto nem destino de link, e por isso não aparecem nessa lista:

| Diferença | Motivo |
| --- | --- |
| O sitemap é um arquivo só, `/sitemap.xml`, sem datas; os cinco endereços antigos levam a ele | não há mais o plugin que o dividia em dois, e as datas eram do WordPress (#11) |
| `/energia-solar` e `/quadro-eletrico` levam à Solução de mesmo nome | o WordPress os levava a Segurança e a Instalação Elétrica (#11) |
| O `robots.txt` cita os robôs de IA e não cita `/wp-admin/` | permissão explícita pedida na spec (#1); o painel não existe mais |
| Nos dados estruturados, a descrição da página e a da empresa são a do site, o logotipo tem endereço e os itens apontam uns para os outros | o WordPress usava o começo do texto da página, repetia o nome como descrição e deixava o logotipo vazio (#11) |
| Saem as etiquetas do WordPress: feed, oEmbed, versão e a que desligava a caixa de busca do Google | descrevem recursos que o site novo não tem (#11) |
| Na Política de Privacidade, o título é `h1` e as seções são `h2` | a página não tinha `h1`; a aparência é a mesma |
| O foco do teclado é visível | o tema do WordPress o escondia |
| O logo do rodapé leva ao início e tem texto alternativo | era uma imagem sem link nem descrição |
| `Esc` fecha o submenu de SOLUÇÕES | não havia como fechá-lo pelo teclado |
| Na home, as seis Avaliações aparecem de uma vez no celular | o site antigo mostrava três e um botão "Carregue mais" |
| As Avaliações não mostram há quanto tempo foram escritas ("1 ano atrás") | um script de terceiros calculava; o texto de referência não o tem, e fixo ele envelheceria |
| Sem JavaScript, as Avaliações longas aparecem inteiras | o site antigo não mostrava nenhuma |
| Em Climatização, os cartões de Benefícios são 11 px mais estreitos no computador e 32 px no celular, e o fundo do Portfólio tem o degradê das outras | só essa página fugia do padrão das outras cinco, que saem da mesma estrutura (#5) |
| No menu do celular, o link de uma seção da própria página leva até ela | o foco voltava ao botão do menu e a página subia ao topo |
| A foto da equipe tem texto alternativo | era um fundo sem descrição |
| O aviso de cookies é um cartão claro, só com Aceitar e Negar, no mesmo destaque | os dois botões foram decididos na spec (#1) e o visual, pelo Pedro (#6); o do WordPress era preto, destacava Aceitar e tinha categorias |
| Fontes e imagens vêm do próprio site | o único pedido a terceiros antes do consentimento é o do Turnstile, quando o visitante chega perto do formulário (#7) |
| O telefone não tem escolha de país | só aceita números brasileiros (#7) |
| O formulário tem mensagens próprias de confirmação, falha e verificação de segurança | a confirmação do WordPress não aparece na página pública, e as outras situações não existiam (#7) |

## Formulário

Os destinos são **sempre simulados**: um servidor local (`e2e/site/stub.mjs`) faz o
papel do n8n e da conferência do Turnstile, e o e-mail de backup vira arquivo. O
widget do Turnstile também é simulado, em `e2e/support/turnstile.ts`. O n8n e o e-mail
reais só são conferidos à mão, na homologação; o Turnstile real, só com as chaves de
produção ([`FORMS.md`](FORMS.md)).

**Nenhum teste envia à produção.** Todo teste que envia começa por
`requireSubmission()`, que falha em endereço não liberado. Além disso, o navegador da
suíte corta qualquer envio a esses endereços. Só o site local é aceito. Outro endereço
precisa ser escrito em `E2E_ALLOW_SUBMIT_HOSTS`, e a produção é recusada mesmo assim.

Os testes que enviam conferem o que chegou aos destinos simulados. Em um endereço
liberado eles são pulados, à vista, porque lá não há o que conferir.

Cada teste usa um nome de visitante só dele, e assim eles rodam em paralelo.

## Consentimento e GTM

O GTM só carrega em `www.derivadaengenharia.com`. Em qualquer outro endereço
(homologação, prévias, máquina local e a própria suíte) ele fica desligado, sem
depender de configuração. Os comandos de consentimento e o aviso funcionam em todos.

Para ligá-lo na homologação, acrescente o endereço dela a `tagManager.hosts`, em
`site/data/site.data.ts`. As visitas de teste passam então a contar para o cliente:
retire o endereço quando terminar.

Os testes de `e2e/tests/interaction/consent.spec.ts` precisam do GTM ligado. Eles
usam `visitByAddress()`, que abre o site **em teste** como se estivesse no
endereço de produção ou no de homologação: o Playwright responde por eles e pelo do
GTM, então nada chega ao WordPress nem ao contêiner real.

Os eventos `generate_lead` (`forms/measurement.spec.ts`) e `whatsapp_click`
(`interaction/whatsapp-clicks.spec.ts`) são lidos direto da camada de dados, com
`recordDataLayer()`, sem GTM. O que cada um significa está em [`GTM.md`](GTM.md),
o guia do cliente. As tags dele dependem desses nomes: mudar um, ou criar uma posição
nova, exige mudar o guia e avisar quem administra o GTM.

## CI

O workflow [`site.yml`](../.github/workflows/site.yml) roda em **todo PR** e em cada
push na `development`. Não usa segredos e não publica nada: quem publica é o
Workers Builds, sem esperar o CI ([`OPERATIONS.md`](OPERATIONS.md)). São dois
checks, que rodam em paralelo:

| Nome exato do check | O que confere |
| --- | --- |
| `Tipos e lint` | `typecheck`, `lint` sem avisos e `format:check` |
| `Build e testes` | build dos dois ambientes, publicação simulada da produção, as travas de publicação e a suíte inteira |

Para que nenhum PR entre sem eles, os dois nomes precisam ser marcados como
obrigatórios nas regras da `development` **e** da `main` (GitHub → Settings →
Rules). Na `development`, o merge permitido é o **squash**; na `main`, o **merge
normal**. Renomear um job trava todos os merges até a regra ser atualizada: mude o
workflow, esta tabela e a regra juntos.

Quando `Build e testes` falha, o relatório fica no artefato `relatorio-dos-testes`,
por sete dias.
