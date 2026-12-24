/** Single source of the company's contact channels. */

const WHATSAPP_NUMBER = "5534996325270"

/** How every link to WhatsApp starts. */
export const WHATSAPP_ORIGIN = "https://wa.me"

/** WhatsApp link with the message already filled in. */
export function whatsappUrl(message: string): string {
    return `${WHATSAPP_ORIGIN}/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export const siteContact = {
    whatsapp: {
        href: whatsappUrl(
            "Olá, Derivada Engenharia! Gostaria de solicitar um orçamento para seus serviços elétricos."
        ),
    },
    phone: {
        display: "(34) 9.9632-5270",
        href: "tel:34996325270",
        international: `+${WHATSAPP_NUMBER}`,
    },
    // The address is shown without its domain, as in the WordPress site.
    email: {
        display: "derivadaengenharia.br",
        href: "mailto:derivadaengenharia.br@gmail.com",
        address: "derivadaengenharia.br@gmail.com",
    },
    /** What the visitor reads and what search engines receive. */
    hours: {
        display: ["Segunda a Sábado: 08h às 18h", "Domingo: Fechado"],
        days: [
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
    instagram: {
        display: "@derivada_engenharia",
        href: "https://www.instagram.com/derivada_engenharia/",
    },
    /**
     * Where the Avaliações come from: the company's profile, with the reviews
     * open. The browser's session parameters are left out on purpose.
     */
    googleProfile: {
        href: "https://www.google.com/maps/place/Derivada+Engenharia/@-18.9762568,-49.4706493,17z/data=!4m8!3m7!1s0x20413060b0484519:0x4b0e78280be846ea!8m2!3d-18.9762619!4d-49.4680744!9m1!1b1!16s%2Fg%2F11xg55xfqg",
    },
}
