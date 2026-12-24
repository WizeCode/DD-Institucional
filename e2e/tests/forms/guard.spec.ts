import { body, post } from "../../support/forms"
import { submissionBlock } from "../../support/submission-guard"
import { expect, test } from "../../support/test"

test("a trava recusa produção, mesmo se alguém a liberar", () => {
    const allowed =
        "www.derivadaengenharia.com,derivadaengenharia.com,www.derivadaengenharia.com."
    for (const url of [
        "https://www.derivadaengenharia.com",
        "https://derivadaengenharia.com/api/contato",
        "http://www.derivadaengenharia.com:80",
        "https://WWW.DerivadaEngenharia.com",
        "https://www.derivadaengenharia.com./api/contato",
    ])
        expect(submissionBlock(url, allowed), url).toContain("produção")
})

test("a trava só libera o site da suíte e o que foi autorizado", () => {
    const staging = "https://staging.example.com"
    expect(submissionBlock("http://127.0.0.1:3200")).toBeNull()
    // A dev server may be pointing to the real automation.
    expect(submissionBlock("http://localhost:4321", "")).not.toBeNull()
    expect(submissionBlock(staging, "")).not.toBeNull()
    expect(submissionBlock(staging, "staging.example.com")).toBeNull()
})

test("nenhum pedido sai da suíte para um endereço proibido", async ({
    request,
}) => {
    // Nobody listens there: if the guard broke, nothing would be delivered.
    await expect(
        post(request, body(), { site: "http://127.0.0.1:9" })
    ).rejects.toThrow("bloqueado")
})
