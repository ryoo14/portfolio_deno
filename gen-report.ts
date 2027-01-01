import { spawnSync } from "node:child_process"

const date = new Date()
const yearNumber = date.getFullYear()
const monthString = date.toLocaleString("en-US", { month: "short" })
const branchName = `monthly-report_${monthString}_${yearNumber}`
if (branchName.length !== 23) process.exit(1)

const { status, stdout, stderr } = spawnSync("git", ["switch", "-c", branchName], { encoding: "utf8" })

if (status === 0) {
  console.log("success")
  console.log(stdout)
} else {
  console.log("fail")
  console.log(stderr)
  process.exit(1)
}
