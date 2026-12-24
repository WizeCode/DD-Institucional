import { readFile } from "node:fs/promises"
import type { Page } from "@playwright/test"
import { FAKE_WEBHOOK_SECRET, SITE_LOG, STUB_URL } from "../site/ports.mjs"
import { baseURL, stagingURL } from "./env"
import { submissionBlock } from "./submission-guard"
import { expect, test } from "./test"

interface Delivery {
    destination: "n8n" | "backup"
    path?: string
    secret?: string
    contentType?: string
    fields: Record<string, unknown>
    /** Only in the backup: what the client sees in the e-mail. */
    html?: string
}

/**
 * Call at the top of every describe that submits the form. Refuses a forbidden
 * address with a failure; skips, in plain sight, when the destinations are not
 * the simulated ones.
 */
export function requireSubmission() {
    const block = submissionBlock(baseURL)
    if (block) throw new Error(block)
    test.skip(!stagingURL, "sem destinos simulados para conferir")
}

/** How n8n answers this visitor: with a status, late, or (0) not at all. */
export async function setScenario(
    name: string,
    scenario: { status?: number; delayMs?: number }
) {
    const response = await fetch(`${STUB_URL}/control/scenario`, {
        method: "POST",
        body: JSON.stringify({ nome: name, ...scenario }),
    })
    expect(response.ok).toBe(true)
}

async function records(name: string): Promise<Delivery[]> {
    const query = new URLSearchParams({ nome: name })
    const response = await fetch(`${STUB_URL}/control/records?${query}`)
    return response.json()
}

/** What n8n received from this visitor. */
export async function deliveries(name: string) {
    const received = (await records(name)).filter(
        ({ destination }) => destination === "n8n"
    )
    for (const { secret, contentType } of received) {
        expect(secret).toBe(FAKE_WEBHOOK_SECRET)
        expect(contentType).toContain("application/json")
    }
    return received
}

/** Opens the backup e-mail about this visitor, as the client sees it. */
export async function openBackup(page: Page, name: string) {
    // Written after the text version, so it may take a little longer.
    await expect
        .poll(async () => (await expectBackups(name, 1))[0].html)
        .toBeTruthy()
    await page.setContent((await expectBackups(name, 1))[0].html!)
}

/** Longer than the local runtime takes to write a message to disk. */
const MAILBOX_DELAY_MS = 1_000

/**
 * Checks how many backup e-mails there are about this visitor and returns them.
 * The local runtime writes the message to disk after the route has answered, so
 * this waits: for the message to arrive or, for none, for long enough.
 */
export async function expectBackups(name: string, count: number) {
    const read = async () =>
        (await records(name)).filter(
            ({ destination }) => destination === "backup"
        )
    if (count)
        await expect
            .poll(async () => (await read()).length)
            .toBeGreaterThanOrEqual(count)
    else await new Promise((done) => setTimeout(done, MAILBOX_DELAY_MS))
    const kept = await read()
    expect(kept).toHaveLength(count)
    return kept
}

/**
 * Who the backup e-mail about this visitor went to. Only the log of the local
 * runtime has it: the files it writes hold the body of the message.
 */
export async function backupRecipients(name: string) {
    const log = await readFile(SITE_LOG, "utf8")
    const message = log
        .split("send_email binding called")
        .find((entry) => entry.includes(name))
    return message?.match(/^To: (.*)$/m)?.[1]
}
