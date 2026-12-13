export default async function showViewportSize({ setFooter, getActiveTab, copyToClipboard, CHECK_ICON }) {
  try {
    const tab = await getActiveTab()

    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => ({
        width: window.innerWidth,
        height: window.innerHeight,
        dpr: window.devicePixelRatio,
      }),
    })

    const viewportSize = `${result.width} × ${result.height}`

    await copyToClipboard(viewportSize)
    setFooter(`${CHECK_ICON}<span class="mono">${viewportSize} | DPR ${result.dpr}</span>`)
  } catch (error) {
    console.error(error)
    setFooter("Could not read viewport")
  }
}
