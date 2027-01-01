function setColor() {
  const themeColorMeta = document.querySelector('meta[name="theme-color"]')
  const body = document.body
  const darkColor = "#292f36"
  const lightColor = "#fffcf9"
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    themeColorMeta.setAttribute("content", darkColor)
    body.style.color = lightColor
    body.style.backgroundColor = darkColor
  } else {
    themeColorMeta.setAttribute("content", lightColor)
    body.style.color = darkColor
    body.style.backgroundColor = lightColor
  }
}

setColor()
window.matchMedia("(prefers-color-scheme: dark)").addListener(setColor)

document.getElementById("copyright-year").textContent = new Date().getFullYear()

// highlight code blocks and fade in the current content
function showContent(delay) {
  hljs.highlightAll()
  const fadeInElement = document.querySelector(".fade-in")
  if (fadeInElement) {
    fadeInElement.classList.remove("visible")
    setTimeout(() => {
      fadeInElement.classList.add("visible")
    }, delay)
  }
}

document.addEventListener("DOMContentLoaded", () => showContent(10))

// when a page is loaded with htmx (htmx itself updates the page title)
document.addEventListener("htmx:afterSwap", () => {
  // reset scroll position
  window.scrollTo(0, 0)
  showContent(50)
})

// when the browser goes back or forward
document.addEventListener("htmx:historyRestore", () => showContent(10))
