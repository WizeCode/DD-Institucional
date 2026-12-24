import { siteContact } from "@/lib/social"
import type { FormErrorData } from "@/site/components/forms/form-error"
import type { SecurityCheckData } from "@/site/components/forms/security-check"
import type { WhatsappHintData } from "@/site/components/forms/whatsapp-hint"

const TURNSTILE_DOMAIN = "challenges.cloudflare.com"

const whatsapp: WhatsappHintData = {
    before: "Se preferir, ",
    link: {
        label: "fale com a gente pelo WhatsApp",
        href: siteContact.whatsapp.href,
    },
    after: ".",
}

export const securityCheck: SecurityCheckData = {
    checking: "Verificando segurança...",
    errorCode: "Código do erro:",
    failures: {
        blocked: {
            title: "A verificação de segurança foi bloqueada.",
            howToFix: `Isso costuma ser causado por uma extensão de bloqueio de anúncios, uma VPN ou um firewall. Libere o domínio ${TURNSTILE_DOMAIN} e recarregue a página, ou tente por uma janela anônima.`,
        },
        browser: {
            title: "Seu navegador não é compatível com a verificação de segurança.",
            howToFix:
                "Atualize o navegador para a versão mais recente, ou abra esta página no Chrome, Firefox ou Edge.",
        },
        error: {
            title: "Não conseguimos concluir a verificação de segurança.",
            howToFix: `Recarregue a página e tente novamente. Se o erro continuar, libere o domínio ${TURNSTILE_DOMAIN} nas suas extensões de bloqueio ou use outro navegador.`,
        },
    },
    whatsapp,
}

export const formError: FormErrorData = {
    messages: {
        invalid:
            "Não foi possível enviar: algum campo não foi aceito. Confira os dados e tente novamente.",
        security: `Falha na verificação de segurança. Seus dados foram mantidos: espere o botão liberar e envie de novo. Se continuar, recarregue a página, libere o domínio ${TURNSTILE_DOMAIN} nas suas extensões de bloqueio ou use outro navegador.`,
        unavailable:
            "Não foi possível enviar agora. Seus dados foram mantidos.",
        failed: "Não foi possível enviar. Seus dados foram mantidos: tente novamente.",
    },
    whatsapp,
}
