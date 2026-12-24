import { InstagramIcon, WhatsappIcon } from "./custom-icons"

/**
 * Registry of icons. Content refers to an icon by name (`icon: "whatsapp"`) and
 * components translate it with `icons[name]`. A new icon is a new line here.
 */
export const icons = {
    whatsapp: WhatsappIcon,
    instagram: InstagramIcon,
} as const

export type IconName = keyof typeof icons
