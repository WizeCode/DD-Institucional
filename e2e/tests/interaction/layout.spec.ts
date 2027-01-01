import type { Page } from "@playwright/test"
import { expected, type Difference } from "../../contract/differences"
import { baseURL } from "../../support/env"
import { expect, test } from "../../support/test"
import { expectReferenceText } from "../../support/text"

// The same header and footer are on every page.

const PAGE = "/politica-de-privacidade"

const WHATSAPP =
    "https://wa.me/5534996325270?text=" +
    encodeURIComponent(
        "Olá, Derivada Engenharia! Gostaria de solicitar um orçamento para seus serviços elétricos."
    )
const INSTAGRAM = "https://www.instagram.com/derivada_engenharia/"

const contactAnchor: Difference = {
    reason: "Fora da home e das Soluções, CONTATO e ORÇAMENTO apontavam para um formulário que não existe na página, e o clique não fazia nada. Agora levam ao formulário da home (#2).",
    before: "#contato",
    after: "/#contato",
}

const manageCookies: Difference = {
    reason: "O rodapé ganhou o botão Gerenciar Cookies, para rever a escolha a qualquer momento (#6).",
    before: "Todos os direitos reservados.",
    after: "Todos os direitos reservados.\nGerenciar Cookies",
}

const currentYear: Difference = {
    reason: "O ano do rodapé acompanha o calendário, sem depender de um novo build.",
    before: "© 2026.",
    after: `© ${new Date().getFullYear()}.`,
}

const solutions = [
    { name: "CLIMATIZAÇÃO", href: "/solucoes/climatizacao" },
    { name: "SEGURANÇA", href: "/solucoes/seguranca" },
    { name: "AUTOMAÇÃO", href: "/solucoes/automacao" },
    { name: "ENERGIA SOLAR", href: "/solucoes/energia-solar" },
    { name: "QUADRO ELÉTRICO", href: "/solucoes/quadro-eletrico" },
    { name: "INSTALAÇÃO ELÉTRICA", href: "/solucoes/instalacao-eletrica" },
]
const menuLinks = () => [
    { name: "HOME", href: "/" },
    { name: "SOLUÇÕES", href: "/#solucoes" },
    { name: "SOBRE NÓS", href: "/#sobre" },
    { name: "AVALIAÇÕES", href: "/#avaliacoes" },
    { name: "CONTATO", href: expected(contactAnchor) },
]

const header = (page: Page) => page.getByRole("banner")
const footer = (page: Page) => page.getByRole("contentinfo")

test("nenhum arquivo vem de outro endereço", async ({ page }) => {
    const origins = new Set<string>()
    page.on("request", (request) => origins.add(new URL(request.url()).origin))
    await page.goto(PAGE)
    await footer(page).scrollIntoViewIfNeeded()
    await page.waitForLoadState("networkidle")
    expect([...origins]).toEqual([new URL(baseURL).origin])
    const broken = await page.evaluate(
        () =>
            [...document.images].filter(
                (image) => image.checkVisibility() && !image.naturalWidth
            ).length
    )
    expect(broken).toBe(0)
})

test.describe("cabeçalho no computador", () => {
    const solution = (page: Page, name: string) =>
        header(page).getByRole("link", { name, exact: true })

    test("mantém os textos e os destinos", async ({ page }) => {
        await page.goto(PAGE)
        await expectReferenceText(header(page), "header")
        await expect(
            header(page).getByRole("link", { name: "Derivada Engenharia" })
        ).toHaveAttribute("href", "/")
        for (const { name, href } of [
            ...menuLinks(),
            { name: "ORÇAMENTO", href: expected(contactAnchor) },
        ])
            await expect(solution(page, name)).toHaveAttribute("href", href)
    })

    test("o submenu de SOLUÇÕES abre com o mouse e fecha ao sair", async ({
        page,
    }) => {
        await page.goto(PAGE)
        await expect(solution(page, "SEGURANÇA")).toBeHidden()
        await solution(page, "SOLUÇÕES").hover()
        for (const { name, href } of solutions) {
            await expect(solution(page, name)).toBeVisible()
            await expect(solution(page, name)).toHaveAttribute("href", href)
        }
        await solution(page, "INSTALAÇÃO ELÉTRICA").hover()
        await expect(solution(page, "SEGURANÇA")).toBeVisible()
        await page.mouse.move(700, 850)
        await expect(solution(page, "SEGURANÇA")).toBeHidden()
    })

    test("o submenu funciona só com o teclado", async ({ page }) => {
        await page.goto(PAGE)
        await solution(page, "HOME").focus()
        await page.keyboard.press("Tab")
        await expect(solution(page, "SOLUÇÕES")).toBeFocused()
        await expect(solution(page, "CLIMATIZAÇÃO")).toBeVisible()
        await page.keyboard.press("Tab")
        await expect(solution(page, "CLIMATIZAÇÃO")).toBeFocused()

        await page.keyboard.press("Escape")
        await expect(solution(page, "CLIMATIZAÇÃO")).toBeHidden()
        await expect(solution(page, "SOLUÇÕES")).toBeFocused()
        await page.keyboard.press("Tab")
        await expect(solution(page, "SOBRE NÓS")).toBeFocused()

        // Coming back opens it again.
        await page.keyboard.press("Shift+Tab")
        await expect(solution(page, "SOLUÇÕES")).toBeFocused()
        await page.keyboard.press("Tab")
        await page.keyboard.press("Tab")
        await expect(solution(page, "SEGURANÇA")).toBeFocused()
        await page.keyboard.press("Enter")
        await expect(page).toHaveURL("/solucoes/seguranca")
    })
})

