import { stagingURL } from "../../support/env"
import { expect, test } from "../../support/test"

/** One address for each kind of answer the Worker gives. */
const ANSWERS = [
    { kind: "página", path: "/politica-de-privacidade", status: 200 },
    { kind: "arquivo", path: "/ico/favicon-32x32.png", status: 200 },
    {
        kind: "redirecionamento",
        path: "/politica-de-privacidade/",
        status: 308,
    },
    { kind: "página 404", path: "/endereco-que-nao-existe", status: 404 },
    // Made by code, which `_headers` does not reach. A GET sends no form.
    { kind: "rota do formulário", path: "/api/contato", status: 405 },
]

test.skip(
    !stagingURL,
    "compara os dois builds locais; no ar, rode npm run check:staging"
)

for (const { kind, path, status } of ANSWERS) {
    test(`a homologação bloqueia buscadores: ${kind}`, async ({ request }) => {
        const response = await request.get(new URL(path, stagingURL).href, {
            maxRedirects: 0,
        })
        expect(response.status()).toBe(status)
        expect(response.headers()["x-robots-tag"]).toBe("noindex, nofollow")
    })
}

test("a produção não bloqueia buscadores", async ({ request }) => {
    for (const { path } of ANSWERS) {
        const response = await request.get(path, { maxRedirects: 0 })
        expect(response.headers()["x-robots-tag"], path).toBeUndefined()
    }
})
