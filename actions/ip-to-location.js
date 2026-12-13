export default async function ipToLocation({ setFooter, getActiveTab, copyToClipboard, showIpView, CHECK_ICON }) {
  showIpView({ state: "loading", summary: "Looking up location..." })

  try {
    const tab = await getActiveTab()

    if (!/^https?:/.test(tab?.url || "")) {
      showIpView({ state: "error", summary: "This page can't be looked up" })
      setFooter("This page can't be looked up")
      return
    }

    const hostname = new URL(tab.url).hostname
    const response = await fetch(`https://ip.guide/${hostname}`)

    if (!response.ok) {
      throw new Error(`ip.guide responded with ${response.status}`)
    }

    const data = await response.json()

    await copyToClipboard(data.ip || hostname)

    showIpView({ state: "ready", summary: hostname, data })
    setFooter(`${CHECK_ICON}IP copied`)
  } catch (error) {
    console.error(error)
    showIpView({ state: "error", summary: "Could not look up location" })
    setFooter("Could not look up location")
  }
}
