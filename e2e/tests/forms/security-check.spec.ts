import type { Locator, Page } from "@playwright/test"
import { form, submitButton } from "../../support/forms"
import { expect, test } from "../../support/test"
import {
    blockTurnstile,
    holdTurnstile,
    reportTurnstile,
    TURNSTILE_SCRIPT,
} from "../../support/turnstile"

/** Longer than the page waits for a widget that gives no answer. */
const TOO_LONG_MS = 20_000

const blocked = (page: Page) =>
    page.getByText("A verificação de segurança foi bloqueada.")

/** Opens the page and waits for the form, which loads when it is near. */
async function openAtForm(page: Page) {
    await page.clock.install()
    // The wait for an answer starts when the form asks for the widget.
    const asked = page.waitForRequest(TURNSTILE_SCRIPT)
    await page.goto("/")
    await submitButton(page).scrollIntoViewIfNeeded()
    await asked
    await expect(submitButton(page)).toBeDisabled()
}

test("não diz que foi bloqueada enquanto a caixa espera o clique", async ({
    page,
}) => {
    await holdTurnstile(page)
    await openAtForm(page)
    await reportTurnstile(page, "before-interactive-callback")
    await page.clock.runFor(TOO_LONG_MS)
    await expect(blocked(page)).toBeHidden()
    // The indicator proves that the simulated time reached the form.
    await expect(page.getByText("Verificando segurança...")).toBeVisible()

    await reportTurnstile(page, "callback", "teste")
    await expect(submitButton(page)).toBeEnabled()
})

test("retira o aviso se a caixa aparece depois dele", async ({ page }) => {
    await holdTurnstile(page)
    await openAtForm(page)
    await page.clock.runFor(TOO_LONG_MS)
    await expect(blocked(page)).toBeVisible()
    await reportTurnstile(page, "before-interactive-callback")
    await expect(blocked(page)).toBeHidden()
})

test("explica o que fazer quando o script é bloqueado", async ({ page }) => {
    await blockTurnstile(page)
    await openAtForm(page)
    await page.clock.runFor(TOO_LONG_MS)
    await expect(blocked(page)).toBeVisible()
    await expect(submitButton(page)).toBeDisabled()
    // Without the button, it is the only way left to ask for a quote.
    await expect(
        form(page).getByRole("link", { name: /WhatsApp/ })
    ).toBeVisible()
})

test("avisa quando o widget para de responder depois de expirar", async ({
    page,
}) => {
    await holdTurnstile(page)
    await openAtForm(page)
    await reportTurnstile(page, "before-interactive-callback")
    await reportTurnstile(page, "callback", "teste")
    await expect(submitButton(page)).toBeEnabled()
    await reportTurnstile(page, "expired-callback")
    await expect(submitButton(page)).toBeDisabled()
    await page.clock.runFor(TOO_LONG_MS)
    await expect(blocked(page)).toBeVisible()
})

test("mostra o erro informado pelo Turnstile, mesmo com a caixa", async ({
    page,
}) => {
    await holdTurnstile(page)
    await openAtForm(page)
    await reportTurnstile(page, "before-interactive-callback")
    await reportTurnstile(page, "error-callback", "300030")
    await expect(
        page.getByText("Não conseguimos concluir a verificação de segurança.")
    ).toBeVisible()
    await expect(page.getByText("300030")).toBeVisible()
    await expect(submitButton(page)).toBeDisabled()
})

for (const width of [320, 390, 768]) {
    test(`a caixa cabe no formulário e a página não rola para o lado, em ${width} px`, async ({
        page,
    }) => {
        await page.setViewportSize({ width, height: 800 })
        await holdTurnstile(page)
        await openAtForm(page)
        const scrollsSideways = () =>
            page.evaluate(
                () =>
                    document.documentElement.scrollWidth >
                    document.documentElement.clientWidth
            )
        expect(await scrollsSideways()).toBe(false)
        // Pushed by the widget, the form would lose its right margin.
        const button = (await submitButton(page).boundingBox())!
        expect(button.x + button.width).toBeLessThanOrEqual(width - button.x)

        await reportTurnstile(page, "before-interactive-callback")
        const widget = page.getByTestId("caixa-turnstile")
        await expect(widget).toBeVisible()
        expect(await scrollsSideways()).toBe(false)
        const right = async (box: Locator) => {
            const { x, width } = (await box.boundingBox())!
            return x + width
        }
        expect(await right(widget)).toBeLessThanOrEqual(
            await right(submitButton(page))
        )
    })
}
