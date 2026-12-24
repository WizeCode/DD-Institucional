import type { Difference } from "./differences"

/** On the home page and on every Solução page. */
export const phoneCountry: Difference = {
    reason: "O telefone não tem mais a escolha de país: só aceita números brasileiros (#7).",
    before: "Telefone *\nBrazil +55\n",
    after: "Telefone *\n",
}
