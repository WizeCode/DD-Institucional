# AGENTS.md

Regras de trabalho neste repositório. Valem para qualquer agente de IA.
Elas são o resumo imperativo de `docs/CONVENTIONS.md`; leia o documento completo
quando precisar do **porquê** de uma regra.

## Stack

Astro (páginas estáticas) no Cloudflare Workers · React só onde há interação ·
TypeScript · Tailwind v4 · shadcn/ui · Prettier · ESLint. Suíte Playwright
(`docs/TESTING.md`); não há testes unitários. Valide com `npm run typecheck`,
`npm run lint`, `npm run format:check`, `npm run test:e2e` e o navegador.

## Fidelidade ao site atual

- O texto é **idêntico** ao do site em WordPress, inclusive os erros conhecidos.
  Não corrija português, horário nem promessa.
- A aparência é a mesma. Imagens e fontes são servidas pelo próprio site.
- Diferença proposital é declarada no teste, com o motivo (`docs/TESTING.md`).

## Componentes e conteúdo

- **Conteúdo nunca vive dentro do componente.** Todo texto vai em
  `site/data/*.data.ts`, **inclusive texto curto**. Sem exceção de tamanho.
- **Props de conteúdo são obrigatórias.** Só props de *layout* têm default.
- **Dados são serializáveis:** string, número, array, objeto simples (inclusive a
  imagem importada). **Nunca JSX, markup nem função no `.data.ts`.**
  - Ícone entra por **string**, resolvida pelo registro `lib/icons.ts`.
  - Destaque usa marcador, traduzido por `<RichText>`: `*texto*` vira
    `text-primary`.
- **A página é só composição:** `site/pages/*.astro` importa o `.data.ts`,
  escolhe componentes, injeta props.

## Astro ou React

`.astro` por padrão: sai HTML, sem JavaScript no navegador. React (`.tsx`) só
onde há estado de verdade (hoje, o menu do celular e o formulário), como ilha (`client:*`).
Interação pequena vira HTML nativo, CSS ou um `<script>` no próprio `.astro`.

## Variante ou componente novo

> Se a variação **cabe num `cva()`**, é uma variante. Se **não cabe**, é um
> componente novo.

Use `cva()` + `VariantProps` e componha com `cn()`. **Nunca use `!important`.**

## Onde cada coisa mora

| Pasta | O que entra |
| --- | --- |
| `site/pages/` | rotas |
| `site/layouts/` | o documento comum a toda página |
| `site/data/` | todo o conteúdo |
| `site/components/layout/` | **só o que é global**: cabeçalho, rodapé, menus |
| `site/components/sections/` | blocos de seção concretos |
| `site/components/templates/` | composições de **página inteira** alimentadas por `data` |
| `site/components/forms/` | formulários |
| `site/components/ui/` | primitivos do site em Astro |
| `site/components/seo/` | metadados |
| `site/lib/` | o que liga os formulários às rotas; em `server/`, só o que roda no Worker |
| `site/integrations/` | o que roda no build |
| `site/assets/` | imagens e fontes processadas no build |
| `components/ui/` | primitivos React do shadcn |
| `lib/` | fontes de verdade compartilhadas, validação e adaptadores |
| `public/` | arquivos servidos como estão |
| `e2e/` | suíte e textos de referência |

Pasta que ainda não existe nasce com o primeiro arquivo dela.

## Fornecedores

Fornecedor de infraestrutura **nunca é importado direto** numa página ou
componente: sempre atrás de uma interface que o app define, em `lib/`. O **ESLint
barra** esses imports; não crie exceção.

## Idioma

- **Inglês:** arquivos, componentes, props, variáveis, funções e comentários.
- **pt-BR:** rotas, conteúdo (`*.data.ts`), nomes de teste e documentação, com o
  vocabulário de `CONTEXT.md`.

## Comentários

Curtos. Não comente o óbvio; comente **restrição e motivo**. Use **JSDoc no topo**
de sections, templates e layouts explicando *como usar*.

## Estilo e formatação

Ordem das classes Tailwind é **automática**: rode `npm run format`.

## Git

- `feature/*` e `fix/*` nascem de **`development`** → PR com **squash**.
- `development` → `main`: PR com **merge normal**. **Nunca squash**.
- `hotfix/*` nasce de **`main`** e volta para `main` **e** `development`.
- Versão se marca com **tag**. Não usamos `release/*`.
- **Nunca** `reset --hard` ou `push --force` na `development` nem na `main`.
- Não commite sem o Pedro pedir explicitamente.
- O repositório é público: nenhum segredo, endereço de webhook, identificador de
  planilha ou dado de Lead em código, commit, issue ou PR.

## Agent skills

### Issue tracker

Specs e tickets vivem no GitHub Issues de `WizeCode/DD-Institucional` (repositório público). Ver `docs/agents/issue-tracker.md`.

### Triage labels

Vocabulário padrão: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. Ver `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `CONTEXT.md` e `docs/adr/` na raiz. Ver `docs/agents/domain.md`.
