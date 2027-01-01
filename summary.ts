import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import matter from "gray-matter"

// get file list in the posts directory
const posts = readdirSync("./posts").filter((name) => name.endsWith(".md"))

type FrontMatter = {
  name: string
  title: string
  publish_date: Date
  tags: string[]
  draft?: boolean
}

// get the content of each file
const postsContent: FrontMatter[] = []

posts.forEach((name) => {
  const content = readFileSync(`./posts/${name}`, "utf8")
  const data = matter(content).data
  const title = data.title
  const publish_date = new Date(data.publish_date)
  const tags = data.tags
  const draft = data.draft
  postsContent.push({
    name,
    title,
    publish_date,
    tags,
    draft,
  })
})

const postsSortedContent: FrontMatter[] = postsContent.sort((a, b) =>
  // Same-day posts fall back to the file name so the order does not depend on the file system
  b.publish_date.getTime() - a.publish_date.getTime() || (a.name < b.name ? 1 : -1)
)
let html = ""
postsSortedContent.forEach((post) => {
  if (!post.draft) {
    html += `<a hx-get="/blog/${
      post.name.replace(/\.md$/, "")
    }" hx-target="#main-content" hx-push-url="true" class="flex flex-row mb-8 items-baseline hover:text-rorange" href="/blog/${post.name.replace(/\.md$/, "")}">
  <p class="mr-8 min-w-[100px]">${post.publish_date.toISOString().split("T")[0]}</p>
  <p>${post.title}</p>
</a>
`
  }
})

writeFileSync("./summary.html", html)
