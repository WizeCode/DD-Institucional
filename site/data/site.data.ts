import type { TagManagerData } from "@/site/components/layout/consent-mode.astro"

/**
 * The client's GTM container. It stays off in staging and in tests, so that they
 * do not count as conversions. To turn it on there, add the host to the list.
 */
export const tagManager: TagManagerData = {
    id: "GTM-WTX8CZ8B",
    hosts: ["www.derivadaengenharia.com"],
}

/** Defaults of every page's `<head>`. */
export const siteMetadata = {
    name: "Derivada Engenharia",
    /** The home page in the trail search engines show. */
    homeName: "Home",
    description:
        "A Derivada oferece soluções completas em serviços elétricos, energia solar, automação e climatização com uma mão de obra qualificada. Segurança, eficiência e 5 anos de mercado.",
}
