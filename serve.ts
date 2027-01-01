// Serve ./dist locally with the same URLs as the live site.
// Usage: node .build/serve.js [port]
import { existsSync, readFileSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { extname, resolve, sep } from "node:path"

const root = resolve("dist")
const types: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
}

function find(pathname: string): string | undefined {
  const base = resolve(root, `.${pathname}`)
  if (!base.startsWith(root + sep)) return undefined
  return [base, `${base}.html`].find((file) => existsSync(file) && statSync(file).isFile())
}

const port = Number(process.argv[2] ?? 8000)
const server = createServer((request, response) => {
  let pathname: string
  try {
    pathname = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname)
  } catch {
    response.writeHead(400).end()
    return
  }
  if (pathname === "/") {
    response.writeHead(301, { location: "/about" }).end()
    return
  }
  const file = find(pathname)
  const body = file ?? resolve(root, "404.html")
  response.writeHead(file ? 200 : 404, { "content-type": types[extname(body)] ?? "application/octet-stream" })
  response.end(readFileSync(body))
})
server.listen(port, "127.0.0.1", () => console.log(`Listening on http://localhost:${port}/`))
