import type { Child } from "hono/jsx"
import type { Contents } from "./contents.ts"
import type { Post } from "./posts.ts"

export interface OGP {
  title: string
  type: "website" | "article"
  image: string
  url: string
}

interface HomeProps {
  pageTitle: string
  ogp: OGP
  children?: Child
}

// Swap only the main content of the fetched page. Without JavaScript these are plain links.
const navigate = (path: string) => ({
  href: path,
  "hx-get": path,
  "hx-target": "#main-content",
  "hx-select": "#main-content > *",
  "hx-push-url": "true",
})

export const Home = (props: HomeProps) => {
  return (
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{props.pageTitle}</title>
        <GA />
        <meta name="theme-color" content="#fffcf9" />
        <meta property="og:title" content={props.ogp.title} />
        <meta property="og:type" content={props.ogp.type} />
        <meta property="og:url" content={props.ogp.url} />
        <meta property="og:image" content={props.ogp.image} />
        {/* Everything except GA is served from our own origin: see vendor in build.ts */}
        <meta name="htmx-config" content='{"includeIndicatorStyles":false,"allowEval":false,"refreshOnHistoryMiss":true}' />
        <link rel="stylesheet" href="/vendor/quicksand/400.css" />
        <link rel="stylesheet" href="/styles/main.css" />
        <link rel="stylesheet" href="/styles/tailwind.css" />
        <link rel="stylesheet" href="/vendor/tabler-icons/tabler-icons.min.css" />
        <link rel="stylesheet" href="/vendor/highlight/onedark.css" />
        <link rel="icon" href="/static/portfoliop.svg" type="image/svg+xml" />
        <script src="/vendor/highlight/highlight.min.js"></script>
        <script src="/vendor/highlight/vim.min.js"></script>
        <script src="/vendor/htmx.min.js"></script>
      </head>
      <body>
        <div class="container flex flex-col justify-start items-center w-full lg:flex-row lg:block mt-0 lg:mt-20">
          <SideBar />
          <div id="main-content" class="w-10/12 sm:w-11/12 lg:w-9/12 lg:absolute mb-10 lg:left-56 lg:mt-0">
            {props.children}
          </div>
          <Footer />
        </div>
        <script src="/static/main.js" />
      </body>
    </html>
  )
}

const GA = () => {
  return (
    <>
      <script async src="https://www.googletagmanager.com/gtag/js?id=G-YDCV8JG18H"></script>
      <script src="/static/ga.js"></script>
    </>
  )
}

const SideBar = () => {
  return (
    <div class="sidebar flex flex-row justify-between items-center lg:backdrop-blur-sm lg:fixed lg:top-20 z-10 w-11/12 h-16 sm:w-11/12 sm:h-20 lg:h-28 lg:flex-col lg:left-16 lg:w-24">
      <object data="/static/ryoop.svg" class="h-12 lg:mb-20" />
      <div class="links flex flex-row w-4/6 sm:w-3/6 lg:w-24 justify-between items-center lg:flex-col">
        <a {...navigate("/about")} class="sidebar-link hover:text-rorange lg:mb-10" data-target="about">
          About
        </a>
        <a {...navigate("/works")} class="sidebar-link hover:text-rorange lg:mb-10" data-target="work">
          Works
        </a>
        <a {...navigate("/uses")} class="sidebar-link hover:text-rorange lg:mb-10" data-target="use">
          Uses
        </a>
        <a {...navigate("/blog")} class="sidebar-link hover:text-rorange lg:mb-10" data-target="blog">
          Blog
        </a>
      </div>
    </div>
  )
}

export const About = () => {
  return (
    <div id="about" class="fade-in grid grid-cols-1 w-full break-words">
      <div class="flex h-12 items-center mb-6">
        <h2 class="text-2xl mr-2">I'm ryoo.</h2>
      </div>
      <div class="my-about text-2xl">
        <div class="flex items-center gap-2">
        <p>I love</p>
          <i class="ti ti-device-laptop hover:text-rorange" />
          <i class="ti ti-keyboard hover:text-rorange" />
          <i class="ti ti-beer hover:text-rorange" />
          <i class="ti ti-camera hover:text-rorange" />
        </div>
      </div>
    </div>
  )
}

export const ContentTemplate = (props: Contents) => {
  return (
    <div id={props.type} class="fade-in grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8 2xl:grid-cols-4 2xl:gap-10">
      {props.contents.map((content) => (
        <div class="content transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-lg">
          <a href={content.url} target="_blanck" rel="noopener noreferrer">
            <img src={content.thumbnail} class="h-auto w-auto" />
            <div class="content-overview flex flex-col">
              <p>{content.title}</p>
              <p class="text-gray-400">{content.overview}</p>
            </div>
          </a>
        </div>
      ))}
    </div>
  )
}

export const Blog = (props: { posts: Post[] }) => {
  return (
    <div id="blog" class="fade-in grid w-full break-words">
      <div class="flex h-12 items-center mb-6">
        <h2 class="text-2xl mr-2">Blog</h2>
      </div>
      <div id="blog-list" class="text-base">
        {props.posts.map((post) => (
          <a {...navigate(`/blog/${post.slug}`)} class="flex flex-row mb-8 items-baseline hover:text-rorange">
            <p class="mr-8 min-w-[100px]">{post.date}</p>
            <p>{post.title}</p>
          </a>
        ))}
      </div>
    </div>
  )
}

export const BlogEntry = (props: Post) => {
  return (
    <div id="blog-entry" class="fade-in lg:w-3/5">
      <div class="front-matter mb-4">
        <div class="text-3xl text-bold mb-4">{props.title}</div>
        <div class="text-sm">{props.date}</div>
        <div class="text-sm">{props.tags}</div>
      </div>
      <div dangerouslySetInnerHTML={{ __html: props.html }} />
    </div>
  )
}

export const NotFound = () => {
  return <div class="fade-in">Not Found</div>
}

export const Footer = () => {
  // main.js keeps the year current between builds
  const year = new Date().getFullYear()
  return (
    <div class="footer flex justify-between items-center w-10/12 h-16 lg:flex-col lg:left-16 sm:w-11/12 lg:w-24 lg:top-[550px] lg:fixed lg:z-10">
      <div class="sns flex flex-row text-2xl">
        <a href="https://twitter.com/ryoo141" target="_blanck" rel="noopener noreferrer">
          <i class="ti ti-brand-twitter hover:text-rblue" />
        </a>
        <a href="https://bsky.app/profile/ryoo.cc" target="_blanck" rel="noopener noreferrer">
          <i class="ti ti-brand-bluesky hover:text-rblue" />
        </a>
        <a href="https://github.com/ryoo14" target="_blanck" rel="noopener noreferrer">
          <i class="ti ti-brand-github hover:text-rblue" />
        </a>
        <a href="https://www.instagram.com/ryoo141" target="_blanck" rel="noopener noreferrer">
          <i class="ti ti-brand-instagram hover:text-rblue" />
        </a>
        <a href="https://atcoder.jp/users/ryoo14" target="_blanck" rel="noopener noreferrer">
          <i class="ti ti-code hover:text-rblue" />
        </a>
      </div>
      <div class="copyright flex flex-row"><p>© <span id="copyright-year">{year}</span> ryoo</p></div>
    </div>
  )
}
