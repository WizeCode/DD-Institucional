import type { NotFoundData } from "@/site/components/templates/not-found.astro"

export const metadata = { title: "Página não encontrada | Derivada Engenharia" }

export const content: NotFoundData = {
    title: "Oops! Página Não Encontrada.",
    description: "Parece que nada foi encontrado neste Local.",
    link: { label: "Voltar para o início", href: "/" },
}
