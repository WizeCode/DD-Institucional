import type { IconName } from "@/lib/icons"
import { siteContact } from "@/lib/social"
import { solutions } from "@/lib/solutions"
import casaInteligente from "@/site/assets/solutions/automacao/casa-inteligente.jpg"
import controleCentralizado from "@/site/assets/solutions/automacao/controle-centralizado.jpg"
import automacaoHero from "@/site/assets/solutions/automacao/hero.jpg"
import iluminacaoInteligente from "@/site/assets/solutions/automacao/iluminacao-inteligente.jpg"
import edificioComercial from "@/site/assets/solutions/climatizacao/edificio-comercial.jpg"
import climatizacaoHero from "@/site/assets/solutions/climatizacao/hero.jpg"
import lojaComercial from "@/site/assets/solutions/climatizacao/loja-comercial.jpg"
import residenciaModerna from "@/site/assets/solutions/climatizacao/residencia-moderna.jpg"
import energiaSolarHero from "@/site/assets/solutions/energia-solar/hero.jpg"
import residenciaSolar from "@/site/assets/solutions/energia-solar/residencia-solar.jpg"
import sistemaFastTrack from "@/site/assets/solutions/energia-solar/sistema-fast-track.jpg"
import usinaSolarComercial from "@/site/assets/solutions/energia-solar/usina-solar-comercial.jpg"
import instalacaoEletricaHero from "@/site/assets/solutions/instalacao-eletrica/hero.jpg"
import manutencaoPredial from "@/site/assets/solutions/instalacao-eletrica/manutencao-predial.jpg"
import obraComercial from "@/site/assets/solutions/instalacao-eletrica/obra-comercial.jpg"
import projetoResidencial from "@/site/assets/solutions/instalacao-eletrica/projeto-residencial.jpg"
import quadroEletricoHero from "@/site/assets/solutions/quadro-eletrico/hero.jpg"
import painelIndustrial from "@/site/assets/solutions/quadro-eletrico/painel-industrial.jpg"
import quadroComercial from "@/site/assets/solutions/quadro-eletrico/quadro-comercial.jpg"
import quadroResidencial from "@/site/assets/solutions/quadro-eletrico/quadro-residencial.jpg"
import centralDeMonitoramento from "@/site/assets/solutions/seguranca/central-de-monitoramento.jpg"
import condominioEmpresarial from "@/site/assets/solutions/seguranca/condominio-empresarial.jpg"
import segurancaHero from "@/site/assets/solutions/seguranca/hero.jpg"
import sistemaResidencial from "@/site/assets/solutions/seguranca/sistema-residencial.jpg"
import type { BenefitsData } from "@/site/components/sections/benefits.astro"
import type { PortfolioData } from "@/site/components/sections/portfolio.astro"
import type { SolutionPageData } from "@/site/components/templates/solution-page.astro"
import type { CoverImageData } from "@/site/components/ui/cover-image.astro"
import { contact } from "@/site/data/contact.data"

/** What changes from one Solução to another. */
const contents: Record<
    (typeof solutions)[number]["name"],
    {
        icon: IconName
        subtitle: string
        description: string
        image: CoverImageData
        benefits: BenefitsData["items"]
        projects: PortfolioData["items"]
    }
