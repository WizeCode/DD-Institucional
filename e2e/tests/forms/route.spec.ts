import { NO_EMAIL_URL, WRONG_WEBHOOK_URL } from "../../site/ports.mjs"
import {
    backupRecipients,
    expectBackups,
    deliveries,
    openBackup,
    requireSubmission,
    setScenario,
} from "../../support/destinations"
import { stagingURL } from "../../support/env"
import { body, expectDelivered, lead, post, send } from "../../support/forms"
import { expect, test } from "../../support/test"

test.beforeEach(requireSubmission)

test("entrega o Lead ao n8n, com a página e a hora de Brasília", async ({
    request,
}) => {
    const data = lead()
    const response = await post(request, body(data))
    expect(response.status()).toBe(200)
    expect(await response.json()).toEqual({ success: true })
    expect(response.headers()["cache-control"]).toBe("no-store")

    const received = await deliveries(data.nome)
    expect(received).toHaveLength(1)
    expect(received[0].path).toBe("/webhook/contato")
    expectDelivered(received[0].fields, data, "/")
})

for (const { name, change } of [
    { name: "sem nome", change: { nome: "   " } },
    { name: "com nome longo demais", change: { nome: "a".repeat(101) } },
    { name: "sem telefone", change: { telefone: "" } },
    { name: "com telefone sem DDD", change: { telefone: "90000-0000" } },
    { name: "com DDD inexistente", change: { telefone: "04 90000-0000" } },
    { name: "com DDD não usado", change: { telefone: "23 90000-0000" } },
    { name: "com celular sem o 9", change: { telefone: "34 80000-0000" } },
    {
        name: "com telefone de outro país",
        change: { telefone: "+1 2125550100" },
    },
    { name: "com letras no telefone", change: { telefone: "34 90000-000a" } },
    { name: "sem cidade", change: { cidade: "" } },
    { name: "com cidade longa demais", change: { cidade: "a".repeat(101) } },
    { name: "sem Solução", change: { servicos: [] } },
    { name: "com Solução inexistente", change: { servicos: ["Pintura"] } },
    {
        name: "com mensagem longa demais",
        change: { mensagem: "a".repeat(2001) },
    },
    { name: "sem consentimento", change: { consentimento: false } },
    { name: "de página inexistente", change: { pagina: "/outra" } },
])
    test(`recusa pedido ${name}, sem entregar`, async ({ request }) => {
        const data = body(change)
        const response = await post(request, data)
        expect(response.status()).toBe(400)
        expect(await response.json()).toEqual({
            success: false,
            reason: "invalid",
        })
        expect(await deliveries(data.nome)).toHaveLength(0)
    })

for (const { typed, sent } of [
    { typed: "(34) 90000-0000", sent: "34 90000-0000" },
    { typed: "34900000000", sent: "34 90000-0000" },
    { typed: "+55 34 90000-0000", sent: "34 90000-0000" },
    { typed: "(34) 3200-0000", sent: "34 3200-0000" },
])
    test(`o telefone ${typed} é entregue como ${sent}`, async ({ request }) => {
        const data = { ...lead(), telefone: typed }
        expect((await post(request, body(data))).status()).toBe(200)
        const [{ fields }] = await deliveries(data.nome)
        expect(fields.telefone).toBe(sent)
    })

for (const { name, status, change, headers } of [
    {
        name: "de outra origem",
        status: 403,
        change: {},
        headers: { Origin: "https://example.com" },
    },
    {
        name: "que não é JSON",
        status: 415,
        change: {},
        headers: { "Content-Type": "text/plain" },
    },
    {
        name: "grande demais",
        status: 413,
        change: { extra: "a".repeat(70_000) },
        headers: {},
    },
])
    test(`recusa pedido ${name}, sem entregar`, async ({ request }) => {
        const data = body(change)
        const response = await post(request, data, { headers })
        expect(response.status()).toBe(status)
        expect(await deliveries(data.nome)).toHaveLength(0)
    })

for (const { name, token } of [
    { name: "sem a verificação de segurança", token: undefined },
    { name: "reprovado pelo Turnstile", token: "refused" },
])
    test(`recusa pedido ${name}, sem entregar`, async ({ request }) => {
        const data = body({ token })
        const response = await post(request, data)
        expect(response.status()).toBe(403)
        expect(await response.json()).toEqual({
            success: false,
            reason: "security",
        })
        expect(await deliveries(data.nome)).toHaveLength(0)
    })

test("quando a conferência do Turnstile está fora do ar, não culpa o visitante", async ({
    request,
}) => {
    const data = body({ token: "down" })
    const response = await post(request, data)
    expect(response.status()).toBe(503)
    expect(await response.json()).toEqual({
        success: false,
        reason: "unavailable",
    })
    expect(await deliveries(data.nome)).toHaveLength(0)
})

