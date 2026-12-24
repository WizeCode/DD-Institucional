import { AtSign, GitPullRequest, Wind } from "lucide-react"
import {
    CheckIcon,
    CpuIcon,
    GraphIcon,
    InstagramIcon,
    PhoneIcon,
    ShieldIcon,
    StarIcon,
    SunIcon,
    UsersIcon,
    WhatsappIcon,
    ZapIcon,
} from "./custom-icons"

/**
 * Registry of icons. Content refers to an icon by name (`icon: "whatsapp"`) and
 * components translate it with `icons[name]`. A new icon is a new line here.
 */
export const icons = {
    whatsapp: WhatsappIcon,
    instagram: InstagramIcon,
    phone: PhoneIcon,
    email: AtSign,
    wind: Wind,
    shield: ShieldIcon,
    cpu: CpuIcon,
    sun: SunIcon,
    circuit: GitPullRequest,
    zap: ZapIcon,
    star: StarIcon,
    users: UsersIcon,
    check: CheckIcon,
    graph: GraphIcon,
} as const

export type IconName = keyof typeof icons