> = {
    Climatização: {
        icon: "wind",
        subtitle: "Conforto térmico em qualquer ambiente",
        description:
            "Oferecemos soluções completas de climatização para ambientes residenciais e comerciais. Nossa equipe especializada realiza instalação, manutenção e assistência técnica de sistemas de ar condicionado de todas as marcas e modelos, garantindo eficiência energética e qualidade do ar.",
        image: { src: climatizacaoHero, alt: "", position: "50% 50%" },
        benefits: [
            {
                icon: "battery",
                title: "Economia de Energia",
                description:
                    "Equipamentos eficientes que reduzem até 40% do consumo de energia elétrica.",
            },
            {
                icon: "userCheck",
                title: "Instalação Profissional",
                description:
                    "Técnicos certificados garantem instalação perfeita e máximo desempenho.",
            },
            {
                icon: "octagon",
                title: "Manutenção Preventiva",
                description:
                    "Planos de manutenção que aumentam a vida útil dos equipamentos.",
            },
            {
                icon: "calendar",
                title: "Garantia Estendida",
                description:
                    "Todos os serviços acompanham garantia de 12 meses.",
            },
            {
                icon: "clock",
                title: "Atendimento 24h",
                description:
                    "Suporte técnico disponível para emergências a qualquer momento.",
            },
            {
                icon: "dollar",
                title: "Consultoria Gratuita",
                description:
                    "Análise técnica para escolha do sistema ideal para seu espaço.",
            },
        ],
        projects: [
            {
                title: "Residência Moderna",
                description:
                    "Instalação de ar-condicionado split em residência moderna, unindo conforto térmico, eficiência e design integrado.",
                image: { src: residenciaModerna, alt: "", position: "50% 50%" },
            },
            {
                title: "Edifício Comercial",
                description:
                    "Climatização em edifício comercial com múltiplas unidades condensadoras, para desempenho em grandes ambientes.",
                image: { src: edificioComercial, alt: "", position: "50% 50%" },
            },
            {
                title: "Loja Comercial",
                description:
                    "Sistema split projetado para conforto, melhor experiência do cliente e desempenho do negócio.",
                image: { src: lojaComercial, alt: "", position: "45% 49%" },
            },
        ],
    },
    Segurança: {
        icon: "shield",
        subtitle: "Proteja o que é mais importante para você",
        description:
            "Especialistas em sistemas de segurança eletrônica, oferecemos soluções integradas de monitoramento e proteção. Instalamos câmeras de vigilância, alarmes, controle de acesso e cercas elétricas para residências e empresas, com tecnologia de ponta e monitoramento remoto 24/7.",
        image: { src: segurancaHero, alt: "", position: "50% 50%" },
        benefits: [
            {
                icon: "mobile",
                title: "Monitoramento Remoto",
                description:
                    "Acesse suas câmeras de qualquer lugar através do smartphone.",
            },
            {
                icon: "image",
                title: "Imagens HD",
                description:
                    "Câmeras de alta definição com visão noturna avançada.",
            },
            {
                icon: "cloudUpload",
                title: "Armazenamento em Nuvem",
                description:
                    "Gravações seguras e acessíveis a qualquer momento.",
            },
            {
                icon: "bell",
                title: "Notificações Inteligentes",
                description:
                    "Alertas instantâneos de eventos detectados pelo sistema.",
            },
            {
                icon: "layers",
                title: "Integração Completa",
                description:
                    "Compatível com sistemas de automação residencial.",
            },
            {
                icon: "checkThin",
                title: "Suporte Técnico",
                description:
                    "Equipe especializada disponível para atendimento.",
            },
        ],
        projects: [
            {
                title: "Sistema Residencial",
                description:
                    "Câmera de monitoramento instalada estrategicamente para vigilância contínua e mais segurança residencial.",
                image: {
                    src: sistemaResidencial,
                    alt: "",
                    position: "50% 45%",
                },
            },
            {
                title: "Condomínio Empresarial",
                description:
                    "Sistema de segurança com câmeras estratégicas para controle de acesso, prevenção de riscos e proteção do condomínio empresarial.",
                image: {
                    src: condominioEmpresarial,
                    alt: "",
                    position: "50% 100%",
                },
            },
            {
                title: "Central de Monitoramento",
                description:
                    "Central de monitoramento com acompanhamento em tempo real e resposta rápida a ocorrências.",
                image: {
                    src: centralDeMonitoramento,
                    alt: "",
                    position: "56% 71%",
                },
            },
        ],
    },
    Automação: {
        icon: "circuit",
        subtitle: "Transforme sua casa em um ambiente inteligente",
        description:
            "Traga o futuro para o seu lar com nossas soluções de automação residencial e comercial. Controle iluminação, climatização, persianas, portões e muito mais através de comandos de voz ou smartphone. Criamos ambientes inteligentes com conforto, segurança e economia de energia.",
        image: { src: automacaoHero, alt: "", position: "50% 40%" },
        benefits: [
            {
                icon: "mobile",
                title: "Controle Total",
                description:
                    "Acesse suas câmeras de qualquer lugar através do smartphone.",
            },
            {
                icon: "batteryCharging",
                title: "Economia Inteligente",
                description:
                    "Automação que reduz significativamente o consumo de energia.",
            },
            {
                icon: "grid",
                title: "Cenários Personalizados",
                description:
                    "Crie ambientes perfeitos para cada momento do dia.",
            },
            {
                icon: "branch",
                title: "Compatibilidade Universal",
                description:
                    "Integração com Alexa, Google Home e outros assistentes.",
            },
            {
                icon: "layers",
                title: "Sistema Escalável",
                description:
                    "Expanda funcionalidades conforme suas necessidades.",
            },
            {
                icon: "thumbsUp",
                title: "Interface Intuitiva",
                description: "Controle simples e fácil para toda a família.",
            },
        ],
        projects: [
            {
                title: "Casa Inteligente",
                description:
                    "Automação residencial com controle inteligente de iluminação, climatização e dispositivos eletrônicos.",
                image: { src: casaInteligente, alt: "", position: "58% 51%" },
            },
            {
                title: "Iluminação Inteligente",
                description:
                    "Iluminação inteligente que permite controle remoto total e criação de cenários automáticos.",
                image: {
                    src: iluminacaoInteligente,
                    alt: "",
                    position: "50% 25%",
                },
            },
            {
                title: "Controle Centralizado",
                description:
                    "Automação com controle centralizado de sistemas e dispositivos, para residências.",
                image: {
                    src: controleCentralizado,
                    alt: "",
                    position: "62% 72%",
                },
            },
        ],
    },
    "Energia Solar": {
        icon: "sun",
        subtitle: "Invista em energia limpa e econômica",
        description:
            "Reduza drasticamente sua conta de luz com nossos sistemas de energia solar fotovoltaica. Realizamos projeto, instalação e manutenção de sistemas on-grid e off-grid para residências, empresas e indústrias. Equipamentos de primeira linha com garantia estendida e máxima eficiência.",
        image: { src: energiaSolarHero, alt: "", position: "8% 57%" },
        benefits: [
            {
                icon: "arrowDown",
                title: "Redução de Custos",
                description:
                    "Economia de até 95% na conta de energia elétrica.",
            },
            {
                icon: "undo",
                title: "Retorno Garantido",
                description: "Investimento recuperado em 3 a 5 anos de uso.",
            },
            {
                icon: "house",
                title: "Valorização Imobiliária",
                description: "Aumento de até 30% no valor do imóvel.",
            },
            {
                icon: "leaf",
                title: "Energia Sustentável",
                description: "Contribua para um planeta mais limpo e verde.",
            },
            {
                icon: "cog",
                title: "Baixa Manutenção",
                description:
                    "Sistemas duráveis com mínima necessidade de manutenção.",
            },
            {
                icon: "dollar",
                title: "Financiamento Facilitado",
                description:
                    "Parcerias com instituições para financiamento acessível.",
            },
        ],
        projects: [
            {
                title: "Residência Solar",
                description:
                    "Energia solar aplicada à residência, proporcionando produção própria de eletricidade e redução na conta de energia.",
                image: { src: residenciaSolar, alt: "", position: "50% 55%" },
            },
            {
                title: "Usina Solar Comercial",
                description:
                    "Usina solar comercial para geração de energia em escala e redução de custos.",
                image: {
                    src: usinaSolarComercial,
                    alt: "",
                    position: "50% 40%",
                },
            },
            {
                title: "Sistema Fast Track",
                description:
                    "Projeto de energia com geração fotovoltaica, utilizando inversor de 7.5kW, atendendo aos critérios de enquadramento Fast Track.",
                image: { src: sistemaFastTrack, alt: "", position: "50% 20%" },
            },
        ],
    },
    "Quadro Elétrico": {
        icon: "circuit",
        subtitle: "Segurança e organização para sua instalação elétrica",
        description:
            "Projetos e instalação de quadros de distribuição elétrica conforme normas técnicas da ABNT. Realizamos montagem, modernização e adequação de quadros elétricos residenciais, comerciais e industriais. Garantimos segurança, organização e proteção eficiente com componentes certificados.",
        image: { src: quadroEletricoHero, alt: "", position: "52% 69%" },
        benefits: [
            {
                icon: "zapOff",
                title: "Proteção Eficiente",
                description:
                    "Dispositivos de proteção contra curtos-circuitos e sobrecargas.",
            },
            {
                icon: "command",
                title: "Organização Total",
                description:
                    "Circuitos identificados e organizados para fácil manutenção.",
            },
            {
                icon: "userCheck",
                title: "Conformidade Técnica",
                description:
                    "Instalação seguindo todas as normas ABNT NBR 5410.",
            },
            {
                icon: "shield",
                title: "Segurança Máxima",
                description:
                    "Redução significativa de riscos de acidentes elétricos.",
            },
            {
                icon: "cog",
                title: "Facilidade de Manutenção",
                description: "Acesso simplificado para futuras intervenções.",
            },
            {
                icon: "file",
                title: "Laudo Técnico",
                description: "Documentação completa de conformidade incluída.",
            },
        ],
        projects: [
            {
                title: "Quadro Residencial",
                description:
                    "Montagem e organização de quadro elétrico residencial para distribuição segura de energia.",
                image: { src: quadroResidencial, alt: "", position: "50% 50%" },
            },
            {
                title: "Painel Industrial",
                description:
                    "Quadro elétrico industrial para distribuição, comando e proteção de circuitos, garantindo operação segura e eficiente de motores e cargas elétricas.",
                image: { src: painelIndustrial, alt: "", position: "50% 50%" },
            },
            {
                title: "Quadro Comercial",
                description:
                    "Quadro elétrico de loja destinado à distribuição e proteção dos circuitos de iluminação, tomadas e cargas comerciais, assegurando operação segura e confiável.",
                image: { src: quadroComercial, alt: "", position: "50% 50%" },
            },
        ],
    },
    "Instalação Elétrica": {
        icon: "zap",
        subtitle: "Instalações elétricas seguras e eficientes",
        description:
            "Serviços completos de instalação elétrica para projetos residenciais, comerciais e industriais. Nossa equipe de eletricistas qualificados realiza desde instalações novas até reformas e adequações, sempre seguindo rigorosamente as normas técnicas de segurança e qualidade.",
        image: { src: instalacaoEletricaHero, alt: "", position: "50% 50%" },
        benefits: [
            {
                icon: "userCheck",
                title: "Equipe Qualificada",
                description:
                    "Profissionais certificados com experiência comprovada.",
            },
            {
                icon: "shield",
                title: "Normas de Segurança",
                description:
                    "Todas as instalações seguem rigorosamente a ABNT NBR 5410.",
            },
            {
                icon: "medal",
                title: "Materiais Premium",
                description:
                    "Utilizamos apenas materiais de primeira qualidade e certificados.",
            },
            {
                icon: "thumbsUp",
                title: "Garantia Total",
                description:
                    "Garantia em todos os serviços executados pela equipe.",
            },
            {
                icon: "dollar",
                title: "Orçamento Transparente",
                description: "Preços claros e detalhados sem custos ocultos.",
            },
            {
                icon: "calendar",
                title: "Prazo Cumprido",
                description:
                    "Compromisso com prazos e cronograma estabelecido.",
            },
        ],
        projects: [
            {
                title: "Projeto Residencial",
                description:
                    "Instalação residencial dos pontos elétricos conforme projeto, com segurança e conformidade normativa.",
                image: {
                    src: projetoResidencial,
                    alt: "",
                    position: "50% 100%",
                },
            },
            {
                title: "Obra Comercial",
                description:
                    "Sistemas elétricos conforme projeto técnico, atendendo às demandas operacionais do espaço, às normas de segurança e à eficiência do empreendimento.",
                image: { src: obraComercial, alt: "", position: "50% 100%" },
            },
            {
                title: "Manutenção Predial",
                description:
                    "Manutenção elétrica com fachada comercial, com ajustes e ligações para letreiro e comunicação visual.",
                image: { src: manutencaoPredial, alt: "", position: "50% 15%" },
            },
        ],
    },
}

/** One page for each Solução, with what they all share. */
export const solutionPages: {
    href: string
    metadata: { title: string; name: string }
    content: SolutionPageData
}[] = solutions.map(({ name, href }) => {
    const { benefits, projects, ...opening } = contents[name]
    return {
        href,
        metadata: { title: `${name} | Derivada Engenharia`, name },
        content: {
            hero: {
                ...opening,
                title: name.toUpperCase(),
                primary: {
                    label: "Solicitar Orçamento",
                    href: siteContact.whatsapp.href,
                    icon: "arrowUpRight",
                },
                secondary: { label: "Nossas Soluções", href: "/#solucoes" },
            },
            benefits: {
                title: "BENEFÍCIOS",
                description:
                    "Descubra as vantagens de contar com nossos serviços especializados.",
                items: benefits,
            },
            portfolio: {
                title: "PORTFÓLIO",
                description:
                    "Conheça alguns dos nossos projetos realizados com excelência.",
                items: projects,
            },
            contact,
        },
    }
})
