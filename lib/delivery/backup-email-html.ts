import { WHATSAPP_ORIGIN } from "@/lib/social"

const LABELS: Record<string, string> = {
    nome: "Nome",
    telefone: "Telefone",
    cidade: "Cidade",
    servicos: "Serviço de Interesse",
    mensagem: "Mensagem",
    consentimento: "Consentimento",
    pagina: "Página",
    data: "Data",
    hora: "Hora",
}

// Some e-mail apps invert the colors in dark mode, and yellow becomes blue. They
// leave background images alone, so every yellow here is one.
const YELLOW =
    "background-color:#fddc03;background-image:linear-gradient(#fddc03,#fddc03)"

/** What a visitor typed must never become markup. */
const escapeHtml = (value: string) =>
    value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

const row = (name: string, content: string) => `
<tr>
<th scope="row" width="130" align="left" valign="top" style="padding:10px 16px 10px 0;border-bottom:1px solid #eeeeee;font-size:14px;font-weight:normal;color:#666666">${LABELS[name] ?? name}</th>
<td valign="top" style="padding:10px 0;border-bottom:1px solid #eeeeee;font-size:15px;color:#000000;word-break:break-word;overflow-wrap:anywhere">${content}</td>
</tr>`

const button = (label: string, href: string) => `
<td style="padding:3px;border-radius:8px;${YELLOW}"><a href="${href}" style="display:inline-block;padding:11px 16px;border-radius:6px;background-color:#000000;font-size:14px;white-space:nowrap;font-weight:bold;color:#ffffff;text-decoration:none">${label}</a></td>
<td width="12"></td>`

/**
 * The backup e-mail as the client sees it. E-mail apps ignore style sheets and
 * most of modern CSS: tables and inline styles only.
 */
export function backupEmailHtml(
    title: string,
    intro: string,
    fields: Record<string, string>
) {
    const phone = `55${fields.telefone.replace(/\D/g, "")}`
    const rows = Object.entries(fields).map(([name, value]) => {
        const content = escapeHtml(value).replace(/\r?\n/g, "<br>")
        // Mail apps turn a loose phone number into a blue link of their own.
        return name === "telefone"
            ? row(
                  name,
                  `<a href="tel:+${phone}" style="color:#000000;text-decoration:none">${content}</a>`
              )
            : row(name, content)
    })
    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<meta name="format-detection" content="telephone=no,date=no,address=no">
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f4">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f4;font-family:Arial,Helvetica,sans-serif;line-height:1.5">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#ffffff">
<tr><td style="padding:20px 28px;background-color:#000000;font-size:18px;font-weight:bold;color:#ffffff">Derivada Engenharia</td></tr>
<tr><td height="8" style="height:8px;font-size:0;line-height:0;${YELLOW}">&nbsp;</td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 20px;font-size:22px;line-height:1.3;color:#000000">${title}</h1>
<table width="100%" cellpadding="0" cellspacing="0">${rows.join("")}
</table>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0">
<tr>${button("Conversar no WhatsApp", `${WHATSAPP_ORIGIN}/${phone}`)}${button("Ligar", `tel:+${phone}`)}
</tr>
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr>
<td width="5" style="width:5px;${YELLOW}"></td>
<td style="padding:12px 16px;background-color:#f7f7f7;font-size:14px;color:#333333"><strong>Por que você recebeu este e-mail:</strong> ${intro.charAt(0).toLowerCase()}${intro.slice(1)}</td>
</tr>
</table>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`
}
