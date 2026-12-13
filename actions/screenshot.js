export default async function takeScreenshot({ flash, setFooter, CHECK_ICON }) {
  try {
    flash.classList.remove("go")
    void flash.offsetWidth
    flash.classList.add("go")

    const image = await chrome.tabs.captureVisibleTab(null, {
      format: "png",
    })

    const blob = await (await fetch(image)).blob()
    const objectUrl = URL.createObjectURL(blob)

    const link = document.createElement("a")
    link.href = objectUrl
    link.download = `screenshot-${Date.now()}.png`
    link.click()

    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)

    setFooter(`${CHECK_ICON}Screenshot saved`)
  } catch (error) {
    console.error(error)
    setFooter("Could not capture screen")
  }
}
