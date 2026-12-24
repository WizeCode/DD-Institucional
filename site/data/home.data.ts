import type { IconName } from "@/lib/icons"
import { siteContact } from "@/lib/social"
import { solutions as solutionCatalog } from "@/lib/solutions"
import automacao from "@/site/assets/home/automacao.jpg"
import climatizacao from "@/site/assets/home/climatizacao.jpg"
import energiaSolar from "@/site/assets/home/energia-solar.jpg"
import equipe from "@/site/assets/home/equipe.jpg"
import heroImage from "@/site/assets/home/hero.jpg"
import instalacaoEletrica from "@/site/assets/home/instalacao-eletrica.jpg"
import quadroEletrico from "@/site/assets/home/quadro-eletrico.jpg"
import seguranca from "@/site/assets/home/seguranca.jpg"
import logo from "@/site/assets/logo-horizontal.png"
import grazieleD from "@/site/assets/reviews/graziele-d.png"
import guilhermeY from "@/site/assets/reviews/guilherme-y.png"
import lilianG from "@/site/assets/reviews/lilian-g.png"
import paulH from "@/site/assets/reviews/paul-h.png"
import pauloC from "@/site/assets/reviews/paulo-c.png"
import ruanL from "@/site/assets/reviews/ruan-l.png"
import type { AboutData } from "@/site/components/sections/about.astro"
import type { ContactData } from "@/site/components/sections/contact.astro"
import type { HeroImageData } from "@/site/components/sections/hero-image.astro"
import type { ReviewsData } from "@/site/components/sections/reviews.astro"
import type { SolutionsData } from "@/site/components/sections/solutions.astro"
import type { StatsData } from "@/site/components/sections/stats.astro"
import type { CoverImageData } from "@/site/components/ui/cover-image.astro"

export const metadata = { title: "Derivada Serviços Elétricos" }

export const hero: HeroImageData = {
    title: "*SERVIÇOS ELÉTRICOS*\nESPECIALIZADOS",
    primary: { label: "Solicitar Orçamento", href: "/#contato" },
    secondary: { label: "Nossas Soluções", href: "/#solucoes" },
    image: { src: heroImage, alt: "", position: "50% 54%" },
}

const solutionCards: Record<
    (typeof solutionCatalog)[number]["name"],
    { description: string; icon: IconName; image: CoverImageData }
> = {
    Climatização: {
        description:
            "Sistemas de ar condicionado e climatização para ambientes residenciais e comerciais.",
        icon: "wind",
        image: { src: climatizacao, alt: "", position: "50% 50%" },
    },
    Segurança: {
        description:
            "Sistemas de câmeras, alarmes e controle de acesso para máxima proteção.",
        icon: "shield",
        image: { src: seguranca, alt: "", position: "50% 50%" },
    },
    Automação: {
        description:
            "Automação residencial e predial para conforto e eficiência inteligente.",
        icon: "cpu",
        image: { src: automacao, alt: "", position: "50% 50%" },
    },
    "Energia Solar": {
        description:
            "Sistemas fotovoltaicos para economia e sustentabilidade energética.",
        icon: "sun",
        image: { src: energiaSolar, alt: "", position: "50% 70%" },
    },
    "Quadro Elétrico": {
        description:
            "Montagem e manutenção de quadros elétricos seguros e eficientes.",
        icon: "circuit",
        image: { src: quadroEletrico, alt: "", position: "50% 50%" },
    },
    "Instalação Elétrica": {
        description:
            "Instalações elétricas completas com padrões de segurança e qualidade.",
        icon: "zap",
        image: { src: instalacaoEletrica, alt: "", position: "25% 50%" },
    },
}

export const solutions: SolutionsData = {
    title: "NOSSAS SOLUÇÕES",
    description:
        "Oferecemos um portfólio completo de serviços especializados para atender todas as necessidades do seu projeto.",
    linkLabel: "Saiba mais",
    items: solutionCatalog.map((solution) => ({
        ...solution,
        ...solutionCards[solution.name],
    })),
}