test("o teclado pula o menu e vai direto ao conteúdo", async ({ page }) => {
    await page.goto(PAGE)
    await page.keyboard.press("Tab")
    const skip = page.getByRole("link", { name: "Pular para o Conteúdo" })
    await expect(skip).toBeFocused()
    await expect(skip).toBeInViewport()
    await page.keyboard.press("Enter")
    await expect(page.getByRole("main")).toBeFocused()
})

test.describe("menu no celular", () => {
    test.use({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
    })

    const menu = (page: Page) => page.getByRole("dialog", { name: "Menu" })
    const opener = (page: Page) =>
        header(page).getByRole("button", { name: "Abrir Menu" })
    const closer = (page: Page) =>
        menu(page).getByRole("button", { name: "Fechar Menu" })
    const link = (page: Page, name: string) =>
        menu(page).getByRole("link", { name, exact: true })

    /** The button only works once its script has run. */
    async function openPage(page: Page) {
        await page.goto(PAGE)
        await page.waitForLoadState("networkidle")
    }

    test("abre, mostra todos os destinos e fecha", async ({ page }) => {
        await openPage(page)
        await expect(menu(page)).toBeHidden()
        await opener(page).tap()
        for (const { name, href } of [...menuLinks(), ...solutions]) {
            await expect(link(page, name)).toBeVisible()
            await expect(link(page, name)).toHaveAttribute("href", href)
        }
        await expect(link(page, "ORÇAMENTO")).toHaveAttribute("href", WHATSAPP)
        await expect(link(page, "ORÇAMENTO")).toHaveAttribute(
            "target",
            "_blank"
        )

        await closer(page).tap()
        await expect(menu(page)).toBeHidden()

        // Outside the panel, which only listens there just after it is shown.
        await opener(page).tap()
        await expect(menu(page)).toBeVisible()
        await expect(async () => {
            await page.touchscreen.tap(20, 500)
            await expect(menu(page)).toBeHidden({ timeout: 1_000 })
        }).toPass({ timeout: 10_000 })
    })

    test("leva ao destino e não fica aberto", async ({ page }) => {
        await openPage(page)
        await opener(page).tap()
        await link(page, "ENERGIA SOLAR").tap()
        await expect(page).toHaveURL("/solucoes/energia-solar")
        await expect(menu(page)).toBeHidden()
    })

    test("funciona só com o teclado", async ({ page }) => {
        await openPage(page)
        await header(page)
            .getByRole("link", { name: "Derivada Engenharia" })
            .focus()
        await page.keyboard.press("Tab")
        await expect(opener(page)).toBeFocused()
        await page.keyboard.press("Enter")
        await expect(menu(page)).toBeVisible()

        // Focus goes through the menu and never leaves it.
        await page.keyboard.press("Tab")
        await expect(closer(page)).toBeFocused()
        await page.keyboard.press("Tab")
        await expect(link(page, "HOME")).toBeFocused()
        for (let press = 0; press < 15; press++) {
            await page.keyboard.press("Tab")
            const inside = await menu(page).evaluate((dialog) =>
                dialog.contains(document.activeElement)
            )
            expect(inside).toBe(true)
        }

        await page.keyboard.press("Escape")
        await expect(menu(page)).toBeHidden()
        await expect(opener(page)).toBeFocused()
    })
})

test.describe("rodapé", () => {
    test("mantém os textos e os destinos", async ({ page }) => {
        await page.goto(PAGE)
        await expectReferenceText(footer(page), "footer", [
            manageCookies,
            currentYear,
        ])
        for (const { name, href } of [
            { name: "HOME", href: "/" },
            ...solutions,
            { name: "POLÍTICA DE PRIVACIDADE", href: PAGE },
            { name: "(34) 9.9632-5270", href: "tel:34996325270" },
            {
                name: "derivadaengenharia.br",
                href: "mailto:derivadaengenharia.br@gmail.com",
            },
            { name: "@derivada_engenharia", href: INSTAGRAM },
            { name: "WhatsApp", href: WHATSAPP },
            { name: "Instagram", href: INSTAGRAM },
            { name: "WizeCode", href: "https://www.instagram.com/wize.code/" },
        ])
            await expect(
                footer(page).getByRole("link", { name, exact: true })
            ).toHaveAttribute("href", href)
    })

    test("todos os links recebem o foco do teclado", async ({ page }) => {
        await page.goto(PAGE)
        const links = footer(page).getByRole("link")
        const total = await links.count()
        await links.first().focus()
        for (let index = 1; index < total; index++) {
            await page.keyboard.press("Tab")
            await expect(links.nth(index)).toBeFocused()
        }
    })
})
