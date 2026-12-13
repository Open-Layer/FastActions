export default async function pickColor({ setFooter, copyToClipboard }) {
  try {
    if (!window.EyeDropper) {
      setFooter("EyeDropper is not supported")
      return
    }

    const eyeDropper = new EyeDropper()
    const response = await eyeDropper.open()
    const color = response.sRGBHex

    await copyToClipboard(color)

    setFooter(`<span class="swatch" style="background:${color}"></span><span class="mono">${color}</span>`)
  } catch {
    setFooter("Selection canceled")
  }
}
