window.dataLayer = window.dataLayer || []
function gtag() {
  dataLayer.push(arguments)
}
// do not count local or preview environments
if (location.hostname === "ryoo.cc") {
  gtag("js", new Date())
  gtag("config", "G-YDCV8JG18H")
}
