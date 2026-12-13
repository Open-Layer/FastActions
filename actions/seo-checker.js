function collectSeoSignals() {
  const getMeta = (selector) => document.querySelector(selector)?.getAttribute("content")?.trim() || ""

  const og = {
    title: getMeta('meta[property="og:title"]'),
    description: getMeta('meta[property="og:description"]'),
    image: getMeta('meta[property="og:image"]'),
    type: getMeta('meta[property="og:type"]'),
    siteName: getMeta('meta[property="og:site_name"]'),
  }

  const twitter = {
    card: getMeta('meta[name="twitter:card"]'),
    site: getMeta('meta[name="twitter:site"]'),
    title: getMeta('meta[name="twitter:title"]'),
  }

  const h1Texts = Array.from(document.querySelectorAll("h1"))
    .map((el) => el.textContent.trim())
    .filter(Boolean)

  const images = Array.from(document.querySelectorAll("img"))
  const imagesMissingAlt = images.filter((img) => !img.getAttribute("alt")?.trim()).length

  const linkIconHref = (selectors) => {
    for (const selector of selectors) {
      const href = document.querySelector(selector)?.href
      if (href) return href
    }
    return ""
  }

  // Prefer declared <link rel="icon">, then fall back to common conventional paths -
  // the UI tries each candidate in order and keeps the first one that actually loads.
  const faviconCandidates = [
    linkIconHref(['link[rel="icon"]', 'link[rel="shortcut icon"]']),
    new URL("/icon.svg", location.href).href,
    new URL("/icon.png", location.href).href,
    new URL("/favicon.ico", location.href).href,
  ].filter(Boolean)

  const appleTouchIcon = linkIconHref(['link[rel="apple-touch-icon"]', 'link[rel="apple-touch-icon-precomposed"]'])

  const navEntry = performance.getEntriesByType("navigation")[0]
  const responseTime = navEntry ? Math.max(0, Math.round(navEntry.responseEnd - navEntry.requestStart)) : null

  return {
    url: location.href,
    title: (document.title || "").trim(),
    description: getMeta('meta[name="description"]'),
    canonical: document.querySelector('link[rel="canonical"]')?.href || "",
    viewport: getMeta('meta[name="viewport"]'),
    charset: document.characterSet || "",
    og,
    twitter,
    h1Count: h1Texts.length,
    h1Texts: h1Texts.slice(0, 3),
    imageCount: images.length,
    imagesMissingAlt,
    faviconCandidates,
    appleTouchIcon,
    htmlSize: new Blob([document.documentElement.outerHTML]).size,
    responseTime,
  }
}

function buildSeoChecks(signals) {
  const titleLength = signals.title.length
  const descriptionLength = signals.description.length

  return [
    {
      label: "Title tag",
      pass: titleLength > 0,
      detail:
        titleLength > 0
          ? `${titleLength} characters${titleLength < 10 || titleLength > 60 ? " (recommended: 10-60)" : ""}`
          : "Missing title tag",
    },
    {
      label: "Meta description",
      pass: descriptionLength > 0,
      detail:
        descriptionLength > 0
          ? `${descriptionLength} characters${descriptionLength < 50 || descriptionLength > 160 ? " (recommended: 50-160)" : ""}`
          : "Missing meta description",
    },
    {
      label: "Canonical URL",
      pass: !!signals.canonical,
      detail: signals.canonical || "Missing canonical link",
    },
    {
      label: "Single H1 heading",
      pass: signals.h1Count === 1,
      detail:
        signals.h1Count === 0
          ? "No H1 found on the page"
          : signals.h1Count === 1
            ? signals.h1Texts[0]
            : `${signals.h1Count} H1 tags found (should be exactly 1)`,
    },
    {
      label: "Open Graph tags",
      pass: !!(signals.og.title && signals.og.description && signals.og.image),
      detail:
        [signals.og.title && "title", signals.og.description && "description", signals.og.image && "image"]
          .filter(Boolean)
          .join(", ") || "Missing og:title, og:description and og:image",
    },
    {
      label: "Twitter Card",
      pass: !!signals.twitter.card,
      detail: signals.twitter.card || "Missing twitter:card",
    },
    {
      label: "Image alt text",
      pass: signals.imageCount === 0 || signals.imagesMissingAlt === 0,
      detail:
        signals.imageCount === 0
          ? "No images on page"
          : signals.imagesMissingAlt === 0
            ? `All ${signals.imageCount} images have alt text`
            : `${signals.imagesMissingAlt} of ${signals.imageCount} images missing alt text`,
    },
    {
      label: "Favicon",
      pass: signals.faviconCandidates.length > 0,
      detail: signals.faviconCandidates[0] || "Missing favicon",
    },
  ]
}

export default async function seoChecker({ getActiveTab, showSeoView, setFooter, CHECK_ICON }) {
  showSeoView({ state: "loading", summary: "Scanning current page..." })

  try {
    const tab = await getActiveTab()

    if (!tab?.id || !/^https?:/.test(tab.url || "")) {
      showSeoView({ state: "error", summary: "This page can't be scanned" })
      return
    }

    const [{ result: signals }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: collectSeoSignals,
    })

    const checks = buildSeoChecks(signals)
    const score = Math.round((checks.filter((check) => check.pass).length / checks.length) * 100)

    showSeoView({ state: "ready", summary: new URL(signals.url).hostname, signals, checks, score, tabId: tab.id })
    setFooter(`${CHECK_ICON}Score ${score}/100`)
  } catch (error) {
    console.error(error)
    showSeoView({ state: "error", summary: "Could not scan page" })
    setFooter("Could not scan page")
  }
}
