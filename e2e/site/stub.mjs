// Simulated destinations of the form: Turnstile and n8n. Every test uses a
// visitor name of its own, so parallel tests never interfere.
import { createServer } from "node:http"
import { readMailbox } from "./mailbox.mjs"
import { FAKE_TURNSTILE_SECRET } from "./ports.mjs"

const records = []
const usedTokens = new Set()
/** How n8n treats each visitor; it accepts the ones not listed. */
const scenarios = new Map()

async function readBody(request) {
    const chunks = []
    for await (const chunk of request) chunks.push(chunk)
    return Buffer.concat(chunks).toString("utf8")
}

function reply(response, status, data = {}) {
    response.writeHead(status, { "Content-Type": "application/json" })
    response.end(JSON.stringify(data))
}

/** A token that makes the check itself fail, as in an outage. */
const DOWN_TOKEN = "down"

/** Like the real one: refuses a wrong secret, and a token seen before. */
function verifyToken(body) {
    const form = new URLSearchParams(body)
    const token = form.get("response") ?? ""
    if (form.get("secret") !== FAKE_TURNSTILE_SECRET)
        return { success: false, "error-codes": ["invalid-input-secret"] }
    if (!token.startsWith("valid-"))
        return { success: false, "error-codes": ["invalid-input-response"] }
    if (usedTokens.has(token))
        return { success: false, "error-codes": ["timeout-or-duplicate"] }
    usedTokens.add(token)
    return { success: true }
}

async function handle(request, response) {
    const { pathname, searchParams } = new URL(request.url, "http://stub")

    if (pathname === "/control/records") {
        const name = searchParams.get("nome")
        return reply(response, 200, [
            ...records.filter(({ fields }) => fields.nome === name),
            ...(await readMailbox(name)),
        ])
    }

    const body = await readBody(request)
    if (request.method !== "POST") return reply(response, 404)

    if (pathname === "/control/scenario") {
        const { nome, ...scenario } = JSON.parse(body)
        scenarios.set(nome, scenario)
        return reply(response, 200)
    }

    if (pathname === "/siteverify") {
        if (new URLSearchParams(body).get("response") === DOWN_TOKEN)
            return reply(response, 500)
        return reply(response, 200, verifyToken(body))
    }

    if (pathname.startsWith("/webhook/")) {
        const fields = JSON.parse(body)
        records.push({
            destination: "n8n",
            path: pathname,
            secret: request.headers["x-webhook-secret"],
            contentType: request.headers["content-type"],
            fields,
        })
        const { status = 200, delayMs = 0 } = scenarios.get(fields.nome) ?? {}
        await new Promise((done) => setTimeout(done, delayMs))
        // No status: the connection drops without an answer.
        if (!status) return response.destroy()
        return reply(response, status)
    }

    reply(response, 404)
}

export function startStub(url) {
    const { hostname, port } = new URL(url)
    const server = createServer((request, response) => {
        handle(request, response).catch((error) => {
            console.error("[stub]", error)
            if (!response.headersSent) reply(response, 400)
        })
    })
    return new Promise((resolve, reject) => {
        server.once("error", reject)
        server.listen(Number(port), hostname, () => resolve(server))
    })
}
