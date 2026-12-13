export default async function formatJsonPage({ setFooter, getActiveTab, CHECK_ICON }) {
  try {
    const tab = await getActiveTab()

    if (!tab?.id) {
      setFooter("No active tab")
      return
    }

    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const MAX_JSON_BYTES = 5 * 1024 * 1024
        const body = document.body
        const solePre =
          body?.children.length === 1 && body.firstElementChild?.tagName === "PRE" ? body.firstElementChild : null
        const source = solePre?.textContent || body?.textContent || ""
        const raw = source.trim()

        if (!raw) {
          return { ok: false, reason: "empty" }
        }

        const rawBytes = new Blob([raw]).size

        if (rawBytes > MAX_JSON_BYTES) {
          return { ok: false, reason: "too-large" }
        }

        let parsed

        try {
          parsed = JSON.parse(raw)
        } catch {
          return { ok: false, reason: "invalid" }
        }

        const token = (className, value) => {
          const span = document.createElement("span")
          span.className = className
          span.textContent = value
          return span
        }

        const appendIndent = (parent, depth) => {
          parent.append(document.createTextNode(`\n${"  ".repeat(depth)}`))
        }

        const bracketClass = (depth) => `json-bracket json-bracket-${depth % 3}`

        const appendValue = (parent, value, depth) => {
          if (value === null) {
            parent.append(token("json-null", "null"))
            return
          }

          if (Array.isArray(value)) {
            parent.append(token(bracketClass(depth), "["))

            value.forEach((item, index) => {
              appendIndent(parent, depth + 1)
              appendValue(parent, item, depth + 1)

              if (index < value.length - 1) {
                parent.append(token("json-punctuation", ","))
              }
            })

            if (value.length > 0) {
              appendIndent(parent, depth)
            }

            parent.append(token(bracketClass(depth), "]"))
            return
          }

          if (typeof value === "object") {
            const keys = Object.keys(value)
            parent.append(token(bracketClass(depth), "{"))

            keys.forEach((key, index) => {
              appendIndent(parent, depth + 1)
              parent.append(token("json-key", JSON.stringify(key)))
              parent.append(token("json-punctuation", ": "))
              appendValue(parent, value[key], depth + 1)

              if (index < keys.length - 1) {
                parent.append(token("json-punctuation", ","))
              }
            })

            if (keys.length > 0) {
              appendIndent(parent, depth)
            }

            parent.append(token(bracketClass(depth), "}"))
            return
          }

          if (typeof value === "string") {
            parent.append(token("json-string", JSON.stringify(value)))
            return
          }

          if (typeof value === "number") {
            parent.append(token("json-number", String(value)))
            return
          }

          if (typeof value === "boolean") {
            parent.append(token("json-boolean", String(value)))
          }
        }

        const style = document.createElement("style")
        style.textContent = `
          :root { color-scheme: dark; }
          body {
            margin: 0;
            background: #111314;
            color: #d4d4d4;
            font-family: "JetBrains Mono", "SF Mono", Consolas, Monaco, monospace;
          }
          pre {
            box-sizing: border-box;
            min-height: 100vh;
            margin: 0;
            padding: 24px;
            white-space: pre-wrap;
            word-break: break-word;
            font-size: 13px;
            line-height: 1.6;
            tab-size: 2;
          }
          .json-key {
            color: #5cff89;
          }
          .json-string {
            color: #9cdcfe;
          }
          .json-number {
            color: #ffd166;
          }
          .json-boolean {
            color: #9cdcfe;
          }
          .json-null {
            color: #9cdcfe;
            font-style: italic;
          }
          .json-punctuation {
            color: #d4d4d4;
          }
          .json-bracket {
            font-weight: 600;
          }
          .json-bracket-0 {
            color: #ffd700;
          }
          .json-bracket-1 {
            color: #da70d6;
          }
          .json-bracket-2 {
            color: #00bfff;
          }
        `

        const pre = document.createElement("pre")
        appendValue(pre, parsed, 0)

        document.head.replaceChildren(style)
        document.body.replaceChildren(pre)
        document.title = "Formatted JSON"

        return { ok: true }
      },
    })

    if (!result?.ok) {
      if (result?.reason === "too-large") {
        setFooter("JSON is larger than 5 MB")
        return
      }

      setFooter(result?.reason === "empty" ? "Page is empty" : "Invalid JSON")
      return
    }

    setFooter(`${CHECK_ICON}JSON formatted`)
  } catch (error) {
    console.error(error)
    setFooter("Could not format JSON")
  }
}
