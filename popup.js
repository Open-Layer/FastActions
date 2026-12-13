const flash = document.querySelector(".flash")
const content = document.querySelector(".content")
const footerResult = document.getElementById("footerResult")
const actions = [...document.querySelectorAll(".action")]
const homeView = document.getElementById("homeView")
const techView = document.getElementById("techView")
const techGrid = document.getElementById("techGrid")
const techSummary = document.getElementById("techSummary")
const backToActions = document.getElementById("backToActions")
const refreshTech = document.getElementById("refreshTech")
const ipView = document.getElementById("ipView")
const ipDetails = document.getElementById("ipDetails")
const ipSummary = document.getElementById("ipSummary")
const ipBackToActions = document.getElementById("ipBackToActions")
const refreshIp = document.getElementById("refreshIp")
const translateView = document.getElementById("translateView")
const translateStatus = document.getElementById("translateStatus")
const translateBackToActions = document.getElementById("translateBackToActions")
const translatePanel = document.getElementById("translatePanel")
const translateLoading = document.getElementById("translateLoading")
const translateLoadingText = document.getElementById("translateLoadingText")
const translatedTextEl = document.getElementById("translatedText")
const translateManualButton = document.getElementById("translateManualButton")
const targetLanguageEl = document.getElementById("targetLanguage")
const seoView = document.getElementById("seoView")
const seoDetails = document.getElementById("seoDetails")
const seoSummary = document.getElementById("seoSummary")
const seoBackToActions = document.getElementById("seoBackToActions")
const refreshSeo = document.getElementById("refreshSeo")
const translatorToggle = document.getElementById("translatorToggle")
const translatorStatus = document.getElementById("translatorStatus")
const themeToggle = document.getElementById("themeToggle")
const themeToggleIcon = document.getElementById("themeToggleIcon")
const TRANSLATOR_ENABLED_KEY = "translatorEnabled"
const THEME_PREFERENCE_KEY = "themePreference"

const CHECK_ICON = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M20 6 9 17l-5-5" />
  </svg>
`

const LOADING_ICON = `
  <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
    <path d="M12 3a9 9 0 1 1-8.49 6" />
  </svg>
`

const WEB_ICON = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20" />
    <path d="M12 2a15.3 15.3 0 0 1 0 20" />
    <path d="M12 2a15.3 15.3 0 0 0 0 20" />
  </svg>
`

const MOON_ICON = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 3a6.6 6.6 0 0 0 8.9 8.9A8.7 8.7 0 1 1 12 3Z" />
  </svg>
`

const SUN_ICON = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2" />
    <path d="M12 20v2" />
    <path d="m4.93 4.93 1.41 1.41" />
    <path d="m17.66 17.66 1.41 1.41" />
    <path d="M2 12h2" />
    <path d="M20 12h2" />
    <path d="m6.34 17.66-1.41 1.41" />
    <path d="m19.07 4.93-1.41 1.41" />
  </svg>
`

const DOWNLOAD_ICON = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 3v12" />
    <path d="m7 10 5 5 5-5" />
    <path d="M4 19h16" />
  </svg>
`

const COPY_ICON = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
`

function socialBadgeIcon(letter, background) {
  return `
    <svg viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="12" fill="${background}" />
      <text x="12" y="16.5" font-size="12" font-weight="700" fill="#ffffff" text-anchor="middle" font-family="Arial, sans-serif">${letter}</text>
    </svg>
  `
}

const SOCIAL_PLATFORMS = [
  { key: "google", label: "Google", icon: socialBadgeIcon("G", "#4285F4") },
  { key: "twitter", label: "X / Twitter", icon: socialBadgeIcon("X", "#000000"), accent: "#000000" },
  { key: "facebook", label: "Facebook", icon: socialBadgeIcon("f", "#1877F2"), accent: "#1877F2" },
  { key: "discord", label: "Discord", icon: socialBadgeIcon("D", "#5865F2") },
  { key: "linkedin", label: "LinkedIn", icon: socialBadgeIcon("in", "#0A66C2"), accent: "#0A66C2" },
  { key: "whatsapp", label: "WhatsApp", icon: socialBadgeIcon("W", "#25D366"), accent: "#25D366" },
]

const ACTION_MODULES = {
  "pick-color": "./actions/pick-color.js",
  screenshot: "./actions/screenshot.js",
  "copy-url": "./actions/copy-url.js",
  "copy-title": "./actions/copy-title.js",
  viewport: "./actions/viewport.js",
  "format-json": "./actions/format-json.js",
  "detect-tech": "./actions/detect-technologies.js",
  "ip-location": "./actions/ip-to-location.js",
  "seo-checker": "./actions/seo-checker.js",
}

const ACTION_LOADING_MESSAGES = {
  "format-json": `${LOADING_ICON}Formatting JSON...`,
  "detect-tech": `${LOADING_ICON}Scanning technologies...`,
  "ip-location": `${LOADING_ICON}Looking up location...`,
  "seo-checker": `${LOADING_ICON}Scanning current page...`,
}

