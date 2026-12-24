import type { APIRequestContext } from "@playwright/test"
import { baseURL } from "../../support/env"
import { expect, test } from "../../support/test"

test("robots.txt aponta o sitemap e permite os robôs de IA", async ({
    request,
}) => {
    const response = await request.get("/robots.txt")
    expect(response.status()).toBe(200)
    expect(response.headers()["content-type"]).toMatch(/^text\/plain/)
    const lines = (await response.text())
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith("#"))
    expect(lines).toEqual([
        "User-agent: *",
        "Allow: /",
        ...[
            "GPTBot",
            "OAI-SearchBot",
            "ChatGPT-User",
            "ClaudeBot",
            "Claude-SearchBot",
            "Claude-User",
            "PerplexityBot",
            "Perplexity-User",
            "Google-Extended",
            "Applebot-Extended",
            "Amazonbot",
            "meta-externalagent",
            "CCBot",
        ].map((robot) => `User-agent: ${robot}`),
        "Allow: /",
        "Sitemap: https://www.derivadaengenharia.com/sitemap.xml",
    ])
})

test("o sitemap lista as oito páginas, sem barra final", async ({
    request,
}) => {
    const response = await request.get("/sitemap.xml")
    expect(response.status()).toBe(200)
    expect(response.headers()["content-type"]).toMatch(/xml/)
    const locations = [
        ...(await response.text()).matchAll(/<loc>(.*?)<\/loc>/g),
    ].map(([, location]) => location)
    expect(locations.sort()).toEqual([
        "https://www.derivadaengenharia.com/",
        "https://www.derivadaengenharia.com/politica-de-privacidade",
        "https://www.derivadaengenharia.com/solucoes/automacao",
        "https://www.derivadaengenharia.com/solucoes/climatizacao",
        "https://www.derivadaengenharia.com/solucoes/energia-solar",
        "https://www.derivadaengenharia.com/solucoes/instalacao-eletrica",
        "https://www.derivadaengenharia.com/solucoes/quadro-eletrico",
        "https://www.derivadaengenharia.com/solucoes/seguranca",
    ])
})

/** The first answer already is the final address: no chain of redirects. */
async function expectPermanentRedirect(
    request: APIRequestContext,
    from: string,
    to: string
) {
    const response = await request.get(from, { maxRedirects: 0 })
    expect([301, 308], from).toContain(response.status())
    const { pathname } = new URL(response.headers().location, baseURL)
    expect(pathname, from).toBe(to)
}

test("os endereços antigos de sitemap levam ao novo", async ({ request }) => {
    for (const path of [
        "/sitemaps.xml",
        "/sitemap_index.xml",
        "/wp-sitemap.xml",
        "/page-sitemap.xml",
        "/page-sitemap1.xml",
    ])
        await expectPermanentRedirect(request, path, "/sitemap.xml")
})

test("os endereços antigos de página levam à página certa", async ({
    request,
}) => {
    for (const [from, to] of [
        ["/home", "/"],
        ["/climatizacao", "/solucoes/climatizacao"],
        ["/automacao", "/solucoes/automacao"],
        ["/energia-solar", "/solucoes/energia-solar"],
        ["/quadro-eletrico", "/solucoes/quadro-eletrico"],
    ]) {
        await expectPermanentRedirect(request, from, to)
        await expectPermanentRedirect(request, `${from}/`, to)
    }
})
