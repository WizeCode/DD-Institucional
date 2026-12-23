// Serves the last Astro build at the address it is given.
import { preview } from "astro"

// Not the CLI: it moves to the background when an AI agent runs it.
const { hostname, port } = new URL(process.argv[2])
await preview({ server: { host: hostname, port: Number(port) } })