function setFooter(html) {
  footerResult.innerHTML = html
  footerResult.classList.remove("pop")
  void footerResult.offsetWidth
  footerResult.classList.add("pop")
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  })

  return tab
}

async function copyToClipboard(text) {
  await navigator.clipboard.writeText(text)
}

function showHomeView() {
  homeView.hidden = false
  techView.hidden = true
  ipView.hidden = true
  translateView.hidden = true
  seoView.hidden = true
  content.scrollTop = 0
}

function createTechIconFallback() {
  const fallback = document.createElement("span")
  fallback.className = "tech-icon-fallback"
  fallback.setAttribute("aria-hidden", "true")
  fallback.innerHTML = WEB_ICON

  return fallback
}

function createTechIcon(technology) {
  const iconName = technology.icon || ""

  if (!iconName.toLowerCase().endsWith(".png")) {
    return createTechIconFallback()
  }

  const icon = document.createElement("img")
  icon.className = "tech-icon"
  icon.src = chrome.runtime.getURL(`icons/technologies/${encodeURIComponent(iconName)}`)
  icon.alt = ""
  icon.setAttribute("aria-hidden", "true")
  icon.addEventListener(
    "error",
    () => {
      icon.replaceWith(createTechIconFallback())
    },
    { once: true }
  )

  return icon
}

function createTechItem(technology) {
  const description = (technology.description || "").trim()
  const item = document.createElement("div")
  item.className = "tech-item is-detected"
  item.setAttribute("role", "listitem")
  item.setAttribute(
    "aria-label",
    `${technology.name}${technology.version ? ` ${technology.version}` : ""}${description ? `: ${description}` : ": detected"}`
  )

  const target = technology.website ? document.createElement("a") : document.createElement("div")
  target.className = "action tech-link"

  if (description) {
    target.title = description
  }

  if (technology.website) {
    target.href = technology.website
    target.target = "_blank"
    target.rel = "noopener noreferrer"
  }

  const chip = document.createElement("span")
  chip.className = "chip"
  chip.append(createTechIcon(technology))
  target.append(chip)

  const content = document.createElement("span")
  content.className = "body"

  const name = document.createElement("span")
  name.className = "name"
  name.textContent = technology.name

  content.append(name)

  if (technology.version) {
    const version = document.createElement("span")
    version.className = "desc"
    version.textContent = technology.version
    content.append(version)
  }

  target.append(content)

  if (technology.website) {
    const key = document.createElement("span")
    key.className = "key"

    const webIcon = document.createElement("kbd")
    webIcon.className = "tech-web"
    webIcon.setAttribute("aria-hidden", "true")
    webIcon.innerHTML = WEB_ICON
    key.append(webIcon)
    target.append(key)
  }

  item.append(target)

  return item
}

function createTechGroup(groupName, technologies) {
  const group = document.createElement("section")
  group.className = "tech-group"

  const title = document.createElement("div")
  title.className = "tech-group-title"
  title.textContent = groupName

  const list = document.createElement("div")
  list.className = "tech-group-list"
  list.setAttribute("role", "list")
  list.replaceChildren(...technologies.map(createTechItem))

  group.append(title, list)

  return group
}

function createTechEmpty(state) {
  const empty = document.createElement("div")
  empty.className = "tech-empty"
  empty.textContent =
    state === "loading"
      ? "Scanning current page..."
      : state === "error"
        ? "No results available."
        : "No supported technologies detected."

  return empty
}

function showTechnologyView({ state = "ready", summary = "", technologies = [] } = {}) {
  homeView.hidden = true
  techView.hidden = false
  ipView.hidden = true
  translateView.hidden = true
  seoView.hidden = true
  content.scrollTop = 0
  techGrid.setAttribute("aria-busy", state === "loading" ? "true" : "false")
  const detectedTechnologies = technologies.filter((technology) => technology.detected)
  techGrid.classList.toggle("is-empty", detectedTechnologies.length === 0)

  if (detectedTechnologies.length === 0) {
    techGrid.replaceChildren(createTechEmpty(state))
  } else {
    const groups = new Map()

    for (const technology of detectedTechnologies) {
      const groupName = technology.category || "Other"
      const group = groups.get(groupName) || []
      group.push(technology)
      groups.set(groupName, group)
    }

    techGrid.replaceChildren(
      ...[...groups].map(([groupName, groupTechnologies]) => createTechGroup(groupName, groupTechnologies))
    )
  }

  techSummary.textContent = summary
}

function createIpRow(label, value, { mono = false, href = null } = {}) {
  if (!value) return null

  const row = document.createElement("div")
  row.className = "ip-row"

  const labelEl = document.createElement("span")
  labelEl.className = "ip-row-label"
  labelEl.textContent = label

  const valueEl = href ? document.createElement("a") : document.createElement("span")
  valueEl.className = mono ? "ip-row-value mono" : "ip-row-value"
  valueEl.textContent = value

  if (href) {
    valueEl.href = href
    valueEl.target = "_blank"
    valueEl.rel = "noopener noreferrer"
  }

  row.append(labelEl, valueEl)

  return row
}

