import type { Locator, Page } from "@playwright/test"
import { baseURL } from "../../support/env"
import { expect, test as base } from "../../support/test"
import { PRODUCTION, STAGING, visitByAddress } from "../../support/tag-manager"

// The order in which consent and events reach Google (#6).

const PAGE = "/politica-de-privacidade"
const OTHER_PAGE = "/endereco-que-nao-existe"

const signals = (choice: "granted" | "denied") => ({
    ad_storage: choice,
    ad_user_data: choice,
    ad_personalization: choice,
    analytics_storage: choice,
    personalization_storage: choice,
    functionality_storage: "granted",
    security_storage: "granted",
})
const denied = ["consent", "default", signals("denied")]
const accepted = ["consent", "update", signals("granted")]
const refused = ["consent", "update", signals("denied")]
const gtm = ["event", "gtm.js"]
const events = [
    ["event", "cmplz_event_marketing"],
    ["event", "cmplz_event_statistics"],
]

const test = base.extend<{
    production: Awaited<ReturnType<typeof visitByAddress>>
}>({
    production: async ({ context }, provide) => {
        await provide(await visitByAddress(context))
        // A page may still be loading when the test ends.
        await context.unrouteAll({ behavior: "ignoreErrors" })
    },
})

// What the test does not answer fails here instead of reaching the real site:
// the browser may open connections that interception does not see.
test.use({ proxy: { server: "http://127.0.0.1:9", bypass: "127.0.0.1" } })

const notice = (page: Page) =>
    page.getByRole("region", { name: "Valorizamos sua Privacidade" })
const accept = (page: Page) =>
    notice(page).getByRole("button", { name: "Aceitar" })
const refuse = (page: Page) =>
    notice(page).getByRole("button", { name: "Negar" })
/** The permanent control that opens the notice again. */
const manage = (page: Page) =>
    page.getByRole("contentinfo").getByRole("button", {
        name: "Gerenciar Cookies",
    })

test("primeira visita: tudo negado antes do GTM, e o aviso aparece", async ({
    page,
    context,
    production,
}) => {
    await page.goto(PRODUCTION + PAGE)
    await expect(notice(page)).toBeVisible()
    await expect
        .poll(() => production.dataLayer)
        .toEqual([["page", PAGE], denied, gtm])
    expect(production.gtmRequests).toEqual([
        "https://www.googletagmanager.com/gtm.js?id=GTM-WTX8CZ8B",
    ])
    expect(await context.cookies()).toEqual([])
})

test("aceitar: a atualização vem antes dos eventos, também nas próximas páginas", async ({
    page,
    production,
}) => {
    await page.goto(PRODUCTION + PAGE)
    await accept(page).click()
    await expect(notice(page)).toBeHidden()
    const firstPage = [["page", PAGE], denied, gtm, accepted, ...events]
    await expect.poll(() => production.dataLayer).toEqual(firstPage)

    await page.goto(PRODUCTION + OTHER_PAGE)
    await page.waitForLoadState("networkidle")
    await expect(notice(page)).toBeHidden()
    await expect
        .poll(() => production.dataLayer)
        .toEqual([
            ...firstPage,
            ["page", OTHER_PAGE],
            denied,
            accepted,
            gtm,
            ...events,
        ])
})

test("negar: nenhum evento de tag, nem nas próximas páginas", async ({
    page,
    production,
}) => {
    await page.goto(PRODUCTION + PAGE)
    await refuse(page).click()
    await expect(notice(page)).toBeHidden()
    const firstPage = [["page", PAGE], denied, gtm, refused]
    await expect.poll(() => production.dataLayer).toEqual(firstPage)

    await page.goto(PRODUCTION + OTHER_PAGE)
    await page.waitForLoadState("networkidle")
    await expect(notice(page)).toBeHidden()
    const bothPages = [...firstPage, ["page", OTHER_PAGE], denied, refused, gtm]
    await expect.poll(() => production.dataLayer).toEqual(bothPages)

    // Changing to accept takes effect on the spot.
    await manage(page).click()
    await accept(page).click()
    await expect
        .poll(() => production.dataLayer)
        .toEqual([...bothPages, accepted, ...events])
})

