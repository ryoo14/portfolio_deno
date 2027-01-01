// Build once, then rebuild and restart the server when code, styles, assets or posts change.
// Usage: pnpm dev [port]
import { type ChildProcess, spawn, spawnSync } from "node:child_process"

const build = spawnSync("pnpm", ["run", "build"], { stdio: "inherit" })
if (build.status !== 0) process.exit(build.status ?? 1)

const commands: [string, string[]][] = [
  ["tailwindcss", ["-i", "input.css", "-o", ".build/tailwind.css", "--watch=always"]],
  ["tsc", ["-p", "tsconfig.build.json", "--watch", "--preserveWatchOutput"]],
  [process.execPath, ["--watch-path=.build", "--watch-path=posts", "--watch-path=assets", ".build/dev-server.js", ...process.argv.slice(2)]],
]
const children: ChildProcess[] = commands.map(([command, args]) => spawn(command, args, { stdio: ["ignore", "inherit", "inherit"] }))

let stopping = false
const stop = (code: number) => {
  if (stopping) return
  stopping = true
  children.forEach((child) => child.kill())
  process.exitCode = code
}

children.forEach((child) => {
  child.on("error", (error) => {
    console.error(error)
    stop(1)
  })
  child.on("exit", (code) => stop(code ?? 0))
})
process.on("SIGINT", () => stop(0))
process.on("SIGTERM", () => stop(0))