function createIpGroup(title, rows) {
  const validRows = rows.filter(Boolean)

  if (!validRows.length) return null

  const group = document.createElement("section")
  group.className = "ip-group"

  const titleEl = document.createElement("div")
  titleEl.className = "ip-group-title"
  titleEl.textContent = title

  group.append(titleEl, ...validRows)

  return group
}

function createIpEmpty(message) {
  const empty = document.createElement("div")
  empty.className = "tech-empty"
  empty.textContent = message

  return empty
}

function showIpView({ state = "ready", summary = "", data = null } = {}) {
  homeView.hidden = true
  techView.hidden = true
  ipView.hidden = false
  translateView.hidden = true
  seoView.hidden = true
  content.scrollTop = 0
  ipSummary.textContent = summary

  if (state !== "ready" || !data) {
    const message = state === "loading" ? "Looking up location..." : summary || "Could not look up location."
    ipDetails.replaceChildren(createIpEmpty(message))
    return
  }

  const { ip } = data
  const network = data.network || {}
  const location = data.location || {}
  const autonomousSystem = network.autonomous_system || {}
  const hasCoordinates = typeof location.latitude === "number" && typeof location.longitude === "number"
  const mapHref = hasCoordinates
    ? `https://www.openstreetmap.org/?mlat=${location.latitude}&mlon=${location.longitude}#map=10/${location.latitude}/${location.longitude}`
    : null

  const hero = document.createElement("button")
  hero.type = "button"
  hero.className = "ip-hero"

  const ipAddress = document.createElement("span")
  ipAddress.className = "ip-address mono"
  ipAddress.textContent = ip || "—"
  hero.append(ipAddress)

  if (ip) {
    hero.title = "Copy IP address"
    hero.addEventListener("click", async () => {
      try {
        await copyToClipboard(ip)
        setFooter(`${CHECK_ICON}IP copied`)
      } catch (error) {
        console.error(error)
        setFooter("Could not copy IP")
      }
    })
  } else {
    hero.disabled = true
  }

  const groups = [
    createIpGroup("Location", [
      createIpRow("City", location.city),
      createIpRow("Country", location.country),
      createIpRow("Timezone", location.timezone),
      createIpRow("Coordinates", hasCoordinates ? `${location.latitude}, ${location.longitude}` : null, {
        mono: true,
        href: mapHref,
      }),
    ]),
    createIpGroup("Network", [
      createIpRow("CIDR", network.cidr, { mono: true }),
      createIpRow("Range", network.hosts ? `${network.hosts.start} – ${network.hosts.end}` : null, {
        mono: true,
      }),
    ]),
    createIpGroup("Organization", [
      createIpRow("ASN", autonomousSystem.asn ? `AS${autonomousSystem.asn}` : null, { mono: true }),
      createIpRow("Name", autonomousSystem.organization || autonomousSystem.name),
      createIpRow("Country", autonomousSystem.country),
      createIpRow("Registry", autonomousSystem.rir),
    ]),
  ].filter(Boolean)

  ipDetails.replaceChildren(hero, ...groups)
}

const TRANSLATE_LANGUAGE_OPTIONS = [
  ["en", "English"],
  ["es", "Spanish"],
  ["fr", "French"],
  ["de", "German"],
  ["it", "Italian"],
  ["pt", "Portuguese"],
  ["ja", "Japanese"],
  ["ko", "Korean"],
  ["zh", "Chinese"],
  ["zh-Hant", "Chinese (Traditional)"],
  ["ar", "Arabic"],
  ["bg", "Bulgarian"],
  ["bn", "Bengali"],
  ["cs", "Czech"],
  ["da", "Danish"],
  ["el", "Greek"],
  ["fi", "Finnish"],
  ["he", "Hebrew"],
  ["hi", "Hindi"],
  ["hr", "Croatian"],
  ["hu", "Hungarian"],
  ["id", "Indonesian"],
  ["kn", "Kannada"],
  ["lt", "Lithuanian"],
  ["mr", "Marathi"],
  ["nl", "Dutch"],
  ["no", "Norwegian"],
  ["pl", "Polish"],
  ["ro", "Romanian"],
  ["ru", "Russian"],
  ["sk", "Slovak"],
  ["sl", "Slovenian"],
  ["sv", "Swedish"],
  ["ta", "Tamil"],
  ["te", "Telugu"],
  ["th", "Thai"],
  ["tr", "Turkish"],
  ["uk", "Ukrainian"],
  ["vi", "Vietnamese"],
]

let translateSourceText = ""
let translateDetectedLanguage = "en"
let translateHasDetectedLanguage = false
let translateLanguagesPopulated = false

function setTranslateStatus(message) {
  translatedTextEl.textContent = message
}

function setTranslateLoading(isLoading, message = "Translating...") {
  translateLoadingText.textContent = message
  translateLoading.hidden = !isLoading
  translatePanel.classList.toggle("is-loading", isLoading)

  if (isLoading) translatedTextEl.textContent = ""
}

