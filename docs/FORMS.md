# Formulário de orçamento

Como um envio sai do site e o que precisa estar configurado em cada ambiente. O
mesmo formulário está na home e nas seis Soluções.

## Caminho de um envio

1. A página é estática. O formulário é uma ilha em React e só carrega, com o
   Turnstile, quando o visitante chega perto dele.
2. O navegador envia para `/api/contato`, a única rota do site com código
   (`site/pages/api/contato.ts`, criada com `formEndpoint()`).
3. A rota confere método, origem, tipo e tamanho do pedido, valida os dados de novo
   com o mesmo schema do navegador (`lib/contact/schema.ts`) e só então confere o
   Turnstile.
4. `deliver()`, em `lib/delivery/`, manda ao n8n e espera até 8 segundos.
5. Se o n8n recusar, demorar ou estiver fora, o Lead vai inteiro para o e-mail de
   backup. Para o visitante, é sucesso.
6. Se o e-mail também falhar, ele vê o erro com o link do WhatsApp, e o que digitou
   continua no formulário. O link também aparece quando a verificação de segurança
   falha.

Se o visitante fechar a página durante a espera, a entrega continua até o backup.

**Repetição:** o botão trava durante o envio e o token do Turnstile só vale uma vez,
então um clique duplo gera um só Lead. Resta um caso: se o n8n receber e demorar a
responder, o Lead chega aos dois lugares. O e-mail avisa disso.

**Logs:** só códigos (`n8n_failed`, `backup_sent`, `backup_failed`,
`turnstile_refused`, `config_missing`, `config_wrong_environment`,
`unexpected_error`), nunca dados do Lead. Os logs de invocação ficam desligados
porque guardam o endereço e os cabeçalhos de cada visitante.

## O que o n8n recebe

`POST` em `<N8N_WEBHOOK_URL>/contato`, em JSON, com o segredo no cabeçalho
`x-webhook-secret`. Todos os campos são texto:

| Campo | Exemplo |
| --- | --- |
| `nome`, `cidade`, `mensagem` | como digitados; `mensagem` pode vir vazia |
| `telefone` | `34 90000-0000`, sempre nesse formato |
| `servicos` | `Segurança, Energia Solar` |
| `consentimento` | `Sim` |
| `pagina` | `/solucoes/seguranca`, a página de origem |
| `data`, `hora` | `24/12/2026` e `09:05:00`, de Brasília, geradas no servidor |

Qualquer resposta 2xx conta como entrega. Um redirecionamento conta como falha: o
site não o segue, para não levar o Lead a outro endereço.

## Configuração

Nada disto está no repositório, que é público. **Ainda não foi cadastrado em nenhum
ambiente** (#8 e #9): até lá o formulário aparece e recusa o envio.

| Nome | Tipo | Onde fica |
| --- | --- | --- |
| `N8N_WEBHOOK_URL` | segredo | Worker ou Preview, sem barra no fim |
| `N8N_WEBHOOK_SECRET` | segredo | Worker ou Preview |
| `TURNSTILE_SECRET_KEY` | segredo | Worker ou Preview |
| `BACKUP_EMAIL_FROM`, `BACKUP_EMAIL_TO` | segredo | Worker ou Preview |
| `TURNSTILE_SITE_KEY` | pública | variável de **build**; só a produção precisa |
| `SITE_ENVIRONMENT`, `EMAIL` | no código | `cloudflare.config.ts` |

A homologação e a máquina local usam a chave pública de teste do Turnstile, que pede
o segredo de teste. O remetente precisa ser de um domínio habilitado no Cloudflare
Email Sending.

**Falha fechada:** se faltar qualquer item, a rota responde 503, o visitante vê o
erro com o WhatsApp e nada é enviado a ninguém. O Preview só aceita um webhook com
`staging` no endereço, e a produção recusa um que tenha. Assim, um valor colado no
ambiente errado não mistura Leads de teste com os reais.

**Os segredos não estão declarados** no `cloudflare.config.ts` de propósito. Com
`bindings.secret()`, o `cf` se recusa a publicar enquanto o valor não existir, o que
pararia a homologação até o #8. Depois de cadastrá-los, declare-os: a publicação
passa a acusar se algum sumir.

### Local

Copie `.env.example` para `.dev.vars` (fora do Git). `npm run dev` conta como
Preview. O e-mail não sai: o texto é gravado em `.cloudflare/tmp/email`.

## Mudar o formulário

- **Textos:** `site/data/contact-form.data.ts` e, para avisos e erros,
  `site/data/form-feedback.data.ts`.
- **Fornecedor de e-mail:** escreva outro adaptador em `lib/email/adapters/` e mude
  `lib/email/index.ts`.
- **Widget do Turnstile:** `lib/turnstile/widget.tsx`. Onde o formulário tem menos de
  300 px, como no celular, ele usa o tamanho compacto; o outro alargaria a página.
