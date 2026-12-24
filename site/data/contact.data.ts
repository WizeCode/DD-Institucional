import { siteContact } from "@/lib/social"
import type { ContactData } from "@/site/components/sections/contact.astro"

/** The same on the home page and on every Solução page. */
export const contact: ContactData = {
    title: "SOLICITE UM ORÇAMENTO",
    description:
        "Preencha o formulário abaixo e nossa equipe entrará em contato para apresentar a melhor solução para o seu projeto.",
    info: {
        title: "Informações de Contato",
        description:
            "Entre em contato conosco através dos canais abaixo ou preencha o formulário ao lado. Estamos prontos para atendê-lo!",
        channels: [
            {
                icon: "phone",
                label: siteContact.phone.display,
                href: siteContact.phone.href,
            },
            {
                icon: "email",
                label: siteContact.email.display,
                href: siteContact.email.href,
            },
        ],
        hours: {
            title: "Horário de Atendimento",
            lines: ["Segunda a Sábado: 08h às 18h", "Domingo: Fechado"],
        },
    },
}