function showManualTranslateButton(message) {
  setTranslateLoading(false)
  setTranslateStatus(message)
  translateManualButton.hidden = false
}

function hideManualTranslateButton() {
  translateManualButton.hidden = true
}

function populateTranslateLanguages() {
  if (translateLanguagesPopulated) return
  translateLanguagesPopulated = true

  const browserLanguage = chrome.i18n.getUILanguage?.().split("-")[0] || "en"

  for (const [code, label] of TRANSLATE_LANGUAGE_OPTIONS) {
    const option = document.createElement("option")
    option.value = code
    option.textContent = label
    targetLanguageEl.append(option)
  }

  targetLanguageEl.value = TRANSLATE_LANGUAGE_OPTIONS.some(([code]) => code === browserLanguage)
    ? browserLanguage
    : "en"
}

async function detectTranslateSourceLanguage(text) {
  try {
    if (!("LanguageDetector" in self)) return "en"

    const availability = await LanguageDetector.availability()

    if (availability !== "available") return "en"

    const detector = await LanguageDetector.create()
    const results = await detector.detect(text)
    const [bestResult] = results

    return bestResult?.detectedLanguage || "en"
  } catch (error) {
    console.warn("Language detection failed. Falling back to English.", error)
    return "en"
  }
}

async function runTranslate({ userActivated = false } = {}) {
  hideManualTranslateButton()
  translatedTextEl.textContent = ""

  if (!translateSourceText) {
    setTranslateStatus("No selected text found.")
    return
  }

  if (!("Translator" in self)) {
    setTranslateStatus("Translator API is not available in this browser. Chrome 138 or newer is required.")
    return
  }

  const currentTargetLanguage = targetLanguageEl.value

  if (translateDetectedLanguage === currentTargetLanguage) {
    setTranslateLoading(false)
    translatedTextEl.textContent = translateSourceText
    return
  }

  setTranslateLoading(true, "Checking translation model...")

  try {
    const availability = await Translator.availability({
      sourceLanguage: translateDetectedLanguage,
      targetLanguage: currentTargetLanguage,
    })

    if (availability === "unavailable") {
      setTranslateLoading(false)
      setTranslateStatus(`Translation from ${translateDetectedLanguage} to ${currentTargetLanguage} is not available.`)
      return
    }

    if (availability !== "available" && !userActivated) {
      showManualTranslateButton("The translation model needs to be downloaded.")
      return
    }

    const translator = await Translator.create({
      sourceLanguage: translateDetectedLanguage,
      targetLanguage: currentTargetLanguage,
      monitor(monitor) {
        monitor.addEventListener("downloadprogress", (event) => {
          const progress = Math.round(event.loaded * 100)
          setTranslateLoading(true, `Downloading model ${progress}%...`)
        })
      },
    })

    setTranslateLoading(true, "Translating...")
    const lines = translateSourceText.split("\n")
    const translatedLines = await Promise.all(lines.map((line) => (line.trim() ? translator.translate(line) : "")))
    setTranslateLoading(false)
    translatedTextEl.textContent = translatedLines.join("\n")
  } catch (error) {
    console.error(error)
    showManualTranslateButton("Translation needs user activation or the model could not be loaded.")
  }
}

async function detectAndTranslate({ userActivated = false } = {}) {
  setTranslateLoading(true, "Detecting language...")
  translateDetectedLanguage = await detectTranslateSourceLanguage(translateSourceText)
  translateHasDetectedLanguage = true
  await runTranslate({ userActivated })
}

function showTranslateView(subtitle) {
  homeView.hidden = true
  techView.hidden = true
  ipView.hidden = true
  translateView.hidden = false
  seoView.hidden = true
  content.scrollTop = 0
  translateStatus.textContent = subtitle || "Selected text"
  hideManualTranslateButton()
  setTranslateLoading(false)
  translatedTextEl.textContent = ""
}

async function initTranslateFromContextMenu() {
  const { quickTranslate } = await chrome.storage.session.get("quickTranslate")

  if (!quickTranslate?.text) return

  await chrome.storage.session.remove("quickTranslate")

  showTranslateView(quickTranslate.pageTitle)
  translateSourceText = quickTranslate.text
  translateHasDetectedLanguage = false
  populateTranslateLanguages()

  try {
    await detectAndTranslate()
  } catch (error) {
    console.error(error)
    showManualTranslateButton("Language detection or translation needs user activation.")
  }
}

function createSeoEmpty(message) {
  const empty = document.createElement("div")
  empty.className = "tech-empty"
  empty.textContent = message

  return empty
}

function createSeoScoreBadge(score) {
  const badge = document.createElement("div")
  const tier = score >= 80 ? "is-good" : score >= 50 ? "is-warn" : "is-bad"
  badge.className = `seo-score ${tier}`

  const value = document.createElement("span")
  value.className = "seo-score-value"
  value.textContent = `${score}`

  const suffix = document.createElement("span")
  suffix.className = "seo-score-suffix"
  suffix.textContent = "/100"

  const label = document.createElement("span")
  label.className = "seo-score-label"
  label.textContent = score >= 80 ? "Excellent" : score >= 50 ? "Needs work" : "Poor"

  badge.append(value, suffix, label)

  return badge
}

