import type { Child } from "hono/jsx"
import { About, Blog, BlogEntry, ContentTemplate, Home, NotFound, type OGP } from "./components.tsx"
import { use, work } from "./contents.ts"
import type { Post } from "./posts.ts"

export interface Page {
  path: string
  html: string
}

function render(path: string, name: string, component: Child, type: OGP["type"] = "website"): Page {
  const title = `${name} | ryoo.cc`
  const ogp: OGP = {
    title,
    type,
    image: "https://d3toh8on7lf5va.cloudfront.net/rhyl47-aluminium3-mini.jpg",
    url: `https://ryoo.cc${path}`,
  }
  const html = (
    <Home pageTitle={title} ogp={ogp}>
      {component}
    </Home>
  )
  return { path, html: String(html) }
}

export function renderPages(posts: Post[]): Page[] {
  return [
    render("/about", "About", <About />),
    render("/works", "Works", <ContentTemplate {...work} />),
    render("/uses", "Uses", <ContentTemplate {...use} />),
    render("/blog", "Blog", <Blog posts={posts} />),
    ...posts.map((post) => render(`/blog/${post.slug}`, post.title, <BlogEntry {...post} />, "article")),
    render("/404", "Not Found", <NotFound />),
  ]
}