test("se o visitante sai durante a espera do n8n, o backup ainda recebe", async () => {
    const data = lead()
    await setScenario(data.nome, { status: 500, delayMs: 2_000 })
    const leave = new AbortController()
    const sent = send(body(data), { signal: leave.signal })
    await expect.poll(async () => (await deliveries(data.nome)).length).toBe(1)
    leave.abort()
    await expect(sent).rejects.toThrow("aborted")
    await expectBackups(data.nome, 1)
})

test("o mesmo pedido enviado duas vezes gera um só Lead", async ({
    request,
}) => {
    const data = body()
    const statuses = await Promise.all(
        [1, 2].map(async () => (await post(request, data)).status())
    )
    expect(statuses.sort()).toEqual([200, 403])
    expect(await deliveries(data.nome)).toHaveLength(1)
})

for (const { name, scenario } of [
    { name: "responde com erro", scenario: { status: 500 } },
    // Following it would hand the Lead to another address.
    { name: "redireciona", scenario: { status: 307 } },
    { name: "está fora do ar", scenario: { status: 0 } },
    { name: "demora demais", scenario: { delayMs: 12_000 } },
])
    test(`quando o n8n ${name}, o Lead vai para o e-mail de backup`, async ({
        request,
    }) => {
        const data = lead()
        await setScenario(data.nome, scenario)
        const response = await post(request, body(data))
        expect(response.status()).toBe(200)

        const kept = await expectBackups(data.nome, 1)
        expectDelivered(kept[0].fields, data, "/")
    })

test("o e-mail de backup mostra o Lead e leva à conversa com ele", async ({
    page,
    request,
}) => {
    const data = lead()
    await setScenario(data.nome, { status: 500 })
    await post(request, body(data))
    await openBackup(page, data.nome)

    for (const [label, value] of [
        ["Nome", data.nome],
        ["Telefone", "34 90000-0000"],
        ["Cidade", "Cidade de Teste, MG"],
        ["Serviço de Interesse", "Climatização, Energia Solar"],
        ["Mensagem", "Mensagem de teste automatizado. Sem interesse real."],
    ])
        await expect(
            page.getByRole("row", { name: `${label} ${value}` })
        ).toBeVisible()
    await expect(
        page.getByRole("link", { name: "Conversar no WhatsApp" })
    ).toHaveAttribute("href", "https://wa.me/5534900000000")
    await expect(page.getByRole("link", { name: "Ligar" })).toHaveAttribute(
        "href",
        "tel:+5534900000000"
    )
})

test("no e-mail de backup, código digitado pelo visitante vira texto", async ({
    page,
    request,
}) => {
    const link = '<a href="https://example.com">clique & veja</a>'
    const data = { ...lead(), cidade: link, mensagem: link }
    await setScenario(data.nome, { status: 500 })
    await post(request, body(data))
    await openBackup(page, data.nome)

    for (const label of ["Cidade", "Mensagem"])
        await expect(
            page.getByRole("row", { name: `${label} ${link}` })
        ).toBeVisible()
    await expect(page.locator('a[href*="example.com"]')).toHaveCount(0)
})

test("no celular, uma palavra enorme não alarga o e-mail de backup", async ({
    page,
    request,
}) => {
    const data = { ...lead(), mensagem: "x".repeat(300) }
    await setScenario(data.nome, { status: 500 })
    await post(request, body(data))
    await page.setViewportSize({ width: 375, height: 800 })
    await openBackup(page, data.nome)

    expect(
        await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBeLessThanOrEqual(375)
})

test("o e-mail de backup vai para cada endereço configurado", async ({
    request,
}) => {
    const data = lead()
    await setScenario(data.nome, { status: 500 })
    await post(request, body(data))

    await expect
        .poll(() => backupRecipients(data.nome))
        .toBe("backup@example.com, copy@example.com")
})

test("o backup não é usado quando o n8n aceita", async ({ request }) => {
    const data = lead()
    await post(request, body(data))
    await expectBackups(data.nome, 0)
})

test("avisa quando nem o n8n nem o backup aceitam", async ({ request }) => {
    const data = body()
    await setScenario(data.nome, { status: 500 })
    const response = await post(request, data, { site: NO_EMAIL_URL })
    expect(response.status()).toBe(502)
    expect(await response.json()).toEqual({ success: false, reason: "failed" })
})

test("a produção recusa o webhook da homologação, sem entregar", async ({
    request,
}) => {
    const data = body()
    const response = await post(request, data, { site: WRONG_WEBHOOK_URL })
    expect(response.status()).toBe(503)
    expect(await response.json()).toEqual({
        success: false,
        reason: "unavailable",
    })
    expect(await deliveries(data.nome)).toHaveLength(0)
    await expectBackups(data.nome, 0)
})

test("a homologação entrega ao webhook dela", async ({ request }) => {
    const data = body()
    const response = await post(request, data, { site: stagingURL })
    expect(response.status()).toBe(200)
    expect(response.headers()["x-robots-tag"]).toBe("noindex, nofollow")
    const [{ path }] = await deliveries(data.nome)
    expect(path).toBe("/webhook/staging/contato")
})
