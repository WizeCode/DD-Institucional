/** A link as the content describes it. */
export interface Link {
    label: string
    href: string
}

export interface MenuItem extends Link {
    submenu?: Link[]
}

/**
 * The link to a section of the home page (`/#contato`), pointing to this page
 * instead when it has a section of its own with that name.
 */
export function toOwnSection<T extends Link>(
    link: T,
    ownSections: string[]
): T {
    const section = link.href.replace(/^\/#/, "")
    return ownSections.includes(section)
        ? { ...link, href: `#${section}` }
        : link
}
