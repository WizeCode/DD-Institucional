/** Single source of the company's contact channels. */

const WHATSAPP_NUMBER = "5534996325270"

/** WhatsApp link with the message already filled in. */
export function whatsappUrl(message: string): string {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export const siteContact = {
    whatsapp: {
        href: whatsappUrl(
            "Olá, Derivada Engenharia! Gostaria de solicitar um orçamento para seus serviços elétricos."
        ),
    },
    phone: { display: "(34) 9.9632-5270", href: "tel:34996325270" },
    // The address is shown without its domain, as in the WordPress site.
    email: {
        display: "derivadaengenharia.br",
        href: "mailto:derivadaengenharia.br@gmail.com",
    },
    instagram: {
        display: "@derivada_engenharia",
        href: "https://www.instagram.com/derivada_engenharia/",
    },
    /**
     * Where the Avaliações come from. For now a search that finds the company:
     * the address of the profile itself is still to be given by the client.
     */
    googleProfile: {
        href: "https://www.google.com/maps/search/?api=1&query=Derivada%20Engenharia%20Ituiutaba%20MG",
    },
}
