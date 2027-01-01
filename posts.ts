import { readdirSync, readFileSync } from "node:fs"
import matter from "gray-matter"
import { marked } from "marked"

export interface Post {
  slug: string
  title: string
  date: string
  tags: string[]
  html: string
}

// Published posts, newest first
export function loadPosts(directory: string): Post[] {
  const posts: Post[] = []
  for (const file of readdirSync(directory)) {
    if (!file.endsWith(".md")) continue
    const { data, content } = matter(readFileSync(`${directory}/${file}`, "utf8"))
    if (data.draft) continue

    const slug = file.slice(0, -".md".length)
    const date = new Date(data.publish_date)
    // Fail the build instead of publishing a broken page
    if (!/^[\w-]+$/.test(slug)) throw new Error(`${file}: use only letters, numbers, "-" and "_" in the file name`)
    if (!data.title) throw new Error(`${file}: title is missing`)
    if (Number.isNaN(date.getTime())) throw new Error(`${file}: publish_date is missing or invalid`)

    posts.push({
      slug,
      title: String(data.title),
      date: date.toISOString().slice(0, 10),
      tags: data.tags ?? [],
      html: marked.parse(content, { async: false }),
    })
  }
  // Same-day posts fall back to the file name so the order does not depend on the file system
  const key = (post: Post) => `${post.date} ${post.slug}`
  return posts.sort((a, b) => (key(a) < key(b) ? 1 : -1))
}
