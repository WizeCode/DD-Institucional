import type { ContactFormData } from "@/site/components/forms/contact-form"

export const contactForm: ContactFormData = {
    requiredMark: "*",
    fields: {
        name: { label: "Nome Completo", placeholder: "Nikola Tesla" },
        phone: { label: "Telefone", placeholder: "00 12345-6789" },
        city: { label: "Cidade", placeholder: "Ituiutaba, MG" },
        solutions: { label: "Serviço de Interesse" },
        message: {
            label: "Mensagem",
            placeholder: "Conte-nos mais sobre a sua demanda...",
        },
    },
    errors: {
        required: "Este campo é requerido.",
        invalid: "Por favor insira um número de telefone válido",
        tooLong: "Este campo é longo demais.",
    },
    consent: {
        before: "Sim, eu concordo com a ",
        link: {
            label: "Política de Privacidade",
            href: "/politica-de-privacidade",
        },
        after: ".",
        error: "Este consentimento é requerido.",
    },
    submit: { idle: "Enviar Solicitação", sending: "Enviando..." },
    success:
        "Solicitação enviada com sucesso! Em breve nossa equipe entrará em contato.",
}
