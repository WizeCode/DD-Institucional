// Serves an Astro build. One process per address.
//
//   node e2e/site/preview.mjs <address> [folder that holds .cloudflare/output]
import path from "node:path"
import { preview } from "astro"

const [url, root = "."] = process.argv.slice(2)
// Not the CLI: it moves to the background when an AI agent runs it.
const { hostname, port } = new URL(url)
await preview({
    root,
    configFile: path.relative(root, "astro.config.ts"),
    server: { host: hostname, port: Number(port) },
})
