import { expected, type Difference } from "../../contract/differences"
import { expect, test } from "../../support/test"

const search: Difference<{ hint: string; wayBack: string }> = {
    reason: "404: a busca do WordPress não existe no site novo. No lugar dela, a página oferece um link para o início (#2).",
    before: { hint: "Talvez tente uma Pesquisa?", wayBack: "Pesquisar" },
    after: { hint: "", wayBack: "Voltar para o início" },
}

const title: Difference = {
    reason: "404: o título da aba estava em inglês, por falta de tradução do WordPress. Agora está em português, como o resto do site (#2).",
    before: "404 - Page not found - Derivada Engenharia",
    after: "Página não encontrada | Derivada Engenharia",
}

// `/solucoes` never had a page of its own.
for (const path of [
    "/endereco-que-nao-existe",
    "/endereco/que/nao-existe",
    "/solucoes",
]) {
    test(`${path} mostra a página 404 com caminho de volta`, async ({
        page,
        request,
    }) => {
        // As a crawler asks, and then as a browser does.
        const response = await request.get(path, { maxRedirects: 0 })
        expect(response.status()).toBe(404)
        expect((await page.goto(path))?.status()).toBe(404)

        const main = page.getByRole("main")
        await expect(
            main.getByRole("heading", {
                level: 1,
                name: "Oops! Página Não Encontrada.",
            })
        ).toBeVisible()
        await expect(main).toContainText(
            "Parece que nada foi encontrado neste Local."
        )
        const { wayBack } = expected(search)
        await main.getByRole("link", { name: wayBack }).click()
        await expect(page).toHaveURL("/")
    })
}

test("a página 404 fica fora dos buscadores e sem endereço canônico", async ({
    page,
}) => {
    await page.goto("/endereco-que-nao-existe")
    await expect(page).toHaveTitle(expected(title))
    await expect(page.locator("meta[name=robots]")).toHaveAttribute(
        "content",
        "noindex"
    )
    await expect(page.locator("link[rel=canonical]")).toHaveCount(0)
})