export const about: AboutData = {
    title: "SOBRE NÓS",
    paragraphs: [
        "Somos uma empresa especializada em soluções tecnológicas e de infraestrutura, oferecendo serviços completos de climatização, segurança, automação, energia solar e instalações elétricas.",
        "Nossa missão é proporcional conforto, segurança e eficiência energética através de projetos personalizados que atendem às necessidades específicas de cada cliente, sempre com os mais altos padrões de qualidade.",
    ],
    highlights: [
        {
            icon: "star",
            title: "Experiência Comprovada",
            description: "Mais de 5 anos de expertise no mercado",
        },
        {
            icon: "users",
            title: "Equipe Qualificada",
            description: "Profissionais certificados e altamente capacitados",
        },
        {
            icon: "check",
            title: "Qualidade Garantida",
            description: "Compromisso com a excelência em cada projeto",
        },
        {
            icon: "graph",
            title: "Inovação Constante",
            description: "Tecnologia de ponta e soluções inovadoras",
        },
    ],
    image: {
        src: equipe,
        alt: "Equipe da Derivada Engenharia",
        position: "50% 20%",
    },
    logo: { src: logo, alt: "" },
}

export const stats: StatsData = {
    items: [
        { value: "150+", label: "Projetos Concluídos" },
        { value: "100%", label: "Satisfação dos Clientes" },
        { value: "5+", label: "Anos de Experiência" },
        { value: "4+", label: "Profissionais" },
    ],
}

const fiveStars = { rating: 5, ratingLabel: "5 de 5 estrelas" }

export const reviews: ReviewsData = {
    title: "AVALIAÇÕES",
    description: "O que nossos clientes dizem sobre nosso trabalho.",
    items: [
        {
            author: "Ruan L",
            photo: ruanL,
            ...fiveStars,
            text: "Qualidade, recomendo!!!",
        },
        {
            author: "Paulo C",
            photo: pauloC,
            ...fiveStars,
            text: "Serviço de ótima qualidade. Eles tem de cara meninos ainda, mais são muito inteligentes e competentes no que fazem. Passaram fiação, retiraram gambiarras do eletricista anterior, fizeram várias instalações elétricas. Tudo funcionando perfeitamente! Recomendado a todos!",
        },
        {
            author: "Graziele D",
            photo: grazieleD,
            ...fiveStars,
            text: "Serviço excelente 5 estrelas trocaram a fiação aqui de casa e n deu nenhum problema resolveu o problema completamente só vou contratar os serviços deles agora!!!",
        },
        {
            author: "Lílian G",
            photo: lilianG,
            ...fiveStars,
            text: "Serviço de confiança e qualidade. Os meninos são pontuais e muito educados.",
        },
        {
            author: "Paul H",
            photo: paulH,
            ...fiveStars,
            text: "Serviço excelente, muito atencioso, melhor preço.",
        },
        {
            author: "Guilherme Y",
            photo: guilhermeY,
            ...fiveStars,
            text: "Excelente serviço! Contratei a Derivada Engenharia para fazer a instalação elétrica aqui em casa e fiquei muito satisfeito. Pontuais, profissionais e resolveram tudo com segurança e rapidez. Com certeza recomendo para quem precisa de um serviço elétrico de confiança!",
        },
    ],
    expandLabel: "Leia mais",
    collapseLabel: "Esconder",
    profile: {
        label: "Ver avaliações no Google",
        href: siteContact.googleProfile.href,
    },
}

export const contact: ContactData = {
    title: "SOLICITE UM ORÇAMENTO",
    description:
        "Preencha o formulário abaixo e nossa equipe entrará em contato para apresentar a melhor solução para o seu projeto.",
    info: {
        title: "Informações de Contato",
        description:
            "Entre em contato conosco através dos canais abaixo ou preencha o formulário ao lado. Estamos prontos para atendê-lo!",
        channels: [
            {
                icon: "phone",
                label: siteContact.phone.display,
                href: siteContact.phone.href,
            },
            {
                icon: "email",
                label: siteContact.email.display,
                href: siteContact.email.href,
            },
        ],
        hours: {
            title: "Horário de Atendimento",
            lines: ["Segunda a Sábado: 08h às 18h", "Domingo: Fechado"],
        },
    },
}
