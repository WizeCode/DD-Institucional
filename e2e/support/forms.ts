import { randomUUID } from "node:crypto"
import type { APIRequestContext, Page } from "@playwright/test"
import { baseURL } from "./env"
import { submissionBlock } from "./submission-guard"
import { expect } from "./test"

/** What a visitor fills in. The name is unique: the stub tells tests apart by it. */
export const lead = () => ({
    nome: `Pessoa de Teste ${randomUUID()}`,
    telefone: "34 90000-0000",
    cidade: "Cidade de Teste, MG",
    servicos: ["Climatização", "Energia Solar"],
    mensagem: "Mensagem de teste automatizado.\nSem interesse real.",
})
export type Lead = ReturnType<typeof lead>

/** A token the simulated Turnstile accepts, once. */
export const validToken = () => `valid-${randomUUID()}`

const ROUTE = "/api/contato"

function requestTo(site: string, body: object) {
    // The request goes out without the browser, where the isolation is.
    const block = submissionBlock(site)
    if (block) throw new Error(block)
    return {
        url: site + ROUTE,
        headers: { Origin: site, "Content-Type": "application/json" },
        body: JSON.stringify(body),
    }
}

/** Like `post()`, for a visitor who may leave before the answer. */
export async function send(body: object, { signal }: { signal: AbortSignal }) {
    const { url, ...init } = requestTo(baseURL, body)
    return fetch(url, { method: "POST", signal, ...init })
}

/** Sends a request to the route of the form, without the page. */
export async function post(
    request: APIRequestContext,
    body: object,
    { site = baseURL, headers = {} } = {}
) {
    const { url, body: data, ...sent } = requestTo(site, body)
    return request.post(url, { data, headers: { ...sent.headers, ...headers } })
}

/** What the page sends for a valid Lead. */
export const body = (change = {}) => ({
    ...lead(),
    consentimento: true,
    pagina: "/",
    token: validToken(),
    ...change,
})

/** Checks everything that must arrive with a Lead, and that nothing else does. */
export function expectDelivered(
    fields: Record<string, unknown>,
    { servicos, ...data }: Lead,
    page: string
) {
    const { data: day, hora, ...rest } = fields
    expect(rest).toEqual({
        ...data,
        servicos: servicos.join(", "),
        consentimento: "Sim",
        pagina: page,
    })
    // Brasília is three hours behind UTC all year.
    const [, date, month, year] = String(day).match(
        /^(\d{2})\/(\d{2})\/(\d{4})$/
    )!
    expect(hora).toMatch(/^\d{2}:\d{2}:\d{2}$/)
    const sentAt = Date.parse(`${year}-${month}-${date}T${hora}-03:00`)
    expect(Math.abs(Date.now() - sentAt)).toBeLessThan(60_000)
}

export const SUBMIT = "Enviar Solicitação"
export const SUCCESS =
    "Solicitação enviada com sucesso! Em breve nossa equipe entrará em contato."

export const form = (page: Page) => page.getByRole("main").locator("form")
export const field = (page: Page, label: string) =>
    form(page).getByRole("textbox", { name: label })
export const option = (page: Page, name: string) =>
    form(page).getByRole("checkbox", { name })
export const submitButton = (page: Page) =>
    form(page).getByRole("button", { name: SUBMIT })

/**
 * Opens the page and goes to the form, like a visitor: it only loads when it is
 * about to be seen, and can only be sent after the security check.
 */
export async function openForm(page: Page, path: string) {
    await page.goto(path)
    await page.getByRole("button", { name: "Negar" }).click()
    await submitButton(page).scrollIntoViewIfNeeded()
    await expect(submitButton(page)).toBeEnabled()
}

export async function fillForm(page: Page, data: Lead) {
    await field(page, "Nome Completo").fill(data.nome)
    await field(page, "Telefone").fill(data.telefone)
    await field(page, "Cidade").fill(data.cidade)
    for (const name of data.servicos) await option(page, name).check()
    await field(page, "Mensagem").fill(data.mensagem)
    await option(page, "Sim, eu concordo").check()
}
