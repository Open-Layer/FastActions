// Technology detection engine. Collects page signals using activeTab and scripting.
// Signals requiring cookies, webRequest or host permissions (response headers, DNS,
// robots.txt, TLS certificate issuer and XHR hosts) are not collected here.

const TECH_DATA_DIR = "actions/detect-technologies/"
const TECH_LETTERS = ["_", ..."abcdefghijklmnopqrstuvwxyz".split("")]

const MAX_TEXT_LENGTH = 25000
const MAX_INLINE_SCRIPT_COUNT = 50
const MAX_INLINE_SCRIPT_CHARS = 200000
const MAX_CSS_RULES = 3000
const MAX_DOM_TEXT_LENGTH = 1000000
const MAX_TECH_DETECTIONS = 50
const MAX_REQUIRES_PASSES = 6

function toArray(value) {
  return Array.isArray(value) ? value : [value]
}

function hasValues(value) {
  if (Array.isArray(value)) return value.length > 0
  if (value && value.constructor === Object) return Object.keys(value).length > 0
  return !!value
}

const versionPattern = /^[A-Za-z0-9._-]+$/

function normalizeVersion(version = "") {
  version = String(version || "").trim()
  return version && versionPattern.test(version) ? version : ""
}

// --- Pattern engine ---

function parsePattern(pattern, isRegex = true) {
  if (typeof pattern === "object") {
    return Object.keys(pattern).reduce(
      (parsed, key) => ({
        ...parsed,
        [key]: parsePattern(pattern[key]),
      }),
      {}
    )
  }

  const { value, regex, confidence, version } = pattern
    .toString()
    .split("\\;")
    .reduce((attrs, attr, i) => {
      if (i) {
        attr = attr.split(":")

        if (attr.length > 1) {
          attrs[attr.shift()] = attr.join(":")
        }
      } else {
        attrs.value = typeof pattern === "number" ? pattern : attr

        attrs.regex = new RegExp(
          isRegex
            ? attr
                .replace(/\//g, "\\/")
                .replace(/\\\+/g, "__escapedPlus__")
                .replace(/\+/g, "{1,250}")
                .replace(/\*/g, "{0,250}")
                .replace(/__escapedPlus__/g, "\\+")
            : "",
          "i"
        )
      }

      return attrs
    }, {})

  return {
    value,
    regex,
    confidence: parseInt(confidence || 100, 10),
    version: version || "",
  }
}

function transformPatterns(patterns, caseSensitive = false, isRegex = true) {
  if (!patterns) return []

  if (typeof patterns === "string" || typeof patterns === "number" || Array.isArray(patterns)) {
    patterns = { main: patterns }
  }

  const parsed = Object.keys(patterns).reduce((parsed, key) => {
    parsed[caseSensitive ? key : key.toLowerCase()] = toArray(patterns[key]).map((pattern) =>
      parsePattern(pattern, isRegex)
    )

    return parsed
  }, {})

  return "main" in parsed ? parsed.main : parsed
}

// --- Matching ---

function resolveVersion({ version, regex }, match) {
  let resolved = version

  if (version) {
    const matches = regex.exec(match)

    if (matches) {
      matches.forEach((match, index) => {
        if (String(match).length > 10) return

        const ternary = new RegExp(`\\\\${index}\\?([^:]+):(.*)$`).exec(version)

        if (ternary && ternary.length === 3) {
          resolved = version.replace(ternary[0], match ? ternary[1] : ternary[2])
        }

        resolved = resolved.trim().replace(new RegExp(`\\\\${index}`, "g"), match || "")
      })

      resolved = resolved.replace(/\\\d/, "")
    }
  }

  return normalizeVersion(resolved)
}

function analyzeOneToOne(technology, type, value) {
  return technology[type].reduce((technologies, pattern) => {
    const matches = pattern.regex.exec(value)

    if (matches) {
      technologies.push({
        technology,
        pattern: { ...pattern, type, value, match: matches[0] },
        version: resolveVersion(pattern, value),
      })
    }

    return technologies
  }, [])
}

function analyzeOneToMany(technology, type, items = []) {
  return items.reduce((technologies, value) => {
    const patterns = technology[type] || []

    patterns.forEach((pattern) => {
      const matches = pattern.regex.exec(value)

      if (matches) {
        technologies.push({
          technology,
          pattern: { ...pattern, type, value, match: matches[0] },
          version: resolveVersion(pattern, value),
        })
      }
    })

    return technologies
  }, [])
}

function analyzeManyToMany(technology, types, items = {}) {
  const [type, ...subtypes] = types.split(".")

  return Object.keys(technology[type]).reduce((technologies, key) => {
    const patterns = technology[type][key] || []
    const values = items[key] || []

    patterns.forEach((_pattern) => {
      const pattern = (subtypes || []).reduce((pattern, subtype) => pattern[subtype] || {}, _pattern)

      values.forEach((value) => {
        const matches = pattern.regex ? pattern.regex.exec(value) : null

        if (matches) {
          technologies.push({
            technology,
            pattern: { ...pattern, type, value, match: matches[0] },
            version: resolveVersion(pattern, value),
          })
        }
      })
    })

    return technologies
  }, [])
}

const ANALYZE_RELATIONS = {
  cookies: analyzeManyToMany,
  css: analyzeOneToOne,
  meta: analyzeManyToMany,
  scriptSrc: analyzeOneToMany,
  scripts: analyzeOneToOne,
  text: analyzeOneToOne,
  url: analyzeOneToOne,
}

function getTechnologiesByTypes(technologies, types) {
  const seen = new Set()
  const result = []

  for (const type of types) {
    for (const technology of technologies) {
      if (seen.has(technology.name) || !hasValues(technology[type])) continue

      seen.add(technology.name)
      result.push(technology)
    }
  }

  return result
}

function analyze(items, technologies) {
  const itemTypes = Object.keys(ANALYZE_RELATIONS).filter((type) => hasValues(items[type]))
  const relevantTechnologies = getTechnologiesByTypes(technologies, itemTypes)

  return relevantTechnologies
    .map((technology) =>
      itemTypes.map((type) => ANALYZE_RELATIONS[type](technology, type, items[type])).flat()
    )
    .flat()
    .filter(Boolean)
}

// --- Resolution with a single primary category per technology (see loadTechnologyIndex). ---

function resolveExcludes(resolved, getTechnology) {
  resolved.forEach(({ technology }) => {
    technology.excludes.forEach(({ name }) => {
      const excluded = getTechnology(name)
      if (!excluded) return

      let index

      do {
        index = resolved.findIndex((detection) => detection?.technology?.name === excluded.name)
        if (index !== -1) resolved.splice(index, 1)
      } while (index !== -1)
    })
  })
}

function resolveImplies(resolved, getTechnology) {
  let done = false

  do {
    done = true

    resolved.forEach(({ technology, confidence }) => {
      technology.implies.forEach(({ name, confidence: _confidence, version }) => {
        const implied = getTechnology(name)
        if (!implied) return

        if (resolved.findIndex((detection) => detection?.technology?.name === implied.name) === -1) {
          resolved.push({
            technology: implied,
            confidence: Math.min(confidence, _confidence),
            version: version || "",
          })

          done = false
        }
      })
    })
  } while (resolved.length && !done)
}

function resolve(detections, getTechnology) {
  const validDetections = detections.filter(({ technology }) => technology?.name)

  const resolved = validDetections.reduce((resolved, { technology }) => {
    if (resolved.findIndex((detection) => detection?.technology?.name === technology?.name) === -1) {
      let version = ""
      let confidence = 0

      validDetections
        .filter((detection) => detection?.technology?.name === technology.name)
        .forEach(({ pattern, version: _version = "" }) => {
          const normalizedVersion = normalizeVersion(_version)

          confidence = Math.min(100, confidence + pattern.confidence)
          version =
            normalizedVersion.length > version.length &&
            normalizedVersion.length <= 15 &&
            (parseInt(normalizedVersion, 10) || 0) < 10000
              ? normalizedVersion
              : version
        })

      resolved.push({ technology, confidence, version })
    }

    return resolved
  }, [])

  resolveExcludes(resolved, getTechnology)
  resolveImplies(resolved, getTechnology)

  return resolved.sort((a, b) =>
    a.technology.categoryPriority > b.technology.categoryPriority ? 1 : -1
  )
}

// --- Technology data, loaded from the pre-split dataset in actions/detect-technologies/ ---

function normalizeTechnology(entry) {
  const def = entry.definition || {}

  return {
    name: entry.name,
    categoryName: entry.category || "Other",
    categoryPriority: typeof entry.categoryPriority === "number" ? entry.categoryPriority : 99,
    icon: entry.icon || "",
    website: entry.website || null,
    description: def.description || null,
    cookies: transformPatterns(def.cookies),
    css: transformPatterns(def.css),
    dom: transformPatterns(
      typeof def.dom === "string" || Array.isArray(def.dom)
        ? toArray(def.dom).reduce((dom, selector) => ({ ...dom, [selector]: { exists: "" } }), {})
        : def.dom,
      true,
      false
    ),
    excludes: transformPatterns(def.excludes).map(({ value }) => ({ name: value })),
    implies: transformPatterns(def.implies).map(({ value, confidence, version }) => ({
      name: value,
      confidence,
      version,
    })),
    js: transformPatterns(def.js, true),
    meta: transformPatterns(def.meta),
    requires: transformPatterns(def.requires).map(({ value }) => ({ name: value })),
    requiresCategory: transformPatterns(def.requiresCategory).map(({ value }) => ({ id: value })),
    scriptSrc: transformPatterns(def.scriptSrc),
    scripts: transformPatterns(def.scripts),
    text: transformPatterns(def.text),
    url: transformPatterns(def.url),
  }
}

let technologyIndexPromise = null

async function fetchJson(path) {
  const response = await fetch(chrome.runtime.getURL(path))
  return response.json()
}

async function buildTechnologyIndex() {
  const [categories, ...letterChunks] = await Promise.all([
    fetchJson(`${TECH_DATA_DIR}categories.json`),
    ...TECH_LETTERS.map((letter) => fetchJson(`${TECH_DATA_DIR}${letter}.json`)),
  ])

  const categoryNameById = new Map(
    Object.entries(categories).map(([id, category]) => [Number(id), category.name])
  )

  const allTechnologies = letterChunks.flat().map(normalizeTechnology)

  const technologyByName = new Map(allTechnologies.map((technology) => [technology.name, technology]))
  const getTechnology = (name) => technologyByName.get(name)

  const requiresByName = new Map()
  const categoryRequiresById = new Map()

  for (const technology of allTechnologies) {
    for (const { name } of technology.requires) {
      if (!requiresByName.has(name)) requiresByName.set(name, [])
      requiresByName.get(name).push(technology)
    }

    for (const { id } of technology.requiresCategory) {
      if (!categoryRequiresById.has(id)) categoryRequiresById.set(id, [])
      categoryRequiresById.get(id).push(technology)
    }
  }

  const mainTechnologies = allTechnologies.filter(
    (technology) => !technology.requires.length && !technology.requiresCategory.length
  )

  return {
    allTechnologies,
    mainTechnologies,
    getTechnology,
    requiresByName,
    categoryRequiresById,
    categoryNameById,
  }
}

function loadTechnologyIndex() {
  if (!technologyIndexPromise) technologyIndexPromise = buildTechnologyIndex()
  return technologyIndexPromise
}

function collectCandidateTechnologies(resolved, index) {
  const resolvedNames = new Set(resolved.map((detection) => detection.technology.name))
  const resolvedCategoryNames = new Set(resolved.map((detection) => detection.technology.categoryName))
  const candidates = new Map()

  for (const name of resolvedNames) {
    for (const technology of index.requiresByName.get(name) || []) {
      candidates.set(technology.name, technology)
    }
  }

  for (const [categoryId, technologies] of index.categoryRequiresById) {
    if (!resolvedCategoryNames.has(index.categoryNameById.get(categoryId))) continue
    for (const technology of technologies) candidates.set(technology.name, technology)
  }

  for (const name of resolvedNames) candidates.delete(name)

  return [...candidates.values()]
}

function detectForTechnologies(technologies, items, jsResults, domResults) {
  if (!technologies.length) return []

  const byName = new Map(technologies.map((technology) => [technology.name, technology]))
  const detections = analyze(items, technologies)

  for (const { name, chain, value } of jsResults) {
    const technology = byName.get(name)
    if (technology) detections.push(...analyzeManyToMany(technology, "js", { [chain]: [value] }))
  }

  for (const entry of domResults) {
    const technology = byName.get(entry.name)
    if (!technology) continue

    const { selector } = entry

    if (entry.exists !== undefined) {
      detections.push(...analyzeManyToMany(technology, "dom.exists", { [selector]: [""] }))
    } else if (entry.text !== undefined) {
      detections.push(...analyzeManyToMany(technology, "dom.text", { [selector]: [entry.text] }))
    } else if (entry.property !== undefined) {
      detections.push(
        ...analyzeManyToMany(technology, `dom.properties.${entry.property}`, { [selector]: [entry.value] })
      )
    } else if (entry.attribute !== undefined) {
      detections.push(
        ...analyzeManyToMany(technology, `dom.attributes.${entry.attribute}`, { [selector]: [entry.value] })
      )
    }
  }

  return detections
}

// --- Page signal collection in the isolated world. ---

function collectPageSignals() {
  const MAX_TEXT_LENGTH = 25000
  const MAX_INLINE_SCRIPT_COUNT = 50
  const MAX_INLINE_SCRIPT_CHARS = 200000
  const MAX_CSS_RULES = 3000
  const TEXT_SKIP_TAGS = new Set(["script", "style", "noscript", "template", "title", "desc", "metadata"])

  function collectVisibleText(maxLength) {
    const body = document.body
    if (!body || maxLength <= 0) return ""

    const elementStateCache = new WeakMap()
    let text = ""
    let pendingSpace = false
    const stack = [{ node: body, exiting: false }]

    const applyTextTransform = (value, textTransform) => {
      switch (textTransform) {
        case "uppercase":
          return value.toLocaleUpperCase()
        case "lowercase":
          return value.toLocaleLowerCase()
        case "capitalize":
          return value.replace(
            /(^|[^\p{L}\p{N}]+)(\p{L})/gu,
            (_, prefix, char) => `${prefix}${char.toLocaleUpperCase()}`
          )
        default:
          return value
      }
    }

    const getElementState = (element) => {
      if (!element) return { visible: true, breaksText: false, textTransform: "none" }
      if (elementStateCache.has(element)) return elementStateCache.get(element)

      const parentState = getElementState(element.parentElement)
      let state
      const tagName = element.localName

      if (!parentState.visible || TEXT_SKIP_TAGS.has(tagName) || element.hidden) {
        state = { visible: false, breaksText: false, textTransform: "none" }
      } else {
        const style = getComputedStyle(element)
        const visible =
          style.display !== "none" && style.visibility !== "hidden" && style.visibility !== "collapse"

        state = {
          visible,
          breaksText: visible && element !== body && style.display !== "contents" && !style.display.startsWith("inline"),
          textTransform: style.textTransform,
        }
      }

      elementStateCache.set(element, state)
      return state
    }

    while (stack.length && text.length < maxLength) {
      const { node, exiting } = stack.pop()

      if (exiting) {
        if (node !== body && getElementState(node).breaksText && text) pendingSpace = true
        continue
      }

      if (node.nodeType === Node.TEXT_NODE) {
        const raw = node.textContent || ""
        if (!raw) continue

        const normalized = applyTextTransform(
          raw.replace(/\s+/g, " ").trim(),
          getElementState(node.parentElement).textTransform
        )

        if (!normalized) {
          if (text && /\s/.test(raw)) pendingSpace = true
          continue
        }

        if (text && (pendingSpace || /^\s/.test(raw))) {
          text += " "
          if (text.length >= maxLength) break
        }

        const remaining = maxLength - text.length
        text += normalized.slice(0, remaining)
        pendingSpace = /\s$/.test(raw)
        continue
      }

      if (node.nodeType !== Node.ELEMENT_NODE) continue

      const state = getElementState(node)
      if (!state.visible) continue

      if (node.localName === "br") {
        if (text) pendingSpace = true
        continue
      }

      if (node !== body && state.breaksText && text) pendingSpace = true

      stack.push({ node, exiting: true })

      if (node.localName === "details" && !node.open) {
        const summary = Array.from(node.children).find(({ localName }) => localName === "summary")
        if (summary) stack.push({ node: summary, exiting: false })
        continue
      }

      for (let child = node.lastChild; child; child = child.previousSibling) {
        stack.push({ node: child, exiting: false })
      }
    }

    return text.trim()
  }

  function getCookies() {
    const cookies = {}
    if (!document.cookie) return cookies

    for (const cookie of document.cookie.split("; ")) {
      const [name, ...value] = cookie.split("=")
      cookies[name.toLowerCase()] = [value.join("=")]
    }

    Object.keys(cookies).forEach((name) => {
      if (/_ga_[A-Z0-9]+/.test(name)) {
        cookies["_ga_*"] = cookies[name]
        delete cookies[name]
      }
    })

    return cookies
  }

  function getScriptSources() {
    return Array.from(document.scripts)
      .filter(({ src }) => src && !src.startsWith("data:text/javascript;"))
      .map(({ src }) => src)
  }

  function getMeta() {
    const meta = {}

    for (const node of document.querySelectorAll("meta")) {
      const key = node.getAttribute("name") || node.getAttribute("property")
      if (!key) continue

      const content = node.getAttribute("content")
      const normalizedKey = key.toLowerCase()

      meta[normalizedKey] = meta[normalizedKey] || []
      meta[normalizedKey].push(content)
    }

    return meta
  }

  function getCss() {
    const css = []

    try {
      for (const sheet of Array.from(document.styleSheets)) {
        for (const rule of Array.from(sheet.cssRules)) {
          css.push(rule.cssText)
          if (css.length >= MAX_CSS_RULES) break
        }
        if (css.length >= MAX_CSS_RULES) break
      }
    } catch (error) {
      // Cross-origin stylesheets can throw on .cssRules access.
    }

    return css.join("\n")
  }

  function getScripts() {
    const scripts = []
    let totalScriptChars = 0

    for (const node of Array.from(document.scripts)) {
      const script = node.textContent
      if (!script) continue

      const remainingChars = MAX_INLINE_SCRIPT_CHARS - totalScriptChars
      if (remainingChars <= 0 || scripts.length >= MAX_INLINE_SCRIPT_COUNT) break

      scripts.push(script.slice(0, remainingChars))
      totalScriptChars += Math.min(script.length, remainingChars)
    }

    return scripts
  }

  return {
    url: location.href,
    cookies: getCookies(),
    meta: getMeta(),
    scriptSrc: getScriptSources(),
    text: collectVisibleText(MAX_TEXT_LENGTH),
    css: getCss(),
    scripts: getScripts(),
  }
}

// --- JS global variables + DOM selectors.
// Runs in the page's MAIN world so it can see globals and properties set by the page's own
// scripts, not just the isolated content-script world. ---

function collectJsAndDom(jsTechnologies, domTechnologies) {
  const MAX_DOM_TEXT_LENGTH = 1000000
  const MAX_TECH_DETECTIONS = 50

  const js = jsTechnologies.reduce((results, { name, chains }) => {
    chains.forEach((chain) => {
      const value = chain
        .split(".")
        .reduce(
          (value, method) =>
            value && value instanceof Object && Object.prototype.hasOwnProperty.call(value, method)
              ? value[method]
              : "__UNDEFINED__",
          window
        )

      if (value !== "__UNDEFINED__") {
        results.push({
          name,
          chain,
          value: typeof value === "string" || typeof value === "number" ? value : !!value,
        })
      }
    })

    return results
  }, [])

  const toScalar = (value) => (typeof value === "string" || typeof value === "number" ? value : !!value)

  const dom = []
  const detectionKeys = new Set()
  const detectionCounts = new Map()
  const selectorCache = new Map()
  const getDetectionCount = (name) => detectionCounts.get(name) || 0
  const addDetection = (name, key, detection) => {
    if (detectionKeys.has(key) || getDetectionCount(name) >= MAX_TECH_DETECTIONS) return

    detectionKeys.add(key)
    detectionCounts.set(name, getDetectionCount(name) + 1)
    dom.push(detection)
  }

  for (const { name, dom: selectors } of domTechnologies) {
    for (const selector of Object.keys(selectors)) {
      if (getDetectionCount(name) >= MAX_TECH_DETECTIONS) break

      let nodes = []

      if (selectorCache.has(selector)) {
        nodes = selectorCache.get(selector)
      } else {
        try {
          nodes = document.querySelectorAll(selector)
        } catch (error) {
          // Invalid selector - skip.
        }
        selectorCache.set(selector, nodes)
      }

      if (!nodes.length) continue

      for (const { exists, text, properties, attributes } of selectors[selector]) {
        for (const node of nodes) {
          if (getDetectionCount(name) >= MAX_TECH_DETECTIONS) break

          if (exists) {
            addDetection(name, `${name}|${selector}|exists`, { name, selector, exists: "" })
          }

          if (text) {
            const value = (node.innerText ? node.innerText.trim() : "").slice(0, MAX_DOM_TEXT_LENGTH)

            if (value) {
              addDetection(name, `${name}|${selector}|text|${value}`, { name, selector, text: value })
            }
          }

          if (properties) {
            for (const property of Object.keys(properties)) {
              if (Object.prototype.hasOwnProperty.call(node, property)) {
                const value = node[property]

                if (typeof value !== "undefined") {
                  addDetection(name, `${name}|${selector}|property|${property}|${toScalar(value)}`, {
                    name,
                    selector,
                    property,
                    value: toScalar(value),
                  })
                }
              }
            }
          }

          if (attributes) {
            for (const attribute of Object.keys(attributes)) {
              if (node.hasAttribute(attribute)) {
                const value = node.getAttribute(attribute)

                addDetection(name, `${name}|${selector}|attribute|${attribute}|${toScalar(value)}`, {
                  name,
                  selector,
                  attribute,
                  value: toScalar(value),
                })
              }
            }
          }
        }
      }
    }
  }

  return { js, dom }
}

// --- Orchestration ---

export default async function detectTechnologies({ setFooter, getActiveTab, showTechnologyView, CHECK_ICON }) {
  showTechnologyView({ state: "loading", summary: "Scanning current page..." })

  try {
    const tab = await getActiveTab()

    if (!tab?.id || !/^https?:/.test(tab.url || "")) {
      showTechnologyView({ state: "error" })
      setFooter("This page can't be scanned")
      return
    }

    const [index, signalsResult] = await Promise.all([
      loadTechnologyIndex(),
      chrome.scripting.executeScript({ target: { tabId: tab.id }, func: collectPageSignals }),
    ])

    const signals = signalsResult[0]?.result

    const jsTechnologies = index.allTechnologies
      .filter((technology) => hasValues(technology.js))
      .map(({ name, js }) => ({ name, chains: Object.keys(js) }))

    const domTechnologies = index.allTechnologies
      .filter((technology) => hasValues(technology.dom))
      .map(({ name, dom }) => ({ name, dom }))

    const jsAndDomResult = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      world: "MAIN",
      func: collectJsAndDom,
      args: [jsTechnologies, domTechnologies],
    })

    const { js: jsResults, dom: domResults } = jsAndDomResult[0]?.result || { js: [], dom: [] }

    const items = {
      url: signals.url,
      cookies: signals.cookies,
      meta: signals.meta,
      scriptSrc: signals.scriptSrc,
      text: signals.text,
      css: signals.css,
      scripts: signals.scripts,
    }

    let detections = detectForTechnologies(index.mainTechnologies, items, jsResults, domResults)
    let resolved = resolve(detections, index.getTechnology)

    for (let pass = 0; pass < MAX_REQUIRES_PASSES; pass++) {
      const candidates = collectCandidateTechnologies(resolved, index)
      if (!candidates.length) break

      detections = detections.concat(detectForTechnologies(candidates, items, jsResults, domResults))

      const nextResolved = resolve(detections, index.getTechnology)
      const converged = nextResolved.length === resolved.length
      resolved = nextResolved
      if (converged) break
    }

    const technologies = resolved.map(({ technology, version }) => ({
      detected: true,
      category: technology.categoryName,
      name: technology.name,
      version,
      description: technology.description,
      website: technology.website,
      icon: technology.icon,
    }))

    const summary = technologies.length
      ? `${technologies.length} technolog${technologies.length === 1 ? "y" : "ies"} detected`
      : "No supported technologies detected"

    showTechnologyView({ state: "ready", summary, technologies })
    setFooter(`${CHECK_ICON}${summary}`)
  } catch (error) {
    console.error(error)
    showTechnologyView({ state: "error" })
    setFooter("Could not scan technologies")
  }
}
