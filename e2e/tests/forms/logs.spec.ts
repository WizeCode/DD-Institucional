import { randomUUID } from "node:crypto"
import { readFile } from "node:fs/promises"
import { NO_EMAIL_URL, SITE_LOG, WRONG_WEBHOOK_URL } from "../../site/ports.mjs"
import { requireSubmission, setScenario } from "../../support/destinations"
import { baseURL } from "../../support/env"
import { body, post } from "../../support/forms"
import { expect, test } from "../../support/test"

/** Written by the simulated mailbox, not by the site. */
const SIMULATED_EMAIL = /send_email binding called[\s\S]*?\nText: .*/g

test.beforeEach(requireSubmission)

test("cada falha deixa um código no log, sem nenhum dado do Lead", async ({
    request,
}) => {
    const personal = () => ({
        nome: `Pessoa ${randomUUID()}`,
        telefone: `34 9${randomUUID().replace(/\D/g, "").padEnd(8, "1").slice(0, 8)}`,
        cidade: `Cidade ${randomUUID()}`,
        mensagem: `Mensagem ${randomUUID()}`,
    })
    const [backup, lost, refused, unavailable, invalid] = Array.from(
        { length: 5 },
        personal
    )
    // A status of its own tells these lines from those of other tests.
    await setScenario(backup.nome, { status: 521 })
    await setScenario(lost.nome, { status: 522 })
    await post(request, body(backup))
    await post(request, body(lost), { site: NO_EMAIL_URL })
    await post(request, body({ ...refused, token: "refused" }))
    await post(request, body(unavailable), { site: WRONG_WEBHOOK_URL })
    await post(request, body({ ...invalid, servicos: [] }), { site: baseURL })

    const log = async () =>
        (await readFile(SITE_LOG, "utf8")).replace(SIMULATED_EMAIL, "")
    for (const line of [
        { event: "n8n_failed", form: "contato", reason: "http_521" },
        { event: "backup_sent", form: "contato" },
        { event: "n8n_failed", form: "contato", reason: "http_522" },
        {
            event: "backup_failed",
            form: "contato",
            reason: "Error",
        },
        {
            event: "turnstile_refused",
            form: "contato",
            reason: "invalid-input-response",
        },
        { event: "config_wrong_environment", names: "N8N_WEBHOOK_URL" },
    ])
        await expect.poll(log).toContain(JSON.stringify(line))

    const written = await log()
    for (const value of [backup, lost, refused, unavailable, invalid].flatMap(
        (data) => Object.values(data)
    ))
        expect(written).not.toContain(value)
})
