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

## O fluxo no n8n

A homologação e a produção têm fluxos separados. O de homologação, "Derivada
Institucional (staging)", só conhece a planilha e o WhatsApp de teste. O de produção,
"Derivada Institucional", usa os do cliente, com os mesmos passos. Até o teste
com o grupo do cliente (#9), marcado para 28/12/2026, ele avisa o WhatsApp da WizeCode.

| Passo | Se der certo | Se falhar |
| --- | --- | --- |
| Conferir o segredo | segue | responde 403 e para |
| Gravar na planilha, uma tentativa só | responde 200 | responde 502 e manda um alerta por e-mail |
| Avisar no WhatsApp, depois da resposta | termina | manda um alerta por e-mail |

- **A resposta sai depois da gravação.** Se a planilha falhar, o site recebe o 502 e o
  Lead vai para o e-mail de backup. No site da WizeCode a resposta sai antes, e uma
  falha da planilha não chega ao backup.
- **As colunas são as da planilha do cliente**, mais `Página` no fim. A data vai como
  data, não como texto, e o resto em modo `RAW`: uma mensagem que comece com `=` não
  vira fórmula. Mantenha a opção *Use Append* ligada; sem ela, dois Leads simultâneos
  podem ocupar a mesma linha.
- **Sem nova tentativa na planilha:** repetir uma gravação que foi feita, mas cuja
  resposta se perdeu, duplicaria a linha.
- **O WhatsApp não muda a resposta.** Com o Lead na planilha, uma falha no aviso só
  gera alerta.
- **O aviso leva um link `wa.me`**, que abre a conversa com o Lead. Não troque por
  mensagem com botão: a Evolution API responde sucesso, mas ela não chega (testado em
  24/12/2026).
- **O alerta não sai pelo WhatsApp**, que pode ser justamente o que caiu, e não leva
  dados do Lead. Eles estão na planilha ou no e-mail de backup; se os dois falharem, o
  visitante vê o erro com o WhatsApp.
- **O alerta sai pelo Cloudflare Email Sending**, por HTTP, com um token que só tem a
  permissão *Email Sending: Edit*. O token fica numa credencial do n8n.
- **As execuções não são guardadas**, porque teriam os dados do Lead e o segredo.
- **O fluxo guarda só o SHA-256 do segredo.** O valor existe apenas na Cloudflare.

## Configuração

Nenhum valor está no repositório, que é público. A homologação e a produção já estão
cadastradas, com segredos diferentes.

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
Email Sending. Os dois ambientes usam o da WizeCode, sem mexer no DNS da Derivada.
Confirme em cada caixa de destino que o e-mail de teste chegou: a Cloudflare aceitar o
envio não prova a entrega.

`BACKUP_EMAIL_TO` aceita mais de um endereço, separados por vírgula, e quem recebe vê os
outros. Na produção, inclua a WizeCode: com o n8n fora do ar, nenhum alerta sai, e o
backup é o único aviso que chega a alguém.

**Falha fechada:** se faltar qualquer item, a rota responde 503, o visitante vê o
erro com o WhatsApp e nada é enviado a ninguém. O Preview só aceita um webhook com
`staging` no endereço, e a produção recusa um que tenha. Assim, um valor colado no
ambiente errado não mistura Leads de teste com os reais.

**Os cinco segredos estão declarados**, sem valor, no `cloudflare.config.ts`. Na
produção, o `cf` se recusa a publicar se algum faltar. No Preview não há essa checagem:
ele publica assim mesmo, o formulário responde 503 e o log mostra `config_missing`.

### Homologação

Os segredos ficam no Preview `staging`, e cada publicação herda os da anterior. Apagar o
Preview apaga os segredos.

**Trocar o segredo do webhook:** gere um valor (`openssl rand -hex 32`), salve em
`N8N_WEBHOOK_SECRET` no Preview e o SHA-256 dele no passo "Segredo confere?" do fluxo.
Enquanto os dois divergirem, os Leads chegam pelo e-mail de backup.

**Roteiro depois de mudar o fluxo ou a configuração**, sempre com dados fictícios e em
`staging.site.derivadaengenharia.com`:

O aviso no WhatsApp da homologação fica **desligado** no n8n. O endereço é público e o
Turnstile de teste aprova qualquer um, então quem enviasse o formulário mandaria mensagem
para o número de teste. Ligue o passo antes do roteiro e desligue no fim.

1. Rode `npm run check:staging`.
2. Envie com o nome `TESTE Staging`. Esperado: sucesso, uma linha na planilha de teste,
   um aviso no WhatsApp de teste e nenhum e-mail. No navegador, `generate_lead` aparece
   uma vez em `dataLayer`, depois da confirmação.
3. Envie com o nome `TESTE FALHA WHATSAPP`. Esperado: sucesso, **uma** linha na planilha,
   nenhum aviso e um alerta por e-mail. Quem provoca a falha é uma condição do passo do
   WhatsApp, que troca o destino por um inválido quando o nome contém esse texto. Ela só
   existe no fluxo da homologação: **não a copie para o da produção**.
4. Despublique o fluxo e envie com o nome `TESTE Backup`. Esperado: sucesso, nenhuma
   linha e um e-mail de "Site Derivada (homologação)" com todos os campos. Publique o
   fluxo de novo.
5. Chame o webhook com um segredo errado. Esperado: 403 e nenhuma linha.

A homologação usa as chaves de teste do Turnstile, que aprovam qualquer um. A
verificação real só é exercitada com as chaves de produção, no `www`. Lá, todo envio
entra na planilha do cliente: teste só com nome `TESTE`, e apague a linha depois.

### Local

Copie `.env.example` para `.dev.vars` (fora do Git). `npm run dev` conta como
Preview. O e-mail não sai: o texto e o HTML são gravados em `.cloudflare/tmp/email`.

## Mudar o formulário

- **Textos:** `site/data/contact-form.data.ts` e, para avisos e erros,
  `site/data/form-feedback.data.ts`.
- **Visual do e-mail de backup:** `lib/delivery/backup-email-html.ts`. O amarelo é imagem de
  fundo de propósito: alguns aplicativos invertem as cores no modo escuro, e ele viraria
  azul. Pelo mesmo motivo, não ponha texto direto sobre ele.
- **Fornecedor de e-mail:** escreva outro adaptador em `lib/email/adapters/` e mude
  `lib/email/index.ts`.
- **Widget do Turnstile:** `lib/turnstile/widget.tsx`. Onde o formulário tem menos de
  300 px, como no celular, ele usa o tamanho compacto; o outro alargaria a página.
