import { existsSync, readFileSync } from "node:fs"
import { serve } from "@hono/node-server"
import { serveStatic } from "@hono/node-server/serve-static"
import { type Context, Hono } from "hono"
import type { Child } from "hono/jsx"
import { use, work } from "./contents.ts"
import matter from "gray-matter"
import { marked } from "marked"
import { About, Blog, BlogEntry, ContentTemplate, Home, type OGP } from "./components.tsx"

const app = new Hono()

function renderWithTitle(c: Context, pageTitle: string, component: Child, status: 200 | 404 = 200) {
  // set ogp metadat
  const type = c.req.path.startsWith("/blog/") ? "article" : "website"
  const ogp: OGP = {
    title: pageTitle,
    type: type,
    image: "https://d3toh8on7lf5va.cloudfront.net/rhyl47-aluminium3-mini.jpg",
    url: `https://ryoo.cc${c.req.path}`
  }

  const isPartial = c.req.header("HX-Request") === "true"
  if (isPartial) {
    c.header("Page-Title", encodeURIComponent(pageTitle))
    return c.html(<>{component}</>, status)
  } else {
    return c.html(
      <Home pageTitle={pageTitle} ogp={ogp}>
        {component}
      </Home>,
      status,
    )
  }
}

app.notFound((c) => {
  return renderWithTitle(c, "Not Found | ryoo.cc", <div class="fade-in">Not Found</div>, 404)
})

app.get("/", (c) => {
  return c.redirect("/about", 301)
})

app.get("/about", (c) => {
  return renderWithTitle(c, "About | ryoo.cc", <About />)
})

app.get("/works", (c) => {
  return renderWithTitle(c, "Works | ryoo.cc", <ContentTemplate {...work} />)
})

app.get("/uses", (c) => {
  return renderWithTitle(c, "Uses | ryoo.cc", <ContentTemplate {...use} />)
})

app.get("/blog", (c) => {
  return renderWithTitle(c, "Blog | ryoo.cc", <Blog />)
})

app.get("/blog/:path", (c) => {
  // Get the blog file path from the URL
  const blogFile = c.req.param("path")
  const blogPath = `./posts/${blogFile}.md`

  // Reject anything but a plain file name so that requests cannot escape ./posts
  if (!/^[\w-]+$/.test(blogFile) || !existsSync(blogPath)) {
    return c.notFound()
  }
  const blogData = readFileSync(blogPath, "utf8")

  // Parse the blog file
  const blogObject = matter(blogData)

  // Get the front matter data
  const frontMatter = blogObject.data
  const blogTitle = frontMatter.title
  const blogDate = new Date(frontMatter.publish_date).toISOString().slice(0, 10)
  const blogTags = frontMatter.tags

  // Get the content data
  const contentMd = blogObject.content
  const contentHtml = marked.parse(contentMd, { async: false })
  const innerHtml = { __html: contentHtml }

  const blogEntry = {
    title: blogTitle,
    date: blogDate,
    tags: blogTags,
    content: innerHtml,
  }

  return renderWithTitle(c, `${blogTitle} | ryoo.cc`, <BlogEntry {...blogEntry} />,
  )
})

app.get("/styles/*", serveStatic({ root: "./assets" }))
app.get("/static/*", serveStatic({ root: "./assets" }))

// Usage: node dist/main.js [port]
const port = Number(process.argv[2] ?? 8000)
serve({ fetch: app.fetch, hostname: "127.0.0.1", port }, (info) => {
  console.log(`Listening on http://localhost:${info.port}/`)
})
