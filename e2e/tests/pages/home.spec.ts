import type { Page } from "@playwright/test"
import { expected, type Difference } from "../../contract/differences"
import { checkPage } from "../../support/check-page"
import { baseURL } from "../../support/env"
import { expect, test } from "../../support/test"

const READ_MORE =
    "O botão que abre a Avaliação inteira já existe no site antigo, mas é um script de terceiros que o cria, e a referência não o tem (#4)."

const LONG_REVIEWS = [
    { author: "Paulo C", end: "Recomendado a todos!" },
    { author: "Graziele D", end: "os serviços deles agora!!!" },
    { author: "Guilherme Y", end: "um serviço elétrico de confiança!" },
]

const readMore: Difference[] = LONG_REVIEWS.map(({ end }) => ({
    reason: READ_MORE,
    before: end,
    after: `${end}\nLeia mais`,
}))

const reviewsLink: Difference = {
    reason: "As Avaliações ganham um link para o perfil no Google, que o site antigo não tinha (#4).",
    before: "\nSOLICITE UM ORÇAMENTO",
    after: "\nVer avaliações no Google\nSOLICITE UM ORÇAMENTO",
}

const form: Difference = {
    reason: "O formulário ainda não existe; o lugar dele está pronto (chega no #7).",
    before: [
        "Nome Completo *",
        "Telefone *",
        "Brazil +55",
        "Cidade *",
        "Serviço de Interesse *",
        "Climatização",
        "Segurança",
        "Automação",
        "Energia Solar",
        "Quadro Elétrico",
        "Instalação Elétrica",
        "Mensagem",
        "Sim, eu concordo com a Política de Privacidade.",
        "Enviar Solicitação\n",
    ].join("\n"),
    after: "",
}

const bareAnchor: Difference = {
    reason: "Na home, o destino é o mesmo com ou sem a barra; o endereço vem da mesma fonte do menu (#4).",
    before: "#contato",
    after: "/#contato",
}

checkPage({
    path: "/",
    reference: "home",
    title: "Derivada Serviços Elétricos",
    description:
        "A Derivada oferece soluções completas em serviços elétricos, energia solar, automação e climatização com uma mão de obra qualificada. Segurança, eficiência e 5 anos de mercado.",
    heading: "SERVIÇOS ELÉTRICOS ESPECIALIZADOS",
    textDifferences: [...readMore, reviewsLink, form],
})

const main = (page: Page) => page.getByRole("main")
const reviews = (page: Page) =>
    main(page).getByRole("region", { name: "AVALIAÇÕES" })
const review = (page: Page, author: string) =>
    reviews(page).getByRole("listitem").filter({ hasText: author })

test("cada Solução leva à sua página", async ({ page }) => {
    await page.goto("/")
    for (const { name, href } of [
        { name: "Climatização", href: "/solucoes/climatizacao" },
        { name: "Segurança", href: "/solucoes/seguranca" },
        { name: "Automação", href: "/solucoes/automacao" },
        { name: "Energia Solar", href: "/solucoes/energia-solar" },
        { name: "Quadro Elétrico", href: "/solucoes/quadro-eletrico" },
        { name: "Instalação Elétrica", href: "/solucoes/instalacao-eletrica" },
    ])
        await expect(
            main(page).getByRole("link", { name: `Saiba mais: ${name}` })
        ).toHaveAttribute("href", href)
})

test("os botões e os contatos levam ao destino certo", async ({ page }) => {
    await page.goto("/")
    for (const { name, href } of [
        { name: "Solicitar Orçamento", href: expected(bareAnchor) },
        { name: "Nossas Soluções", href: "/#solucoes" },
        { name: "(34) 9.9632-5270", href: "tel:34996325270" },
        {
            name: "derivadaengenharia.br",
            href: "mailto:derivadaengenharia.br@gmail.com",
        },
    ])
        await expect(
            main(page).getByRole("link", { name, exact: true })
        ).toHaveAttribute("href", href)
})

test("o menu leva a cada seção e destaca a página atual", async ({ page }) => {
    await page.goto("/")
    const menu = page.getByRole("banner")
    await expect(
        menu.getByRole("link", { name: "HOME", exact: true })
    ).toHaveAttribute("aria-current", "page")
    for (const { link, section } of [
        { link: "SOLUÇÕES", section: "NOSSAS SOLUÇÕES" },
        { link: "SOBRE NÓS", section: "SOBRE NÓS" },
        { link: "AVALIAÇÕES", section: "AVALIAÇÕES" },
        { link: "CONTATO", section: "SOLICITE UM ORÇAMENTO" },
    ]) {
        await menu.getByRole("link", { name: link, exact: true }).click()
        await expect(
            main(page).getByRole("heading", { level: 2, name: section })
        ).toBeInViewport()
    }
})

test("a página inteira é montada sem chamar terceiros", async ({ page }) => {
    const origins = new Set<string>()
    page.on("request", (request) => origins.add(new URL(request.url()).origin))
    await page.goto("/")
    const images = main(page).locator("img")
    for (const image of await images.all()) {
        await image.scrollIntoViewIfNeeded()
        await expect
            .poll(() =>
                image.evaluate((node: HTMLImageElement) => node.naturalWidth)
            )
            .toBeGreaterThan(0)
    }
    expect([...origins]).toEqual([new URL(baseURL).origin])
})

test.describe("Avaliações", () => {
    test("são seis, com foto, e levam ao perfil no Google", async ({
        page,
    }) => {
        await page.goto("/")
        await expect(reviews(page).getByRole("listitem")).toHaveCount(6)
        await expect(reviews(page).locator("li img")).toHaveCount(6)
        const link = reviews(page).getByRole("link", {
            name: "Ver avaliações no Google",
        })
        await expect(link).toHaveAttribute(
            "href",
            /^https:\/\/(www\.google\.com\/maps|maps\.app\.goo\.gl|share\.google|g\.page)\//
        )
        await expect(link).toHaveAttribute("target", "_blank")
    })

    test("a longa abre inteira e fecha, também pelo teclado", async ({
        page,
    }) => {
        await page.goto("/")
        for (const { author, end } of LONG_REVIEWS) {
            const card = review(page, author)
            const text = card.getByText(end)
            const height = async () => (await text.boundingBox())!.height
            const closed = await height()

            await card.getByRole("button", { name: "Leia mais" }).click()
            expect(await height()).toBeGreaterThan(closed)

            const close = card.getByRole("button", { name: "Esconder" })
            await expect(close).toBeFocused()
            await page.keyboard.press("Enter")
            expect(await height()).toBe(closed)
        }
        await expect(review(page, "Ruan L").getByRole("button")).toBeHidden()
    })

    test.describe("sem JavaScript", () => {
        test.use({ javaScriptEnabled: false })

        test("aparecem inteiras", async ({ page }) => {
            await page.goto("/")
            await expect(reviews(page).getByRole("button")).toHaveCount(0)
            for (const { author } of LONG_REVIEWS) {
                const hidden = await review(page, author)
                    .locator("p")
                    .last()
                    .evaluate((node) => node.scrollHeight - node.clientHeight)
                expect(hidden).toBeLessThanOrEqual(1)
            }
        })
    })
})
