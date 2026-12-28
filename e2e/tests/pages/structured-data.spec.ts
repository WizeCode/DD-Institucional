import type { Page } from "@playwright/test"
import { expected, type Difference } from "../../contract/differences"
import { expect, test } from "../../support/test"

const ORIGIN = "https://www.derivadaengenharia.com"
const COMPANY_ID = `${ORIGIN}/#Organization`

const pages = [
    { path: "/", name: "Home" },
    { path: "/politica-de-privacidade", name: "Política de Privacidade" },
    { path: "/solucoes/automacao", name: "Automação" },
    { path: "/solucoes/climatizacao", name: "Climatização" },
    { path: "/solucoes/energia-solar", name: "Energia Solar" },
    { path: "/solucoes/instalacao-eletrica", name: "Instalação Elétrica" },
    { path: "/solucoes/quadro-eletrico", name: "Quadro Elétrico" },
    { path: "/solucoes/seguranca", name: "Segurança" },
]

const companyName: Difference = {
    reason: "Dados estruturados: a organização estava sem nome (#11).",
    before: "",
    after: "Derivada Engenharia",
}

const companyTypes: Difference<string[]> = {
    reason: "Dados estruturados: a organização passa a ser empresa local e eletricista (a categoria do perfil no Google), com contato, endereço e horário que o site já publica (#11).",
    before: ["Organization"],
    after: ["LocalBusiness", "Electrician"],
}

async function structuredData(page: Page) {
    const blocks = await page
        .locator('script[type="application/ld+json"]')
        .allTextContents()
    return blocks.flatMap((block) => JSON.parse(block))
}

for (const { path } of pages)
    test(`${path} apresenta a empresa local, com o que o site publica`, async ({
        page,
    }) => {
        await page.goto(path)
        const [company] = await structuredData(page)
        expect(company).toEqual({
            "@context": "https://schema.org",
            "@type": expected(companyTypes),
            "@id": COMPANY_ID,
            name: expected(companyName),
            description:
                "A Derivada oferece soluções completas em serviços elétricos, energia solar, automação e climatização com uma mão de obra qualificada. Segurança, eficiência e 5 anos de mercado.",
            url: `${ORIGIN}/`,
            logo: `${ORIGIN}/ico/favicon-192x192.png`,
            image: `${ORIGIN}/ico/favicon-192x192.png`,
            telephone: "+5534996325270",
            email: "derivadaengenharia.br@gmail.com",
            address: {
                "@type": "PostalAddress",
                streetAddress: "Avenida Dezessete, 1727 – Centro",
                addressLocality: "Ituiutaba",
                addressRegion: "MG",
                postalCode: "38300-132",
                addressCountry: "BR",
            },
            openingHoursSpecification: {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: [
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                ],
                opens: "08:00",
                closes: "18:00",
            },
            sameAs: ["https://www.instagram.com/derivada_engenharia/"],
        })
    })

test("o logotipo dos dados estruturados existe", async ({ page, request }) => {
    await page.goto("/")
    const [company] = await structuredData(page)
    const response = await request.get(new URL(company.logo).pathname)
    expect(response.status()).toBe(200)
    expect(response.headers()["content-type"]).toBe("image/png")
})

const publisher: Difference = {
    reason: "Dados estruturados: quem publica a página era um usuário do WordPress; agora é a empresa (#11).",
    // Not the name itself: it is a person's, and this repository is public.
    before: "nome de um usuário do WordPress",
    after: COMPANY_ID,
}

const language: Difference = {
    reason: "Dados estruturados: o idioma usava um código fora do padrão (#11).",
    before: "pt_BR",
    after: "pt-BR",
}

const types: Difference<{ home: string[]; others: string[] }> = {
    reason: "Dados estruturados: sai a busca, que não existe no site, e a home deixa de ter uma trilha que repetia ela mesma (#11).",
    before: {
        home: ["WebSite", "WebPage", "BreadcrumbList", "SearchAction"],
        others: ["WebSite", "WebPage", "BreadcrumbList", "SearchAction"],
    },
    after: {
        home: ["WebSite", "WebPage"],
        others: ["WebSite", "WebPage", "BreadcrumbList"],
    },
}

for (const { path, name } of pages)
    test(`${path} descreve o site, a página e a trilha até ela`, async ({
        page,
    }) => {
        await page.goto(path)
        const [, ...items] = await structuredData(page)
        const { home, others } = expected(types)
        expect(items.map((item) => item["@type"])).toEqual(
            path === "/" ? home : others
        )

        const [website, webPage, breadcrumb] = items
        const inLanguage = expected(language)
        const company = { "@id": expected(publisher) }
        expect(website).toEqual({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id": `${ORIGIN}/#website`,
            name: "Derivada Engenharia",
            url: `${ORIGIN}/`,
            inLanguage,
            publisher: company,
        })
        expect(webPage).toEqual({
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": `${ORIGIN}${path}#webpage`,
            name,
            url: `${ORIGIN}${path}`,
            description: await page
                .locator("meta[name=description]")
                .getAttribute("content"),
            inLanguage,
            isPartOf: { "@id": `${ORIGIN}/#website` },
            publisher: company,
        })
        if (path === "/") return
        expect(breadcrumb).toEqual({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "@id": `${ORIGIN}${path}#breadcrumblist`,
            itemListElement: [
                {
                    "@type": "ListItem",
                    position: 1,
                    name: "Home",
                    item: `${ORIGIN}/`,
                },
                {
                    "@type": "ListItem",
                    position: 2,
                    name,
                    item: `${ORIGIN}${path}`,
                },
            ],
        })
    })

test("a página 404 não tem dados estruturados", async ({ page }) => {
    await page.goto("/endereco-que-nao-existe")
    expect(await structuredData(page)).toEqual([])
})
