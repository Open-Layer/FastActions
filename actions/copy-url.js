export default async function copyUrl({ setFooter, getActiveTab, copyToClipboard, CHECK_ICON }) {
  try {
    const tab = await getActiveTab()
    await copyToClipboard(tab.url || "")

    setFooter(`${CHECK_ICON}URL copied`)
  } catch (error) {
    console.error(error)
    setFooter("Could not copy URL")
  }
}
