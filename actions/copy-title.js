export default async function copyTitle({ setFooter, getActiveTab, copyToClipboard, CHECK_ICON }) {
  try {
    const tab = await getActiveTab()
    await copyToClipboard(tab.title || "")

    setFooter(`${CHECK_ICON}Title copied`)
  } catch (error) {
    console.error(error)
    setFooter("Could not copy title")
  }
}
