/** Addresses the WordPress site answered and this one does not have. */
export const oldAddresses: { from: string; to: string }[] = [
    // The sitemap of the SEO plugin, and the ones it redirected.
    ...[
        "/sitemaps.xml",
        "/sitemap_index.xml",
        "/wp-sitemap.xml",
        "/page-sitemap.xml",
        "/page-sitemap1.xml",
    ].map((from) => ({ from, to: "/sitemap.xml" })),
    // Old page addresses that still redirect. WordPress sent the last two to
    // the wrong Solução. Its links ended in a slash.
    ...[
        { from: "/home", to: "/" },
        { from: "/climatizacao", to: "/solucoes/climatizacao" },
        { from: "/automacao", to: "/solucoes/automacao" },
        { from: "/energia-solar", to: "/solucoes/energia-solar" },
        { from: "/quadro-eletrico", to: "/solucoes/quadro-eletrico" },
    ].flatMap(({ from, to }) => [
        { from, to },
        { from: `${from}/`, to },
    ]),
]
