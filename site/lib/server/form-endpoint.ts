import { waitUntil } from "cloudflare:workers"
import type { APIRoute } from "astro"
import type { z } from "zod"
import { deliver, type Submission } from "@/lib/delivery"
import { tokenRefusal, UNAVAILABLE } from "@/lib/turnstile/verify"
import type { FormFailure, FormResult } from "@/site/lib/forms"
import { isPreview, log, readFormsConfig } from "./config"

interface FormEndpoint<Schema extends z.ZodType> {
    form: Submission["form"]
    /** Of the data, without the Turnstile token that comes with it. */
    schema: Schema
    toFields: (data: z.output<Schema>) => Submission["fields"]
}

const MAX_BYTES = 64 * 1024

const STATUS: Record<FormFailure, number> = {
    invalid: 400,
    security: 403,
    failed: 502,
    unavailable: 503,
}

function answer(result: FormResult, status: number, extra?: HeadersInit) {
    const headers = new Headers(extra)
    headers.set("Cache-Control", "no-store")
    // These responses do not go through `_headers`.
    if (isPreview) headers.set("X-Robots-Tag", "noindex, nofollow")
    return Response.json(result, { status, headers })
}

const refuse = (
    reason: FormFailure,
    status = STATUS[reason],
    headers?: HeadersInit
) => answer({ success: false, reason }, status, headers)

/**
 * `null` when the request is too large. The size declared by the client is not
 * trusted: counts what arrives.
 */
async function readBody(request: Request) {
    const decoder = new TextDecoder()
    let size = 0
    let body = ""
    for await (const chunk of (request.body ??
        []) as unknown as AsyncIterable<Uint8Array>) {
        size += chunk.byteLength
        if (size > MAX_BYTES) return null
        body += decoder.decode(chunk, { stream: true })
    }
    return body + decoder.decode()
}

function parseObject(body: string): Record<string, unknown> {
    try {
        return { ...JSON.parse(body) }
    } catch {
        return {}
    }
}

/**
 * Route that receives a form: validates, checks Turnstile, then delivers.
 *
 * ```ts
 * export const prerender = false
 * export const ALL = formEndpoint({ form: "contato", … })
 * ```
 */
export function formEndpoint<Schema extends z.ZodType>({
    form,
    schema,
    toFields,
}: FormEndpoint<Schema>): APIRoute {
    async function handle(request: Request) {
        if (request.method !== "POST")
            return refuse("invalid", 405, { Allow: "POST" })
        // Browsers always send it in a POST; other sites cannot fake it.
        if (request.headers.get("origin") !== new URL(request.url).origin)
            return refuse("invalid", 403)
        const type = request.headers.get("content-type") ?? ""
        if (type.split(";")[0].trim().toLowerCase() !== "application/json")
            return refuse("invalid", 415)
        const body = await readBody(request)
        if (body === null) return refuse("invalid", 413)

        const { token, ...input } = parseObject(body)
        const { data, success } = schema.safeParse(input)
        if (!success) return refuse("invalid")

        const config = readFormsConfig()
        if (!config) return refuse("unavailable")

        const refusal = await tokenRefusal(
            typeof token === "string" ? token : "",
            config.turnstile
        )
        if (refusal) {
            log("turnstile_refused", { form, reason: refusal })
            return refuse(refusal === UNAVAILABLE ? "unavailable" : "security")
        }

        const delivery = deliver(
            { form, fields: toFields(data) },
            config.destinations
        )
        // Goes on to the backup even if the visitor leaves while n8n is slow.
        waitUntil(delivery)
        const delivered = await delivery
        return delivered ? answer({ success: true }, 200) : refuse("failed")
    }

    return async ({ request }) => {
        try {
            return await handle(request)
        } catch (error) {
            // The message may hold what the visitor typed.
            log("unexpected_error", {
                form,
                reason: error instanceof Error ? error.name : "unknown",
            })
            return refuse("failed", 500)
        }
    }
}
