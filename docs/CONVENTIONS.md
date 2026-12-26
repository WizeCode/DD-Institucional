# Convenções de componentes, páginas e fluxo

> Como estruturamos componentes, páginas e o fluxo de trabalho, e por quê. São as
> convenções do site da WizeCode (`WizeCode/WC-Institucional`), adaptadas a este
> projeto. Leia antes de criar um componente, uma página ou um PR.

## 1. O princípio central

**Componente = esqueleto. Página = conteúdo.** Um componente é uma **função que
você chama**, não um **template que você edita**: ele expõe props, e cada página o
chama com o conteúdo dela.

```astro
---
// ❌ o conteúdo vive dentro do componente
---
<h1>Página Não Encontrada</h1>
```

```astro
---
// ✅ o conteúdo vem de fora
const { title } = Astro.props
---
<h1>{title}</h1>
```

## 2. Conteúdo ou componente?

| Vai para os **dados** | Fica no **componente** |
| --- | --- |
| Títulos, descrições, rótulos | Arranjo, breakpoints, espaçamento |
| Itens de lista | Tipografia e animação |
| Imagens (`src`, `alt`) e `href` | Comportamento |
| Rótulos de campos de formulário | Validação e envio |

Regra de bolso: **se muda quando você usa o componente em outra página, é
conteúdo.**

## 3. Props obrigatórias, sem valor padrão

Props de conteúdo são obrigatórias, sem default nem texto de exemplo. Se uma
página esquecer um conteúdo, o TypeScript acusa no editor, e não o visitante em
produção. Props de **layout** (`variant`) podem ter default.

## 4. Onde o conteúdo mora: `*.data.ts`, sempre

Todo o conteúdo vive em `site/data/`, mesmo um título de uma linha. "Para mudar um
texto do site, mexa no `.data.ts`" só é verdade se for verdade sempre. A página
fica sendo só composição:

```astro
---
import LegalPage from "@/site/components/templates/legal-page.astro"
import { content, metadata } from "@/site/data/privacy-policy.data"
import BaseLayout from "@/site/layouts/base-layout.astro"
---

<BaseLayout {...metadata} canonical="/politica-de-privacidade">
    <LegalPage data={content} />
</BaseLayout>
```

O dado é sempre serializável (string, número, array, objeto simples), nunca JSX:

- **Ícone** entra por string (`icon: "whatsapp"`), resolvida em `lib/icons.ts`.
  Ícone novo é uma linha nesse registro.
- **Destaque** usa marcador, traduzido por `<RichText>`: `*texto*` vira
  `text-primary`.

O que várias partes do site repetem (as Soluções, o telefone, o WhatsApp) tem uma
fonte só, em `lib/`.

### O texto é o do site atual

Este projeto troca a tecnologia, não o conteúdo. O texto é idêntico ao do site em
WordPress, com os erros conhecidos. Correção de texto é outro trabalho, pedido pelo
cliente. O que muda de propósito é declarado no teste (`docs/TESTING.md`).

## 5. Variante ou componente novo? O teste do CVA

> **Se a variação cabe num `cva()`, é uma variante. Se não cabe, é um componente
> novo.**

CVA mapeia variante → classes; ele não muda a árvore HTML. Se a variante precisa
de um `if` que renderiza ou omite um elemento, ela é outro componente. O tipo sai
de `VariantProps`, e o `cn()` externo deixa a classe recebida sobrescrever a do
componente. Nunca use `!important`.

## 6. Onde cada arquivo mora

