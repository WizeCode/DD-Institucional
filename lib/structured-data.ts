import { siteContact } from "./social"

const BASE_URL = "https://www.derivadaengenharia.com"
const COMPANY_ID = `${BASE_URL}/#Organization`
const WEBSITE_ID = `${BASE_URL}/#website`
const LOGO = `${BASE_URL}/ico/favicon-192x192.png`

/**
 * The company, on every page. Only what the site already publishes goes here.
 *
 * `Electrician` is the category of the company's Google profile.
 *
 * The address must stay the same here, in the privacy policy and in the Google
 * profile. The client confirmed it on 2026-12-28.
 */
export const companySchema = ({
    name,
    description,
}: {
    name: string
    description: string
}) => ({
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "Electrician"],
    "@id": COMPANY_ID,
    name,
    description,
    url: `${BASE_URL}/`,
    logo: LOGO,
    image: LOGO,
    telephone: siteContact.phone.international,
    email: siteContact.email.address,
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
        dayOfWeek: siteContact.hours.days,
        opens: siteContact.hours.opens,
        closes: siteContact.hours.closes,
    },
    sameAs: [siteContact.instagram.href],
})

/** The site, the page and, outside the home page, the trail that leads to it. */
export const pageSchemas = (
    site: { name: string; homeName: string },
    page: { name: string; description: string; path: string }
) => {
    const url = `${BASE_URL}${page.path}`
    const shared = {
        "@context": "https://schema.org",
        inLanguage: "pt-BR",
        publisher: { "@id": COMPANY_ID },
    }
    return [
        {
            ...shared,
            "@type": "WebSite",
            "@id": WEBSITE_ID,
            name: site.name,
            url: `${BASE_URL}/`,
        },
        {
            ...shared,
            "@type": "WebPage",
            "@id": `${url}#webpage`,
            name: page.name,
            url,
            description: page.description,
            isPartOf: { "@id": WEBSITE_ID },
        },
        ...(page.path === "/"
            ? []
            : [
                  {
                      "@context": "https://schema.org",
                      "@type": "BreadcrumbList",
                      "@id": `${url}#breadcrumblist`,
                      itemListElement: [
                          { name: site.homeName, path: "/" },
                          page,
                      ].map(({ name, path }, index) => ({
                          "@type": "ListItem",
                          position: index + 1,
                          name,
                          item: `${BASE_URL}${path}`,
                      })),
                  },
              ]),
    ]
}
