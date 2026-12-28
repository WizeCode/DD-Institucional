import { checkPage } from "../../support/check-page"

checkPage({
    path: "/politica-de-privacidade",
    reference: "politica-de-privacidade",
    title: "Política de Privacidade | Derivada Engenharia",
    description:
        "A Derivada oferece soluções completas em serviços elétricos, energia solar, automação e climatização com uma mão de obra qualificada. Segurança, eficiência e 5 anos de mercado.",
    heading: "POLÍTICA DE PRIVACIDADE DA DERIVADA ENGENHARIA",
    textDifferences: [
        {
            reason: "O cliente confirmou, em 28/12/2026, que o endereço certo é o da Avenida Dezessete; o do WordPress estava errado.",
            before: "Rua Segunda, 1088 – Natal",
            after: "Avenida Dezessete, 1727 – Centro",
        },
    ],
})