A tabela de pastas está em [`AGENTS.md`](../AGENTS.md#onde-cada-coisa-mora). As
gavetas que mais confundem:

- `layout/`: **só o que é global**. Se só faz sentido em uma família de páginas,
  não é layout.
- `sections/`: blocos concretos, com nome que não os amarra a uma rota.
- `templates/`: página inteira. Quando várias rotas têm a mesma sequência de
  seções, a composição sobe para cá e cada página vira um chamador fino. Não é o
  mesmo que `site/layouts/`, que embrulha qualquer página no documento.

### Astro ou React

`.astro` é o padrão: vira HTML no build e não manda JavaScript. React fica onde há
estado de verdade, como ilha, com a diretiva que adia o carregamento até onde fizer
sentido. Interação pequena usa HTML nativo, CSS ou um `<script>` no próprio
`.astro`. Contexto do React não atravessa ilhas.

## 7. Endereços

Nenhum endereço termina em barra. O link interno já nasce sem ela; quem chega com
barra é redirecionado de forma permanente (308). A Cloudflare responderia 307, que
é temporário, então `site/integrations/edge-rules.ts` gera no build uma regra para
cada página. Página nova não precisa de nada: a regra dela sai sozinha.

Endereço do WordPress que não existe mais entra em `site/data/redirects.data.ts`, com
destino direto na página final.

## 8. Idioma e comentários

Se um dev lê, é inglês (arquivos, props, variáveis, comentários); se um visitante
lê, é português (rotas e conteúdo). Nomes de teste e documentação são em português,
com o vocabulário de [`CONTEXT.md`](../CONTEXT.md).

Comentários são compactos e dizem **restrição e motivo**, o que o código não mostra
sozinho. Sections, templates e layouts têm JSDoc no topo, com *como usar*.

## 9. Ordem das classes Tailwind

Ninguém ordena classe na mão: `prettier-plugin-tailwindcss` faz isso em
`npm run format`, inclusive dentro de `cn` e `cva`.

## 10. Fronteiras com fornecedores

> Fornecedor de infraestrutura (e-mail, analytics, consentimento, avaliações)
> nunca é importado direto numa página ou componente. Sempre atrás de uma interface
> que o app define.

O molde é `lib/<dominio>/types.ts` (contrato), `adapters/` (um por fornecedor) e
`index.ts` (escolhe qual). **Não construa a abstração antes de ter um uso real.** Em
componentes, layouts, páginas e dados, o ESLint recusa `cloudflare:*`,
`@cloudflare/*`, `@marsidev/react-turnstile`, `vanilla-cookieconsent` e `lib/*/adapters/*`. Fornecedor novo
ganha a sua entrada nessa regra.

## 11. Fluxo de Git

Duas branches permanentes: **`main`** (produção) e **`development`** (integração).

| Merge | Como | Por quê |
| --- | --- | --- |
| `feature/*`, `fix/*` → `development` | **PR com squash** | Cada feature vira um commit limpo. |
| `development` → `main` | **PR com merge normal, nunca squash** | Preserva a ancestralidade entre as duas. |
| `hotfix/*` → `main` **e** `development` | PR em cada uma | A correção precisa existir nas duas, senão volta no próximo merge. |

- Nada de commit direto na `main` nem na `development`. Sempre PR, com o CI verde.
- `feature/*` e `fix/*` nascem de `development`. `hotfix/*` nasce de `main`.
- Branch pequena e de vida curta. Atualize-a com a `development` e resolva o
  conflito na **sua** branch antes de abrir o PR.
- Versão se marca com **tag**, não com branch. Não usamos `release/*`.
- **Nunca** `git reset --hard` nem `push --force` na `development` ou na `main`.

### Por que nunca dar squash de `development` → `main`

O squash cria um commit novo, sem os commits da `development` como pais. A `main`
fica com o mesmo conteúdo, mas sem parentesco. No ciclo seguinte, o Git tenta
reaplicar tudo e aparecem conflitos `add/add` em arquivos que já estavam certos. Já
aconteceu no site da WizeCode.

## Checklist de revisão

- [ ] O componente **não tem conteúdo fixo**, e as props de conteúdo são
      obrigatórias.
- [ ] **Todo** o conteúdo está em `site/data/*.data.ts` e é **serializável**.
- [ ] O texto é o do site atual; o que difere está declarado no teste.
- [ ] Toda `variant` **cabe num `cva()`**.
- [ ] O componente está na gaveta certa, e é `.astro`, a não ser que precise de
      React.
- [ ] Código em **inglês**; conteúdo e rotas em **pt-BR**.
- [ ] Fornecedor **não é importado direto** na UI.
- [ ] Nenhum segredo nem dado de Lead.
- [ ] O PR segue a seção 11.
