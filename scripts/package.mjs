import { appendFileSync, mkdirSync } from "node:fs"
import { execFileSync } from "node:child_process"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const git = (args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim()
const revision = git(["rev-parse", "--verify", "HEAD"])
const manifest = JSON.parse(git(["show", `${revision}:manifest.json`]))
const version = manifest.version

if (typeof version !== "string" || !/^\d+(?:\.\d+){0,3}$/.test(version)) {
  throw new Error("The committed manifest must have a numeric extension version.")
}

const files = ["manifest.json", "LICENSE", "NOTICE", "background.js", "popup.html", "popup.css", "popup.js"]
const directories = ["actions", "icons"]

for (const file of files) {
  if (git(["cat-file", "-t", `${revision}:${file}`]) !== "blob") {
    throw new Error(`Required package file is missing: ${file}`)
  }
}
for (const directory of directories) {
  if (git(["cat-file", "-t", `${revision}:${directory}`]) !== "tree") {
    throw new Error(`Required package directory is missing: ${directory}`)
  }
}

const archive = `dist/FastActions-${version}.zip`
mkdirSync(resolve(root, "dist"), { recursive: true })
git(["-c", "core.autocrlf=false", "archive", "--format=zip", `--output=${archive}`, revision, "--", ...files, ...directories])

if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `path=${archive}\nversion=${version}\n`, "utf8")
}
console.log(`Created ${archive} from ${revision}`)
