const TRANSLATE_MENU_ID = "fast-actions-translate"
const TRANSLATOR_ENABLED_KEY = "translatorEnabled"

async function getTranslatorEnabled() {
  const settings = await chrome.storage.local.get(TRANSLATOR_ENABLED_KEY)

  return settings[TRANSLATOR_ENABLED_KEY] !== false
}

async function setupContextMenu(enabled) {
  await chrome.contextMenus.removeAll()

  if (!enabled) return

  chrome.contextMenus.create({
    id: TRANSLATE_MENU_ID,
    title: "Fast Actions: Translate",
    contexts: ["selection"],
  })
}

async function syncContextMenu() {
  const translatorEnabled = await getTranslatorEnabled()
  await setupContextMenu(translatorEnabled)
}

chrome.runtime.onInstalled.addListener(() => {
  syncContextMenu()
})

chrome.runtime.onStartup.addListener(() => {
  syncContextMenu()
})

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "set-translator-enabled") return false
  ;(async () => {
    await chrome.storage.local.set({
      [TRANSLATOR_ENABLED_KEY]: Boolean(message.enabled),
    })
    await setupContextMenu(Boolean(message.enabled))
    sendResponse({ ok: true })
  })().catch((error) => {
    console.error(error)
    sendResponse({ ok: false })
  })

  return true
})

async function getSelectedText(tabId, fallback) {
  if (!tabId) return fallback

  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => window.getSelection()?.toString() ?? "",
    })

    return result?.trim() ? result.trim() : fallback
  } catch (error) {
    console.error(error)
    return fallback
  }
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== TRANSLATE_MENU_ID || !info.selectionText?.trim()) return
  if (!(await getTranslatorEnabled())) {
    await setupContextMenu(false)
    return
  }
  const selectedText = await getSelectedText(tab?.id, info.selectionText.trim())

  await chrome.storage.session.set({
    quickTranslate: {
      text: selectedText,
      pageTitle: tab?.title || "",
      pageUrl: tab?.url || "",
      createdAt: Date.now(),
    },
  })

  try {
    await chrome.action.openPopup({ windowId: tab?.windowId })
  } catch (error) {
    console.error(error)
  }
})
