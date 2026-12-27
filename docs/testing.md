# Verification

## Static checks

From the repository root, run:

```sh
node scripts/check.mjs
```

The check warns about technology definitions whose `icon` does not resolve to a file in `icons/technologies/`. On a case-insensitive file system, the default on macOS and Windows, a reference that differs from its file only in letter case passes locally. CI runs on Linux and reports it, so read the CI output before treating icon references as verified.

Use the command's actual result when reporting verification. Static checks do not exercise Chrome extension permissions, downloads, clipboard access, browser translation models, network behavior or popup rendering. There is no application build step to substitute for browser testing.

## Manual acceptance status

The browser scenarios below are pending manual execution. Their expected results describe behavior to verify, not passing test results. Record the extension commit or working-tree revision, Chrome version, operating system, scenario, observed result and relevant console errors when executing them.

Load the extension using the [installation guide](../deploy/README.md). Use a disposable browser profile and controlled HTTP(S) pages without credentials or personal data. Keep the extension's error list and popup/service-worker developer consoles available. Reload the extension after source changes.

| Scenario | Steps and result to verify |
| --- | --- |
| Installation and popup | Load the repository as an unpacked extension. Confirm seven visible action buttons, the translator switch and theme button. Confirm Copy URL and Copy Title remain hidden. Check for extension loading errors. |
| Theme | Toggle light/dark, close and reopen the popup, and verify the selected preference persists. In a fresh profile with no saved preference, verify the initial appearance follows the system theme. |
| Pick Color | Choose a known color on a controlled page, paste into a scratch field and compare the HEX value. Repeat with cancellation and inspect the footer. Verify the unsupported-API path in a browser where applicable. |
| Screenshot | Capture a controlled page, locate the downloaded PNG and compare it with the visible tab. Check that the image is a viewport capture rather than an entire scrolling page. |
| Viewport Size | Compare the displayed dimensions and DPR with `window.innerWidth`, `window.innerHeight` and `window.devicePixelRatio` in page developer tools. Paste the clipboard contents and verify the dimensions. Resize the window and repeat. |
| Format JSON | Use a disposable page whose body contains a small JSON object with arrays, strings and Unicode. Verify readable formatting and highlighted values, then reload to restore the original page. Repeat with empty content, invalid JSON and input above 5 MiB; inspect the corresponding messages and confirm rejected input is not replaced. |
| Detect Tech | Use a controlled page with known technology signals and compare results with those signals. Verify grouping, descriptions, icons, external links, refresh and return navigation. Repeat on a page with no matching signals. Treat results as detections rather than an exhaustive inventory. |
| IP to Location | On a public HTTP(S) hostname, run the lookup, inspect the result and paste the clipboard value. Inspect the network request to confirm the hostname is sent to `ip.guide`. Repeat offline or with a failed lookup; verify an error state. Repeat on a browser-internal URL such as `chrome://extensions` and verify that it is rejected without a lookup request. |
| SEO Checker | Use a controlled page with known title, description, canonical, Open Graph/Twitter tags, headings and images. Compare reported values, warnings, heuristic score and social previews. Test copying meta tags/fix prompt, image download, missing/broken assets, refresh and return navigation. |
| Context translation | Enable the switch, select non-sensitive text and invoke **Fast Actions: Translate**. Verify popup handoff, source detection, target language selection and translated output. Disable the switch and confirm the menu is removed; reopen the popup and confirm persistence. |
| Translation models and errors | Test an available language pair, a pair needing a model download, an unavailable pair and a browser without the translation APIs. Verify the manual Translate button where offered and inspect loading/error states. Test changing the target language quickly. Record model availability and downloads separately from translation success. |
| Restricted pages | Try actions on `chrome://extensions` and another browser-restricted page. Record browser restrictions and confirm the popup remains usable after rejected operations. Do not expect injected actions to work on every URL. |
| Navigation and repeated actions | Open each result view, return home, refresh and repeat actions. Check for stale results, unhandled errors and unintended clipboard/download behavior. Confirm ordinary keyboard focus and button activation; numbered badges are not implemented shortcuts. |

IP lookup needs network access, and its success can depend on the external service and browser request policy. Translation support depends on more than the manifest's declared minimum Chrome version. An unavailable feature must be reported as such instead of counted as a successful scenario.

## Known source limitations to verify

- Source language detection falls back to English when `LanguageDetector` or its model is unavailable. Non-English selection can therefore be interpreted incorrectly.
- The missing `Translator` API path displays an error without clearing the loading state established by language detection.
- Changing target languages starts asynchronous translations without cancellation or a guard against older results overwriting newer ones.
- Technology detection uses available page signals and bounded collections. It does not collect all network, response-header, DNS or TLS signals.
- A cross-origin stylesheet that rejects `cssRules` access stops the current CSS collection loop, so accessible stylesheets later in the list can be missed.
- The SEO favicon check passes when conventional candidate paths exist in its list, without verifying that an icon loads; it can therefore report a favicon that is absent.
- Generated SEO meta tags do not HTML-escape their values. Quotes and other special characters in page metadata can produce invalid markup in the copied tags and generated fix prompt. The popup displays this output as text.
- SEO checks and previews are local approximations; their score is not a search engine ranking or a guarantee of actual social platform rendering.

These limitations are documented findings, not fixes. Report actual failures and open follow-up work according to the contribution process. Do not hide failures or claim runtime verification from static checks alone.
