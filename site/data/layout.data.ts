import type { CookieNoticeData } from "@/site/components/layout/cookie-notice.astro"
import type { FooterData } from "@/site/components/layout/footer.astro"
import type { HeaderData } from "@/site/components/layout/header.astro"
import { siteContact } from "@/lib/social"
import { solutions } from "@/lib/solutions"
import logoHorizontal from "@/site/assets/logo-horizontal.png"
import logoVertical from "@/site/assets/logo-vertical.png"

const solutionLinks = solutions.map(({ name, href }) => ({
    label: name.toUpperCase(),
    href,
}))

export const skipLink = {
    label: "Pular para o Conteúdo",
    href: "#conteudo",
}

export const cookieNotice: CookieNoticeData = {
    icon: "cookie",
    title: "Valorizamos sua Privacidade",
    description:
        "Utilizamos cookies para aprimorar sua experiência de navegação, exibir anúncios ou conteúdo personalizado e analisar nosso tráfego. Ao clicar em Aceitar, você concorda com nosso uso de cookies.",
    acceptLabel: "Aceitar",
    refuseLabel: "Negar",
}

export const header: HeaderData = {
    logo: { image: logoHorizontal, alt: "Derivada Engenharia", href: "/" },
    menuLabel: "Principal",
    menu: [
        { label: "HOME", href: "/" },
        { label: "SOLUÇÕES", href: "/#solucoes", submenu: solutionLinks },
        { label: "SOBRE NÓS", href: "/#sobre" },
        { label: "AVALIAÇÕES", href: "/#avaliacoes" },
        { label: "CONTATO", href: "/#contato" },
    ],
    quote: { label: "ORÇAMENTO", href: "/#contato" },
    mobileMenu: {
        title: "Menu",
        openLabel: "Abrir Menu",
        closeLabel: "Fechar Menu",
        quote: { label: "ORÇAMENTO", href: siteContact.whatsapp.href },
    },
}

export const footer: FooterData = {
    logo: { image: logoVertical, alt: "Derivada Engenharia", href: "/" },
    socials: [
        {
            icon: "whatsapp",
            label: "WhatsApp",
            href: siteContact.whatsapp.href,
        },
        {
            icon: "instagram",
            label: "Instagram",
            href: siteContact.instagram.href,
        },
    ],
    sections: [
        {
            title: "*ACESSO* RÁPIDO",
            links: [
                { label: "HOME", href: "/" },
                ...solutionLinks,
                {
                    label: "POLÍTICA DE PRIVACIDADE",
                    href: "/politica-de-privacidade",
                },
            ],
        },
        {
            title: "*CONTATO*",
            links: [
                siteContact.phone,
                siteContact.email,
                siteContact.instagram,
            ].map(({ display, href }) => ({ label: display, href })),
        },
    ],
    credit: {
        before: "Desenvolvido por",
        link: {
            label: "WizeCode",
            href: "https://www.instagram.com/wize.code/",
        },
        after: "© 2026. Derivada Engenharia. Todos os direitos reservados.",
    },
    openCookieNoticeLabel: "Gerenciar Cookies",
}