function createSeoIssues(checks) {
  const failing = checks.filter((check) => !check.pass)

  if (!failing.length) return null

  const list = document.createElement("div")
  list.className = "seo-issues"

  for (const check of failing) {
    const item = document.createElement("div")
    item.className = "seo-issue"
    item.textContent = `${check.label}: ${check.detail}`
    list.append(item)
  }

  return list
}

function createFallbackImage(candidates, className, onAllFailed) {
  const list = (Array.isArray(candidates) ? candidates : [candidates]).filter(Boolean)

  if (!list.length) {
    onAllFailed?.()
    return null
  }

  const img = document.createElement("img")
  img.className = className
  img.alt = ""

  let index = 0
  const tryNext = () => {
    if (index >= list.length) {
      img.remove()
      onAllFailed?.()
      return
    }
    img.src = list[index]
    index += 1
  }

  img.addEventListener("error", tryNext)
  tryNext()

  return img
}

async function downloadImageAsset(tabId, url, filename) {
  try {
    const [{ result: dataUrl }] = await chrome.scripting.executeScript({
      target: { tabId },
      func: async (imageUrl) => {
        try {
          const response = await fetch(imageUrl)
          const blob = await response.blob()

          return await new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => resolve(reader.result)
            reader.onerror = () => reject(reader.error)
            reader.readAsDataURL(blob)
          })
        } catch {
          return null
        }
      },
      args: [url],
    })

    if (!dataUrl) return false

    const link = document.createElement("a")
    link.href = dataUrl
    link.download = filename
    link.click()

    return true
  } catch (error) {
    console.error(error)
    return false
  }
}

function createDownloadButton(tabId, url, filename) {
  const button = document.createElement("button")
  button.type = "button"
  button.className = "icon-button seo-download-button"
  button.setAttribute("aria-label", `Download ${filename}`)
  button.title = "Download image"
  button.innerHTML = DOWNLOAD_ICON

  button.addEventListener("click", async () => {
    button.disabled = true

    const downloaded = await downloadImageAsset(tabId, url, filename)

    if (downloaded) {
      setFooter(`${CHECK_ICON}Image downloaded`)
    } else {
      window.open(url, "_blank", "noopener")
      setFooter("Opened image in a new tab")
    }

    button.disabled = false
  })

  return button
}

function createImageRow(label, candidates, tabId, filename) {
  const list = (Array.isArray(candidates) ? candidates : [candidates]).filter(Boolean)

  const row = document.createElement("div")
  row.className = "ip-row"

  const labelEl = document.createElement("span")
  labelEl.className = "ip-row-label"
  labelEl.textContent = label
  row.append(labelEl)

  const valueGroup = document.createElement("span")
  valueGroup.className = "seo-icon-value"

  if (!list.length) {
    const value = document.createElement("span")
    value.className = "ip-row-value"
    value.textContent = "Missing"
    valueGroup.append(value)
    row.append(valueGroup)

    return row
  }

  const fallbackText = document.createElement("span")
  fallbackText.className = "ip-row-value"
  fallbackText.textContent = "Not found"
  fallbackText.hidden = true

  const icon = createFallbackImage(list, "seo-icon-thumb", () => {
    fallbackText.hidden = false
  })

  if (icon) valueGroup.append(icon)
  valueGroup.append(fallbackText)

  if (tabId) valueGroup.append(createDownloadButton(tabId, list[0], filename))

  row.append(valueGroup)

  return row
}

function createGooglePreviewCard(signals) {
  const platform = SOCIAL_PLATFORMS.find((item) => item.key === "google")

  const card = document.createElement("div")
  card.className = "social-card"

  const header = document.createElement("div")
  header.className = "social-card-header"
  header.innerHTML = platform.icon

  const label = document.createElement("span")
  label.textContent = platform.label
  header.append(label)

  const result = document.createElement("div")
  result.className = "google-result"

  const breadcrumb = document.createElement("div")
  breadcrumb.className = "google-breadcrumb"

  const icon = createFallbackImage(signals.faviconCandidates, "google-favicon")
  if (icon) breadcrumb.append(icon)

  const host = document.createElement("span")
  host.textContent = new URL(signals.url).hostname
  breadcrumb.append(host)

  const titleEl = document.createElement("div")
  titleEl.className = "google-title"
  titleEl.textContent = signals.title || signals.og.title || "Untitled page"

  const descEl = document.createElement("div")
  descEl.className = "google-desc"
  descEl.textContent = signals.description || signals.og.description || ""

  result.append(breadcrumb, titleEl, descEl)
  card.append(header, result)

  return card
}

