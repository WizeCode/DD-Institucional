import type { Difference } from "./differences"

/** On the home page and on every Solução page. */
export const missingForm: Difference = {
    reason: "O formulário ainda não existe; o lugar dele está pronto (chega no #7).",
    before: [
        "Nome Completo *",
        "Telefone *",
        "Brazil +55",
        "Cidade *",
        "Serviço de Interesse *",
        "Climatização",
        "Segurança",
        "Automação",
        "Energia Solar",
        "Quadro Elétrico",
        "Instalação Elétrica",
        "Mensagem",
        "Sim, eu concordo com a Política de Privacidade.",
        "Enviar Solicitação\n",
    ].join("\n"),
    after: "",
}
