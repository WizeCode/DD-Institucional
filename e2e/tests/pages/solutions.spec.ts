import { phoneCountry } from "../../contract/phone-country"
import { checkPage } from "../../support/check-page"
import { baseURL } from "../../support/env"
import { expect, test } from "../../support/test"
import { TURNSTILE } from "../../support/turnstile"

const DESCRIPTION =
    "A Derivada oferece soluções completas em serviços elétricos, energia solar, automação e climatização com uma mão de obra qualificada. Segurança, eficiência e 5 anos de mercado."

const WHATSAPP =
    "https://wa.me/5534996325270?text=" +
    encodeURIComponent(
        "Olá, Derivada Engenharia! Gostaria de solicitar um orçamento para seus serviços elétricos."
    )

const solutions = [
    { name: "Climatização", slug: "climatizacao" },
    { name: "Segurança", slug: "seguranca" },
    { name: "Automação", slug: "automacao" },
    { name: "Energia Solar", slug: "energia-solar" },
    { name: "Quadro Elétrico", slug: "quadro-eletrico" },
    { name: "Instalação Elétrica", slug: "instalacao-eletrica" },
]

for (const { name, slug } of solutions) {
    checkPage({
        path: `/solucoes/${slug}`,
        reference: `solucoes-${slug}`,
        title: `${name} | Derivada Engenharia`,
        description: DESCRIPTION,
        heading: name.toUpperCase(),
        textDifferences: [phoneCountry],
    })

    test(`em ${name}, os botões levam ao WhatsApp e às Soluções`, async ({
        page,
    }) => {
        await page.goto(`/solucoes/${slug}`)
        for (const { name, href } of [
            { name: "Solicitar Orçamento", href: WHATSAPP },
            { name: "Nossas Soluções", href: "/#solucoes" },
        ])
            await expect(
                page.getByRole("main").getByRole("link", { name, exact: true })
            ).toHaveAttribute("href", href)
    })

    test(`em ${name}, as quatro imagens vêm do próprio site`, async ({
        page,
    }) => {
        const origins = new Set<string>()
        page.on("request", (request) =>
            origins.add(new URL(request.url()).origin)
        )
        await page.goto(`/solucoes/${slug}`)
        const images = page.getByRole("main").locator("img")
        await expect(images).toHaveCount(4)
        for (const image of await images.all()) {
            await image.scrollIntoViewIfNeeded()
            await expect
                .poll(() =>
                    image.evaluate(
                        (node: HTMLImageElement) => node.naturalWidth
                    )
                )
                .toBeGreaterThan(0)
        }
        // The form asks for Turnstile when the visitor gets close to it.
        origins.delete(TURNSTILE)
        expect([...origins]).toEqual([new URL(baseURL).origin])
    })
}