function createGenericSocialCard(platform, signals) {
  const title = signals.og.title || signals.title || "Untitled page"
  const description = signals.og.description || signals.description || ""
  const image = signals.og.image || ""

  const card = document.createElement("div")
  card.className = "social-card"
  if (platform.accent) card.style.setProperty("--social-accent", platform.accent)

  const header = document.createElement("div")
  header.className = "social-card-header"
  header.innerHTML = platform.icon

  const label = document.createElement("span")
  label.textContent = platform.label
  header.append(label)

  const body = document.createElement("div")
  body.className = "social-card-body"

  if (image) {
    const img = document.createElement("img")
    img.className = "social-card-image"
    img.src = image
    img.alt = ""
    img.addEventListener("error", () => img.remove(), { once: true })
    body.append(img)
  }

  const footer = document.createElement("div")
  footer.className = "social-card-footer"

  const host = document.createElement("span")
  host.className = "social-card-host"
  host.textContent = new URL(signals.url).hostname

  const titleEl = document.createElement("span")
  titleEl.className = "social-card-title"
  titleEl.textContent = title

  footer.append(host, titleEl)

  if (description) {
    const descEl = document.createElement("span")
    descEl.className = "social-card-desc"
    descEl.textContent = description
    footer.append(descEl)
  }

  body.append(footer)
  card.append(header, body)

  return card
}

function createDiscordPreviewCard(signals) {
  const platform = SOCIAL_PLATFORMS.find((item) => item.key === "discord")
  const title = signals.og.title || signals.title || "Untitled page"
  const description = signals.og.description || signals.description || ""
  const image = signals.og.image || ""

  const card = document.createElement("div")
  card.className = "social-card"

  const header = document.createElement("div")
  header.className = "social-card-header"
  header.innerHTML = platform.icon

  const label = document.createElement("span")
  label.textContent = platform.label
  header.append(label)

  const embed = document.createElement("div")
  embed.className = "discord-embed"

  const site = document.createElement("div")
  site.className = "discord-sitename"
  site.textContent = signals.og.siteName || new URL(signals.url).hostname
  embed.append(site)

  const titleEl = document.createElement("div")
  titleEl.className = "discord-title"
  titleEl.textContent = title
  embed.append(titleEl)

  if (description) {
    const descEl = document.createElement("div")
    descEl.className = "discord-desc"
    descEl.textContent = description
    embed.append(descEl)
  }

  if (image) {
    const img = document.createElement("img")
    img.className = "discord-image"
    img.src = image
    img.alt = ""
    img.addEventListener("error", () => img.remove(), { once: true })
    embed.append(img)
  }

  card.append(header, embed)

  return card
}

function createSocialPreviewsSection(signals) {
  const sectionTitle = document.createElement("div")
  sectionTitle.className = "seo-section-title"
  sectionTitle.textContent = "Social Previews"

  const cards = document.createElement("div")
  cards.className = "social-cards"

  for (const platform of SOCIAL_PLATFORMS) {
    if (platform.key === "google") {
      cards.append(createGooglePreviewCard(signals))
    } else if (platform.key === "discord") {
      cards.append(createDiscordPreviewCard(signals))
    } else {
      cards.append(createGenericSocialCard(platform, signals))
    }
  }

  const wrapper = document.createElement("div")
  wrapper.className = "seo-section"
  wrapper.append(sectionTitle, cards)

  return wrapper
}

function buildMetaTagsText(signals) {
  const lines = ["<!-- HTML -->"]

  if (signals.title) lines.push(`<title>${signals.title}</title>`)
  if (signals.description) lines.push(`<meta name="description" content="${signals.description}">`)
  if (signals.canonical) lines.push(`<link rel="canonical" href="${signals.canonical}">`)
  if (signals.viewport) lines.push(`<meta name="viewport" content="${signals.viewport}">`)

  if (signals.og.title || signals.og.description || signals.og.image || signals.og.type || signals.og.siteName) {
    lines.push("", "<!-- Open Graph -->")
    if (signals.og.siteName) lines.push(`<meta property="og:site_name" content="${signals.og.siteName}">`)
    if (signals.og.type) lines.push(`<meta property="og:type" content="${signals.og.type}">`)
    if (signals.og.title) lines.push(`<meta property="og:title" content="${signals.og.title}">`)
    if (signals.og.description) lines.push(`<meta property="og:description" content="${signals.og.description}">`)
    if (signals.og.image) lines.push(`<meta property="og:image" content="${signals.og.image}">`)
  }

  if (signals.twitter.card || signals.twitter.site || signals.twitter.title) {
    lines.push("", "<!-- Twitter -->")
    if (signals.twitter.card) lines.push(`<meta name="twitter:card" content="${signals.twitter.card}">`)
    if (signals.twitter.site) lines.push(`<meta name="twitter:site" content="${signals.twitter.site}">`)
    if (signals.twitter.title) lines.push(`<meta name="twitter:title" content="${signals.twitter.title}">`)
  }

  return lines.join("\n")
}

