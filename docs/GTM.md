# Guia do GTM: medir Leads e cliques no WhatsApp

Para quem administra o contêiner `GTM-WTX8CZ8B`. Não é preciso ler o código.

O site só avisa o GTM do que aconteceu. Quem decide o que fazer com o aviso (GA4,
Google Ads, Pixel da Meta) são as tags que você cria. Os eventos de Lead e de WhatsApp
existem só no site novo: enquanto o endereço ainda mostrar o WordPress, eles não
aparecem.

## Os eventos

| Evento | Quando acontece | Dados que leva |
| --- | --- | --- |
| `generate_lead` | uma vez por pedido de orçamento, depois que o servidor confirma o recebimento | `pagina_origem`, `solucoes` |
| `whatsapp_click` | a cada clique em um link do WhatsApp | `posicao` |
| `cmplz_event_marketing` | quando o visitante aceita os cookies e, depois disso, em cada página que ele abre | nenhum |
| `cmplz_event_statistics` | igual ao anterior | nenhum |

- `pagina_origem`: a página do formulário, como `/solucoes/seguranca`. A home é `/`.
- `solucoes`: as escolhidas, separadas por vírgula, como `Climatização, Energia Solar`.
- `posicao`: onde estava o link.

| `posicao` | Link |
| --- | --- |
| `abertura` | "Solicitar Orçamento", no topo das páginas de Solução |
| `menu_celular` | "ORÇAMENTO", no menu do celular |
| `rodape` | ícone do WhatsApp no rodapé |
| `falha_no_envio` | aviso de que o formulário não pôde ser enviado |
| `falha_na_verificacao` | aviso de que a verificação de segurança falhou |

**Clique no WhatsApp não é Lead.** O site sabe que o link foi aberto, não se a
pessoa mandou mensagem. Meça os dois separados e não some um ao outro.

Nenhum evento leva nome, telefone, cidade ou mensagem.

## O consentimento

**`generate_lead` e `whatsapp_click` acontecem com ou sem o aceite dos cookies.** O
evento chegar ao GTM não quer dizer que a tag pode usar cookies. Quem cuida disso
depende da tag:

- **Tags do Google** (GA4, Google Ads) leem a escolha do visitante sozinhas. Sem o
  aceite, funcionam sem cookies. Não acrescente bloqueio a elas.
- **Todas as outras**, como o Pixel da Meta e qualquer HTML personalizado, **não**
  leem. Precisam do bloqueio explicado abaixo, senão disparam para quem negou.

## Preparar o GTM

1. **Variáveis → Nova → Variável da camada de dados.** Crie três, com estes nomes
   exatos: `pagina_origem`, `solucoes` e `posicao`.
2. **Acionadores → Novo → Evento personalizado.** Crie três, com estes nomes de evento
   exatos: `generate_lead`, `whatsapp_click` e `cmplz_event_marketing`.

## GA4

1. Tag do Google com o ID da métrica (`G-...`) e o acionador **Inicialização: todas
   as páginas** (Initialization - All Pages).
2. Tag **Evento do GA4** com o nome `generate_lead`, os parâmetros `pagina_origem` e
   `solucoes` e o acionador `generate_lead`.
3. Outra igual para `whatsapp_click`, com o parâmetro `posicao`.
4. No GA4, marque só `generate_lead` como evento principal de Lead. Para ver os
   parâmetros nos relatórios, crie uma dimensão personalizada para cada um.

Deixe desligada a coleta automática de **dados fornecidos pelo usuário**, no GA4 e no
Google Ads: ela procura e-mail, telefone e nome nas páginas.

A medição otimizada do GA4 pode registrar `form_submit` e `click` por conta própria.
Eles não são os eventos do site: não os use para contar Leads.

## Pixel da Meta

O Pixel não segue o consentimento sozinho.

1. **Código base:** tag de HTML personalizado com o código da Meta, sem o trecho
   `<noscript>`, e o acionador `cmplz_event_marketing`. **Não use "All Pages"**: ele
   dispara antes da escolha. Em Configurações avançadas, escolha disparar **uma vez
   por página**.
2. **Lead:** tag de HTML personalizado com o acionador `generate_lead`:

   ```html
   <script>
     fbq("track", "Lead");
   </script>
   ```

3. **WhatsApp**, se quiser medir: igual, com `fbq("track", "Contact")` e o acionador
   `whatsapp_click`.
4. **Nas três tags:** Configurações avançadas → Configurações de consentimento →
   **Exigir consentimento adicional para disparar a tag** → `ad_storage`.
   É isto que impede o Lead de quem negou os cookies de ir para a Meta.

No Gerenciador de Eventos da Meta, deixe desligada a **correspondência avançada
automática**: ela lê os campos do formulário, como nome e telefone, e os envia
codificados à Meta.

O mesmo passo 4 vale para outras tags de anúncio. Para tags de estatística que não
são do Google, use o acionador `cmplz_event_statistics` e exija `analytics_storage`.

## Testar antes de publicar

O GTM só carrega em `www.derivadaengenharia.com`. No endereço de homologação ele fica
desligado para não sujar as suas conversões; se quiser testar lá, peça à WizeCode para
ligá-lo por um tempo.

> **Enviar o formulário do site no ar cria um pedido de verdade**, na planilha e no
> WhatsApp da equipe. Combine antes e escreva "TESTE" no nome.

A visualização usa tags de verdade: o que disparar nela também chega ao GA4 e à Meta,
inclusive um Lead de teste.

1. No GTM, clique em **Visualizar**, informe `https://www.derivadaengenharia.com` e
   clique em **Conectar**. O site abre em outra janela.
2. No rodapé do site, clique em **Gerenciar Cookies** e em **Negar**. Depois recarregue
   a página: nenhuma tag da Meta pode disparar.
3. Clique no WhatsApp do rodapé. `whatsapp_click` aparece na lista de eventos, com
   `posicao` igual a `rodape`. Se você criou a tag da Meta para o WhatsApp, ela fica
   entre as não disparadas.
4. Clique em **Gerenciar Cookies** e em **Aceitar**. Aparece `cmplz_event_marketing`, e
   o código base do Pixel dispara.
5. Clique de novo no WhatsApp. Agora a tag da Meta para o WhatsApp, se existir, dispara.
6. Para testar o Lead, envie o formulário. `generate_lead` aparece uma vez, depois da
   mensagem de confirmação, com `pagina_origem` e `solucoes`, e a tag de Lead dispara.
7. Tudo certo: **Enviar → Publicar**. Sem publicar, as tags não funcionam para os
   visitantes.

Se algo não aparecer: confira se o nome do evento está escrito igual, com letras
minúsculas e `_`; e, na aba de consentimento do evento, se `ad_storage` está
concedido.
