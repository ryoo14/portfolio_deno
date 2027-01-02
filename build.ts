// Write the whole site to ./dist as static files.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { renderPages } from "./pages.tsx"
import { loadPosts } from "./posts.ts"

const out = "dist"

// Third-party files served from our own origin instead of a CDN: [source in node_modules, destination]
const vendor: [string, string][] = [
  ["htmx.org/dist/htmx.min.js", "htmx.min.js"],
  ["@highlightjs/cdn-assets/highlight.min.js", "highlight/highlight.min.js"],
  ["@highlightjs/cdn-assets/languages/vim.min.js", "highlight/vim.min.js"],
  ["@highlightjs/cdn-assets/styles/base16/onedark.css", "highlight/onedark.css"],
  ["@tabler/icons-webfont/dist/tabler-icons.min.css", "tabler-icons/tabler-icons.min.css"],
  ["@fontsource/quicksand/400.css", "quicksand/400.css"],
  ["@fontsource/quicksand/LICENSE", "quicksand/LICENSE"],
]

function copy(source: string, destination: string) {
  mkdirSync(dirname(destination), { recursive: true })
  cpSync(source, destination, { recursive: true })
}

rmSync(out, { recursive: true, force: true })

copy("assets/static", `${out}/static`)
copy("assets/styles/main.css", `${out}/styles/main.css`)
copy("assets/_redirects", `${out}/_redirects`)
copy("assets/_headers", `${out}/_headers`)
copy(".build/tailwind.css", `${out}/styles/tailwind.css`)

for (const [from, to] of vendor) {
  const source = `node_modules/${from}`
  const destination = `${out}/vendor/${to}`
  copy(source, destination)
  if (!to.endsWith(".css")) continue
  // Copy the fonts that the stylesheet refers to
  for (const [, url = ""] of readFileSync(source, "utf8").matchAll(/url\(["']?(\.\/[^"')?#]+)/g)) {
    copy(join(dirname(source), url), join(dirname(destination), url))
  }
}

const pages = renderPages(loadPosts("posts"))
for (const { path, html } of pages) {
  const file = `${out}${path}.html`
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
}
console.log(`Built ${pages.length} pages in ${out}/`)