function renderMetaTagLine(line) {
  const lineEl = document.createElement("div")
  lineEl.className = "code-line"

  if (!line) {
    lineEl.innerHTML = "&nbsp;"
    return lineEl
  }

  if (line.startsWith("<!--")) {
    const span = document.createElement("span")
    span.className = "code-comment"
    span.textContent = line
    lineEl.append(span)

    return lineEl
  }

  const tokenPattern = /(<\/?[a-zA-Z0-9]+)|("[^"]*")|([a-zA-Z-]+=)|(\/?>)/g
  let lastIndex = 0
  let match

  while ((match = tokenPattern.exec(line))) {
    if (match.index > lastIndex) {
      lineEl.append(document.createTextNode(line.slice(lastIndex, match.index)))
    }

    const [full, tag, value, attrName, close] = match
    const span = document.createElement("span")

    if (tag) span.className = "code-tag"
    else if (value) span.className = "code-value"
    else if (attrName) span.className = "code-attr"
    else if (close) span.className = "code-tag"

    span.textContent = full
    lineEl.append(span)
    lastIndex = tokenPattern.lastIndex
  }

  if (lastIndex < line.length) {
    lineEl.append(document.createTextNode(line.slice(lastIndex)))
  }

  return lineEl
}

function createCopyButton(label, getText) {
  const button = document.createElement("button")
  button.type = "button"
  button.className = "seo-copy-button"
  button.innerHTML = `${COPY_ICON}<span>${label}</span>`

  button.addEventListener("click", async () => {
    try {
      await copyToClipboard(getText())
      setFooter(`${CHECK_ICON}Copied to clipboard`)
    } catch (error) {
      console.error(error)
      setFooter("Could not copy")
    }
  })

  return button
}

function createMetaTagsBlock(signals) {
  const wrapper = document.createElement("div")
  wrapper.className = "seo-section"

  const header = document.createElement("div")
  header.className = "seo-code-header"

  const title = document.createElement("span")
  title.className = "seo-section-title"
  title.textContent = "Meta Tags"
  header.append(title)

  const metaText = buildMetaTagsText(signals)
  header.append(createCopyButton("Copy all", () => metaText))

  const code = document.createElement("div")
  code.className = "seo-code-block"
  code.replaceChildren(...metaText.split("\n").map(renderMetaTagLine))

  wrapper.append(header, code)

  return wrapper
}

function buildAiFixPrompt(signals, checks, score) {
  const failing = checks.filter((check) => !check.pass)
  const lines = [`Fix the meta tags and SEO issues for: ${signals.url}`, `Current SEO score: ${score}/100`, "", "## Issues found", ""]

  for (const check of failing) {
    lines.push(`- [WARNING] ${check.label}`, `  ${check.detail}`)
  }

  lines.push("", "## Current meta tags", "", buildMetaTagsText(signals))

  return lines.join("\n")
}

function createAiPromptBlock(signals, checks, score) {
  const wrapper = document.createElement("div")
  wrapper.className = "seo-section"

  const header = document.createElement("div")
  header.className = "seo-code-header"

  const title = document.createElement("span")
  title.className = "seo-section-title"
  title.textContent = "AI Fix Prompt"
  header.append(title)

  const promptText = buildAiFixPrompt(signals, checks, score)
  header.append(createCopyButton("Copy prompt", () => promptText))

  const pre = document.createElement("pre")
  pre.className = "seo-prompt-block"
  pre.textContent = promptText

  const caption = document.createElement("p")
  caption.className = "seo-prompt-caption"
  caption.textContent = "Paste this prompt into Cursor, Copilot, ChatGPT, or Claude to get the fixed meta tags."

  wrapper.append(header, pre, caption)

  return wrapper
}

function showSeoView({ state = "ready", summary = "", signals = null, checks = [], score = 0, tabId = null } = {}) {
  homeView.hidden = true
  techView.hidden = true
  ipView.hidden = true
  translateView.hidden = true
  seoView.hidden = false
  content.scrollTop = 0
  seoSummary.textContent = summary

  if (state !== "ready" || !signals) {
    const message = state === "loading" ? "Scanning current page..." : summary || "Could not scan page."
    seoDetails.replaceChildren(createSeoEmpty(message))
    return
  }

  const hostname = new URL(signals.url).hostname
  const failingChecks = checks.filter((check) => !check.pass)

  const sections = [
    createSeoScoreBadge(score),
    createSeoIssues(checks),
    createSocialPreviewsSection(signals),
    createMetaTagsBlock(signals),
    failingChecks.length ? createAiPromptBlock(signals, checks, score) : null,
    createIpGroup("Icon, Favicon & Logo", [
      createImageRow("Favicon", signals.faviconCandidates, tabId, `${hostname}-favicon.png`),
      createImageRow("Apple touch icon", signals.appleTouchIcon, tabId, `${hostname}-apple-touch-icon.png`),
      createImageRow("OG image (logo)", signals.og.image, tabId, `${hostname}-og-image.png`),
    ]),
    createIpGroup("Basics", [
      createIpRow("Title", signals.title),
      createIpRow("Description", signals.description),
      createIpRow("Canonical", signals.canonical),
      createIpRow("Viewport", signals.viewport),
      createIpRow("Charset", signals.charset),
    ]),
    createIpGroup("Open Graph", [
      createIpRow("Title", signals.og.title),
      createIpRow("Description", signals.og.description),
      createIpRow("Type", signals.og.type),
      createIpRow("Site name", signals.og.siteName),
    ]),
    createIpGroup("Performance", [
      createIpRow("Response time", signals.responseTime != null ? `${signals.responseTime} ms` : null),
      createIpRow("HTML size", signals.htmlSize ? `${(signals.htmlSize / 1024).toFixed(1)} KB` : null),
    ]),
  ].filter(Boolean)

  seoDetails.replaceChildren(...sections)
}

