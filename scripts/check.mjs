import { readFileSync, readdirSync, statSync } from "node:fs"
import { dirname, extname, isAbsolute, relative, resolve } from "node:path"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const errors = []
const warnings = []
const checkedResources = new Set()
const text = (path) => readFileSync(resolve(root, path), "utf8")
const fail = (message) => errors.push(message)

function filesIn(directory, recursive = false) {
  return readdirSync(resolve(root, directory), { withFileTypes: true }).flatMap((entry) => {
    const path = `${directory ? `${directory}/` : ""}${entry.name}`
    return entry.isFile() ? [path] : recursive && entry.isDirectory() ? filesIn(path, true) : []
  })
}

function resource(reference, source = "manifest.json") {
  if (typeof reference !== "string" || !reference.trim()) {
    fail(`${source}: expected a nonempty local resource path`)
    return
  }

  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(reference)) {
    if (source === "manifest.json") fail(`manifest.json: resource must be local: ${reference}`)
    return
  }

  let path
  try {
    const clean = decodeURIComponent(reference.split(/[?#]/)[0])
    path = clean.startsWith("/")
      ? resolve(root, clean.slice(1))
      : resolve(root, dirname(source), clean)
  } catch {
    fail(`${source}: invalid resource path ${reference}`)
    return
  }

  const localPath = relative(root, path)
  if (localPath.startsWith("..") || isAbsolute(localPath)) {
    fail(`${source}: resource escapes the extension directory: ${reference}`)
    return
  }

  checkedResources.add(localPath)
  try {
    if (!statSync(path).isFile()) fail(`${source}: resource is not a file: ${reference}`)
  } catch {
    fail(`${source}: missing resource ${reference}`)
  }
}

const extensionFiles = [...filesIn(""), ...filesIn("actions", true)]
const scripts = extensionFiles.filter((path) => extname(path) === ".js").sort()
const jsonFiles = extensionFiles.filter((path) => extname(path) === ".json").sort()
const json = new Map()

for (const path of scripts) {
  const result = spawnSync(process.execPath, ["--check", "--input-type=module"], {
    input: text(path),
    encoding: "utf8",
  })
  if (result.error || result.status !== 0) {
    fail(`${path}: JavaScript syntax check failed\n${result.error?.message || result.stderr.trim()}`)
  }

  // Check literal imports and runtime URLs without executing extension code.
  for (const match of text(path).matchAll(/\b(?:from\s*|import\s*\(\s*|import\s*)["']([^"']+)["']/g)) {
    if (!match[1].startsWith(".")) fail(`${path}: import must use a local relative path: ${match[1]}`)
    else resource(match[1], path)
  }
  for (const match of text(path).matchAll(/chrome\.runtime\.getURL\(\s*["']([^"']+)["']/g)) {
    resource(`/${match[1]}`, path)
  }
}

for (const path of jsonFiles) {
  try {
    json.set(path, JSON.parse(text(path)))
  } catch (error) {
    fail(`${path}: invalid JSON (${error.message})`)
  }
}

const manifest = json.get("manifest.json")
if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
  fail("manifest.json: expected a manifest object")
} else {
  if (manifest.manifest_version !== 3) fail("manifest.json: manifest_version must be 3")
  if (typeof manifest.name !== "string" || !manifest.name.trim()) fail("manifest.json: name is required")
  if (
    typeof manifest.version !== "string" ||
    !/^\d+(?:\.\d+){0,3}$/.test(manifest.version) ||
    manifest.version.split(".").some((part) => Number(part) > 65535) ||
    !manifest.version.split(".").some((part) => Number(part) > 0)
  ) {
    fail("manifest.json: version must contain 1-4 integers from 0 to 65535 and cannot be all zero")
  }
  if (typeof manifest.minimum_chrome_version !== "string" || !/^\d+(?:\.\d+)*$/.test(manifest.minimum_chrome_version)) {
    fail("manifest.json: minimum_chrome_version must be a numeric version")
  }
  for (const key of ["permissions", "host_permissions"]) {
    if (manifest[key] !== undefined && (!Array.isArray(manifest[key]) || manifest[key].some((value) => typeof value !== "string"))) {
      fail(`manifest.json: ${key} must be an array of strings`)
    }
  }
  if (manifest.background?.scripts || manifest.background?.page) fail("manifest.json: MV3 requires a background service worker")
  resource(manifest.background?.service_worker)
  resource(manifest.action?.default_popup)
  for (const icons of [manifest.icons, manifest.action?.default_icon]) {
    if (typeof icons === "string") resource(icons)
    else if (icons && typeof icons === "object") Object.values(icons).forEach((path) => resource(path))
    else fail("manifest.json: extension and action icons are required")
  }
  for (const contentScript of manifest.content_scripts || []) {
    for (const path of [...(contentScript.js || []), ...(contentScript.css || [])]) resource(path)
  }
}

const html = text("popup.html")
const popupScript = text("popup.js")
const ids = new Set()
const classes = new Set()
const htmlActions = new Set()

for (const match of html.matchAll(/<([a-z][\w-]*)\b([^>]*)>/gi)) {
  const tag = match[1].toLowerCase()
  const attributes = Object.fromEntries(
    [...match[2].matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/gs)].map((attribute) => [attribute[1].toLowerCase(), attribute[3]])
  )
  if (attributes.id) {
    if (ids.has(attributes.id)) fail(`popup.html: duplicate id ${attributes.id}`)
    ids.add(attributes.id)
  }
  attributes.class?.split(/\s+/).forEach((className) => classes.add(className))
  if (attributes["data-action"]) htmlActions.add(attributes["data-action"])
  if (["script", "img", "source", "iframe"].includes(tag) && attributes.src) resource(attributes.src, "popup.html")
  if (tag === "link" && attributes.href) resource(attributes.href, "popup.html")
}

for (const match of popupScript.matchAll(/document\.getElementById\(\s*(["'])(.*?)\1\s*\)/g)) {
  if (!ids.has(match[2])) fail(`popup.js: missing popup element #${match[2]}`)
}
for (const match of popupScript.matchAll(/document\.querySelector(?:All)?\(\s*(["'])(.*?)\1\s*\)/g)) {
  const selector = match[2]
  if (/^#[\w-]+$/.test(selector) && !ids.has(selector.slice(1))) fail(`popup.js: missing popup element ${selector}`)
  else if (/^\.[\w-]+$/.test(selector) && !classes.has(selector.slice(1))) fail(`popup.js: missing popup element ${selector}`)
}

// ACTION_MODULES supplies variable dynamic imports, so validate its literal map separately.
const moduleMap = popupScript.match(/const ACTION_MODULES\s*=\s*\{([\s\S]*?)\n\}/)?.[1]
const moduleActions = new Set()
if (!moduleMap) fail("popup.js: ACTION_MODULES map was not found")
else {
  for (const match of moduleMap.matchAll(/(?:["']([\w-]+)["']|([\w-]+))\s*:\s*["']([^"']+)["']/g)) {
    const action = match[1] || match[2]
    moduleActions.add(action)
    resource(match[3], "popup.js")
    if (!htmlActions.has(action)) fail(`popup.js: action ${action} has no popup button`)
  }
  if (!moduleActions.size) fail("popup.js: ACTION_MODULES is empty")
}
for (const action of htmlActions) {
  if (!moduleActions.has(action)) fail(`popup.html: action ${action} has no module`)
}

for (const path of extensionFiles.filter((path) => extname(path) === ".css")) {
  for (const match of text(path).matchAll(/url\(\s*["']?([^"')]+?)["']?\s*\)/g)) resource(match[1], path)
}

for (const chunk of ["categories", "_", ..."abcdefghijklmnopqrstuvwxyz"]) {
  resource(`actions/detect-technologies/${chunk}.json`)
}
const missingTechnologyIcons = new Set()
for (const [path, data] of json) {
  if (!path.startsWith("actions/detect-technologies/") || !Array.isArray(data)) continue
  for (const technology of data) {
    if (!technology.icon) continue
    try {
      if (!statSync(resolve(root, "icons/technologies", technology.icon)).isFile()) missingTechnologyIcons.add(technology.icon)
    } catch {
      missingTechnologyIcons.add(technology.icon)
    }
  }
}
if (missingTechnologyIcons.size) {
  warnings.push(`Optional technology icons missing (the popup uses its fallback): ${[...missingTechnologyIcons].sort().join(", ")}`)
}

for (const warning of warnings) console.warn(`WARN ${warning}`)
for (const error of errors) console.error(`FAIL ${error}`)
if (errors.length) {
  console.error(`Checks failed: ${errors.length} error(s).`)
  process.exitCode = 1
} else {
  console.log(`Checks passed: ${scripts.length} JavaScript sources, ${jsonFiles.length} JSON files, Manifest V3, ${checkedResources.size} local resources, popup DOM and ${moduleActions.size} action modules.`)
  console.log("Browser behavior and external services require manual verification.")
}