test("revogar: volta a negado, apaga os cookies de medição e recarrega", async ({
    page,
    context,
    production,
}) => {
    await page.goto(PRODUCTION + PAGE)
    await accept(page).click()
    const measurement = ["_ga", "_ga_ABC123", "_gcl_au", "_fbp", "_fbc"]
    await context.addCookies([
        ...measurement.map((name) => ({
            name,
            value: "1",
            domain: ".derivadaengenharia.com",
            path: "/",
        })),
        { name: "_gid", value: "1", url: PRODUCTION },
        { name: "outro", value: "1", url: PRODUCTION },
    ])

    await manage(page).click()
    await refuse(page).click()
    await expect
        .poll(() => production.dataLayer)
        .toEqual([
            ["page", PAGE],
            denied,
            gtm,
            accepted,
            ...events,
            refused,
            ["page", PAGE],
            denied,
            refused,
            gtm,
        ])
    await page.waitForLoadState("networkidle")
    await expect(notice(page)).toBeHidden()
    const cookies = (await context.cookies()).map(({ name }) => name)
    expect(cookies.sort()).toEqual(["consentimento", "outro"])
})

test("o botão voltar não traz de volta um consentimento revogado", async ({
    page,
    context,
    production,
}) => {
    await page.goto(PRODUCTION + PAGE)
    await accept(page).click()
    const other = await context.newPage()
    await other.goto(PRODUCTION + PAGE)
    await manage(other).click()
    await refuse(other).click()
    await expect
        .poll(() => production.dataLayer.slice(-4))
        .toEqual([["page", PAGE], denied, refused, gtm])
    await other.close()

    // Automated browsers do not keep pages for the back button; the event is
    // the one they receive when it does.
    production.dataLayer.length = 0
    await page.evaluate(() =>
        dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }))
    )
    await expect
        .poll(() => production.dataLayer)
        .toEqual([["page", PAGE], denied, refused, gtm])
})

test("cada categoria libera só os sinais e o evento dela", async ({
    page,
    context,
    production,
}) => {
    const only = async (category: string) => {
        const now = new Date().toISOString()
        const choice = {
            categories: [category],
            services: {},
            revision: 0,
            data: null,
            consentId: "teste",
            consentTimestamp: now,
            lastConsentTimestamp: now,
        }
        await context.addCookies([
            {
                name: "consentimento",
                value: encodeURIComponent(JSON.stringify(choice)),
                url: PRODUCTION,
            },
        ])
        production.dataLayer.length = 0
        await page.goto(PRODUCTION + PAGE)
        await page.waitForLoadState("networkidle")
    }
    const update = (granted: object) => [
        "consent",
        "update",
        { ...signals("denied"), ...granted },
    ]

    await only("marketing")
    await expect
        .poll(() => production.dataLayer)
        .toEqual([
            ["page", PAGE],
            denied,
            update({
                ad_storage: "granted",
                ad_user_data: "granted",
                ad_personalization: "granted",
            }),
            gtm,
            ["event", "cmplz_event_marketing"],
        ])
    await only("statistics")
    await expect
        .poll(() => production.dataLayer)
        .toEqual([
            ["page", PAGE],
            denied,
            update({ analytics_storage: "granted" }),
            gtm,
            ["event", "cmplz_event_statistics"],
        ])
    await only("preferences")
    await expect
        .poll(() => production.dataLayer)
        .toEqual([
            ["page", PAGE],
            denied,
            update({ personalization_storage: "granted" }),
            gtm,
        ])
})

test("na homologação o GTM fica desligado e revogar apaga os cookies do domínio", async ({
    page,
    context,
    production,
}) => {
    await page.goto(STAGING + PAGE)
    await accept(page).click()
    await context.addCookies([
        {
            name: "_ga",
            value: "1",
            domain: ".derivadaengenharia.com",
            path: "/",
        },
    ])
    await manage(page).click()
    await refuse(page).click()
    await expect
        .poll(() => production.dataLayer.slice(-3))
        .toEqual([["page", PAGE], denied, refused])
    expect(production.dataLayer).not.toContainEqual(gtm)
    expect(production.gtmRequests).toEqual([])
    const cookies = (await context.cookies()).map(({ name }) => name)
    expect(cookies).toEqual(["consentimento"])
})