const actionContext = {
  flash,
  setFooter,
  getActiveTab,
  copyToClipboard,
  showTechnologyView,
  showIpView,
  showSeoView,
  CHECK_ICON,
}

async function runAction(type) {
  const actionModule = ACTION_MODULES[type]

  if (!actionModule) return

  try {
    setFooter(ACTION_LOADING_MESSAGES[type] || `${LOADING_ICON}Running...`)
    const { default: action } = await import(actionModule)
    await action(actionContext)
  } catch (error) {
    console.error(error)
    setFooter("Could not run action")
  }
}

actions.forEach((action) => {
  action.addEventListener("click", () => runAction(action.dataset.action))
})

backToActions.addEventListener("click", showHomeView)
refreshTech.addEventListener("click", () => runAction("detect-tech"))
ipBackToActions.addEventListener("click", showHomeView)
refreshIp.addEventListener("click", () => runAction("ip-location"))
translateBackToActions.addEventListener("click", showHomeView)
seoBackToActions.addEventListener("click", showHomeView)
refreshSeo.addEventListener("click", () => runAction("seo-checker"))

targetLanguageEl.addEventListener("change", () => {
  if (translateHasDetectedLanguage) {
    runTranslate()
    return
  }

  detectAndTranslate().catch((error) => {
    console.error(error)
    showManualTranslateButton("Language detection or translation needs user activation.")
  })
})

translateManualButton.addEventListener("click", () => {
  detectAndTranslate({ userActivated: true }).catch((error) => {
    console.error(error)
    showManualTranslateButton("Translation needs user activation or the model could not be loaded.")
  })
})

const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
let themePreference = null

function getEffectiveTheme() {
  return themePreference || (systemTheme.matches ? "dark" : "light")
}

function updateThemeToggle() {
  const theme = getEffectiveTheme()
  const nextTheme = theme === "dark" ? "light" : "dark"

  themeToggleIcon.innerHTML = theme === "dark" ? SUN_ICON : MOON_ICON
  themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} theme`)
  themeToggle.title = `Switch to ${nextTheme} theme`
}

function applyTheme(preference) {
  themePreference = preference === "dark" || preference === "light" ? preference : null

  if (themePreference) {
    document.documentElement.dataset.theme = themePreference
  } else {
    delete document.documentElement.dataset.theme
  }

  updateThemeToggle()
}

async function initTheme() {
  const settings = await chrome.storage.local.get(THEME_PREFERENCE_KEY)
  applyTheme(settings[THEME_PREFERENCE_KEY])
}

themeToggle.addEventListener("click", async () => {
  const nextTheme = getEffectiveTheme() === "dark" ? "light" : "dark"

  applyTheme(nextTheme)

  try {
    await chrome.storage.local.set({ [THEME_PREFERENCE_KEY]: nextTheme })
    setFooter(`${CHECK_ICON}${nextTheme === "dark" ? "Dark" : "Light"} theme`)
  } catch (error) {
    console.error(error)
    setFooter("Could not save theme")
  }
})

systemTheme.addEventListener("change", () => {
  if (!themePreference) updateThemeToggle()
})

applyTheme(null)

function setTranslatorToggleState(enabled) {
  translatorToggle.checked = enabled
  translatorStatus.textContent = enabled ? "Selection context menu on" : "Selection context menu off"
}

async function initTranslatorToggle() {
  const settings = await chrome.storage.local.get(TRANSLATOR_ENABLED_KEY)
  setTranslatorToggleState(settings[TRANSLATOR_ENABLED_KEY] !== false)
}

translatorToggle.addEventListener("change", async () => {
  const enabled = translatorToggle.checked
  setTranslatorToggleState(enabled)

  try {
    const response = await chrome.runtime.sendMessage({
      type: "set-translator-enabled",
      enabled,
    })

    if (!response?.ok) {
      throw new Error("Translator toggle was not applied")
    }

    setFooter(`${CHECK_ICON}Translator ${enabled ? "enabled" : "disabled"}`)
  } catch (error) {
    console.error(error)
    setTranslatorToggleState(!enabled)
    setFooter("Could not update translator")
  }
})

initTranslatorToggle().catch((error) => {
  console.error(error)
  setFooter("Could not load translator setting")
})

initTheme().catch((error) => {
  console.error(error)
  applyTheme(null)
  setFooter("Could not load theme")
})

initTranslateFromContextMenu().catch((error) => {
  console.error(error)
})
