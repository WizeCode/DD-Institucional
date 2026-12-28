# Derivada Engenharia: site institucional

Site público da **Derivada Engenharia**, em Astro, feito para o Cloudflare
Workers. Substitui o site em WordPress com a mesma aparência e o mesmo texto.
Mantido pela WizeCode.

## Como rodar localmente

Requisitos: a versão do Node em [`.nvmrc`](.nvmrc) e npm. Não é preciso conta na
Cloudflare nem segredo.

```bash
npm ci
```

```bash
npm run dev
```

O site fica em [http://localhost:4321](http://localhost:4321).

Para ver o build como a Cloudflare o serve, com os redirecionamentos e a página
404 (o `dev` não os aplica):

```bash
npm run build
```

```bash
npm run preview
```

Para rodar os testes, instale o navegador uma vez:

```bash
npx playwright install chromium
```

```bash
npm run test:e2e
```

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | build de produção |
| `npm run build:preview` | build da homologação, fora dos buscadores |
| `npm run check:staging` | confere se a homologação está com o build deste commit |
| `npm run preview` | serve o último build no mesmo motor da Cloudflare |
| `npm run typecheck` | tipos do site, da suíte e de `lib/` |
| `npm run lint` | ESLint, inclusive em `.astro` |
| `npm run format` | Prettier (`format:check` só confere) |
| `npm run test:e2e` | suíte Playwright ([`docs/TESTING.md`](docs/TESTING.md)) |

## Publicação

Cada merge na `development` publica `https://staging.site.derivadaengenharia.com`, um
Preview do Worker, pelo Workers Builds, da Cloudflare. Cada merge na `main` publica
`https://www.derivadaengenharia.com`. Configuração e volta de versão em
[`docs/OPERATIONS.md`](docs/OPERATIONS.md).

## Documentação

- [`AGENTS.md`](AGENTS.md): regras de trabalho, em resumo.
- [`docs/CONVENTIONS.md`](docs/CONVENTIONS.md): as mesmas regras com o porquê, e
  o fluxo de branches.
- [`docs/TESTING.md`](docs/TESTING.md): testes, textos de referência, diferenças
  propositais e CI.
- [`docs/FORMS.md`](docs/FORMS.md): formulário de orçamento, entrega e
  configuração.
- [`docs/GTM.md`](docs/GTM.md): eventos do site e configuração das tags, para quem
  administra o GTM.
- [`docs/OPERATIONS.md`](docs/OPERATIONS.md): ambientes, publicação e volta de
  versão.
- [`CONTEXT.md`](CONTEXT.md): vocabulário do projeto.
- [`docs/adr/`](docs/adr): decisões de arquitetura.

O repositório é público: nunca commite segredo nem dado de Lead.
