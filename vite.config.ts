import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
import { CATALOG, PACKS, type Entry } from "./registry/catalog"

const SITE = "https://patina.pablopsoto.dev"

/** Each component as a shadcn registry item: `npx shadcn add <url>` copies its files into a project. */
const item = (e: Entry) =>
  JSON.stringify(
    {
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: e.name,
      type: "registry:component",
      title: e.title,
      description: e.pitch,
      dependencies: [],
      files: e.files.map((f) => ({
        path: `registry/patina/${f}`,
        type: "registry:component",
        target: `components/patina/${f}`,
        content: readFileSync(`registry/${f}`, "utf8"),
      })),
    },
    null,
    2,
  )

/** The list of every piece, so the collection works as a shadcn namespace: `npx shadcn add @patina/holo-card`. */
const index = () => JSON.stringify({
  $schema: "https://ui.shadcn.com/schema/registry.json", name: "patina", homepage: SITE,
  items: CATALOG.map((e) => ({ name: e.name, type: "registry:component", title: e.title, description: e.pitch, files: e.files.map((f) => ({ path: `registry/patina/${f}`, type: "registry:component", target: `components/patina/${f}` })) })),
}, null, 2)

/** What an AI assistant needs to pick and install a piece on its own. */
const llms = () => `# Patina

> ${CATALOG.length} free React components that move well, MIT licensed. React 19, no other dependencies, no Tailwind needed. Install one with \`npx shadcn@latest add ${SITE}/r/<name>.json\`; the same address holds its source code. The files land in components/patina.

${PACKS.map((p) => `## ${p.title}\n\n${p.entries.map((e) => `- [${e.title}](${SITE}/r/${e.name}.json): ${e.pitch} Good for: ${e.uses.join("; ").toLowerCase()}.`).join("\n")}`).join("\n\n")}
`

const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["/", ...PACKS.map((p) => `/${p.id}/`)].map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join("\n")}
</urlset>
`

const attr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")
/** The home page's HTML with another title, description and address. */
const page = (html: string, title: string, about: string, url: string) =>
  html
    .replace(/<title>.*?<\/title>/, () => `<title>${attr(title)}</title>`)
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, a) => a + attr(about))
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + attr(title))
    .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]*/g, (_, a) => a + url)

function registry(): Plugin {
  let out = "dist"
  return {
    name: "registry",
    configResolved(c) { out = c.build.outDir },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const m = /^\/r\/([\w-]+)\.json$/.exec(req.url ?? "")
        const e = m && CATALOG.find((x) => x.name === m[1])
        if (!e) return next()
        res.setHeader("content-type", "application/json")
        res.end(item(e))
      })
    },
    closeBundle() {
      mkdirSync(`${out}/r`, { recursive: true })
      for (const e of CATALOG) writeFileSync(`${out}/r/${e.name}.json`, item(e))
      writeFileSync(`${out}/r/registry.json`, index())
      writeFileSync(`${out}/llms.txt`, llms())
      writeFileSync(`${out}/sitemap.xml`, sitemap())
      // A page per pack, so each has its own title, description and address in search results and shared links.
      const home = readFileSync(`${out}/index.html`, "utf8")
      for (const p of PACKS) {
        mkdirSync(`${out}/${p.id}`, { recursive: true })
        writeFileSync(`${out}/${p.id}/index.html`, page(home, `${p.title}, free React components. Patina`, `${p.line} ${p.entries.map((e) => e.title).join(", ")}.`, `${SITE}/${p.id}/`))
      }
      writeFileSync(`${out}/404.html`, home.replace(/<title>.*?<\/title>/, "<title>Nothing here. Patina</title>\n<meta name=\"robots\" content=\"noindex\">").replace(/<link rel="canonical"[^>]*>\n/, ""))
    },
  }
}

export default defineConfig({ plugins: [react(), registry()] })