test("fora do endereço de produção o GTM fica desligado e o aviso funciona", async ({
    page,
}) => {
    const outside: string[] = []
    page.on("request", (request) => {
        if (new URL(request.url()).origin !== new URL(baseURL).origin)
            outside.push(request.url())
    })
    await page.goto(PAGE)
    await accept(page).click()
    await page.reload()
    await page.waitForLoadState("networkidle")
    await expect(notice(page)).toBeHidden()
    expect(outside).toEqual([])
})

test("sem JavaScript não há versão do GTM", async ({ request }) => {
    for (const path of [PAGE, OTHER_PAGE]) {
        const html = await (await request.get(path)).text()
        expect(html).toContain("GTM-WTX8CZ8B")
        expect(html).not.toContain("googletagmanager.com/ns.html")
    }
})

for (const { device, viewport } of [
    { device: "computador", viewport: { width: 1440, height: 900 } },
    { device: "celular", viewport: { width: 320, height: 568 } },
]) {
    test.describe(`aviso no ${device}`, () => {
        test.use({ viewport })

        test("mostra Aceitar e Negar com o mesmo destaque, dentro da tela", async ({
            page,
        }) => {
            await page.goto(PAGE)
            const look = (button: Locator) =>
                button.evaluate((element) => {
                    const { width, height, top } =
                        element.getBoundingClientRect()
                    const style = getComputedStyle(element)
                    return {
                        size: [width, height, top],
                        colors: [style.color, style.backgroundColor],
                        border: style.border,
                        font: [style.fontSize, style.fontWeight],
                    }
                })
            await expect(accept(page)).toBeInViewport({ ratio: 1 })
            await expect(refuse(page)).toBeInViewport({ ratio: 1 })
            expect(await look(refuse(page))).toEqual(await look(accept(page)))
            await expect(notice(page)).toMatchAriaSnapshot(`
                - region "Valorizamos sua Privacidade":
                  - heading "Valorizamos sua Privacidade" [level=2]
                  - paragraph: /Ao clicar em Aceitar, você concorda/
                  - button "Aceitar"
                  - button "Negar"
            `)
        })

        test("funciona só com o teclado, sem prender o foco", async ({
            page,
        }) => {
            await page.goto(PAGE)
            await expect(notice(page)).toBeVisible()
            await page.keyboard.press("Tab")
            await expect(
                page.getByRole("link", { name: "Pular para o Conteúdo" })
            ).toBeFocused()
            await page.keyboard.press("Tab")
            await expect(accept(page)).toBeFocused()
            await page.keyboard.press("Tab")
            await expect(refuse(page)).toBeFocused()
            await page.keyboard.press("Tab")
            await expect(
                page
                    .getByRole("banner")
                    .getByRole("link", { name: "Derivada Engenharia" })
            ).toBeFocused()

            // Without a choice, Escape does not make the notice go away.
            await page.keyboard.press("Shift+Tab")
            await page.keyboard.press("Escape")
            await expect(refuse(page)).toBeFocused()
            await page.keyboard.press("Enter")
            await expect(notice(page)).toBeHidden()

            // The keyboard goes on from where the notice was.
            await page.keyboard.press("Tab")
            await expect(
                page
                    .getByRole("banner")
                    .getByRole("link", { name: "Derivada Engenharia" })
            ).toBeFocused()

            await manage(page).focus()
            await page.keyboard.press("Enter")
            await expect(notice(page)).toBeFocused()
            await page.keyboard.press("Escape")
            await expect(notice(page)).toBeHidden()
            await expect(manage(page)).toBeFocused()

            await page.keyboard.press("Enter")
            await page.keyboard.press("Tab")
            await expect(accept(page)).toBeFocused()
            await page.keyboard.press("Space")
            await expect(notice(page)).toBeHidden()
            await expect(manage(page)).toBeFocused()
        })
    })
}
