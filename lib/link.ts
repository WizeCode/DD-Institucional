/** A link as the content describes it. */
export interface Link {
    label: string
    href: string
}

export interface MenuItem extends Link {
    submenu?: Link[]
}
