# Fast Actions documentation

Fast Actions is a Chrome Manifest V3 extension for quick web design and development actions. The existing application uses HTML, CSS and JavaScript without a package manager or application build step.

- [Manual verification](testing.md)
- [Installation, packaging and distribution](../deploy/README.md)
- [Project overview](../README.md)
- [Agent instructions](../AGENTS.md)
- [Apache 2.0 license](../LICENSE) and [copyright notice](../NOTICE)
- [Organization contribution standards](https://github.com/Open-Layer/.github/blob/main/CONTRIBUTING.md)

## Current architecture

| File or directory | Responsibility |
| --- | --- |
| `manifest.json` | Extension identity, version, minimum Chrome version, permissions, popup and service worker registration. |
| `popup.html`, `popup.css`, `popup.js` | Action list, result views, dynamic action imports, theme preferences and translation UI. |
| `background.js` | Selection context menu, translator setting changes and handoff of selected text to the popup. |
| `actions/*.js` | Individual actions, invoked with shared popup helpers. |
| `actions/detect-technologies/*.json` | Bundled technology detection definitions and categories. A definition's `icon` names a file in `icons/technologies/` and must match it exactly, including letter case. |
| `icons/` | Extension and technology images. Several technologies can share one image. |
| `scripts/check.mjs` | Local static checks; run with `node scripts/check.mjs` from the repository root. |
| `scripts/package.mjs` | Archives the committed extension and license notices as `dist/FastActions-<version>.zip`. |

The popup imports an action when its button is clicked. Actions either use browser APIs directly or inject a function into the active page with `chrome.scripting.executeScript`. Results appear in the footer or a dedicated technology, IP or SEO view. There is no application server, database or container deployment in the current implementation.

## Available flows

The popup exposes seven actions:

| Action | Implemented behavior |
| --- | --- |
| Pick Color | Opens the browser EyeDropper and copies the selected HEX color. |
| Screenshot | Captures the visible tab and starts a PNG download. |
| Viewport Size | Reads the active page's inner width, inner height and device pixel ratio; copies the dimensions. |
| Format JSON | Parses the page body as JSON and replaces its presentation with formatted, highlighted JSON. The input limit is 5 MiB. Reload the page to restore its original presentation. |
| Detect Tech | Matches page signals against bundled definitions and groups detected technologies. Detection is partial and cannot establish every server-side technology. |
| IP to Location | Sends the active page's hostname to `https://ip.guide/<hostname>`, displays the returned network/location data and copies the returned IP or hostname fallback. |
| SEO Checker | Inspects page metadata and other page signals, calculates a heuristic score and displays social previews, meta tags and a copyable fix prompt. |

`copy-url` and `copy-title` modules are present, but their buttons have the `hidden` attribute in the current popup. They are not exposed as normal user actions. The numbered badges do not currently have keyboard shortcut handlers.

Translation is a separate selection context menu flow. When enabled, selecting text and choosing **Fast Actions: Translate** stores the text, page title, URL and timestamp in `chrome.storage.session`, then opens the popup. The popup consumes and removes that handoff entry. It detects the source language and translates through the browser's `LanguageDetector` and `Translator` APIs. Availability depends on the browser, supported language pair and model availability; model downloads can require a click. There is no custom translation server in the application.

## Permissions and data

The current manifest requests:

| Permission | Current use |
| --- | --- |
| `contextMenus` | Selection translation menu. |
| `storage` | Persistent theme/translator preferences and temporary translation handoff. |
| `activeTab` | Access to the tab after the user invokes the extension. |
| `scripting` | Collect page signals, read selection or viewport, and format a JSON page. |
| `clipboardWrite` | Copy action results and generated text. |

The manifest does not declare broad `host_permissions`. Restricted browser pages can reject script injection or other tab operations. Browser APIs and external network requests still need manual verification in the target browser.

IP lookup discloses the current hostname to the external `ip.guide` service. SEO previews may load image and favicon URLs obtained from the page. Screenshots are downloaded locally, and several actions replace clipboard contents. Use non-sensitive pages when testing.

## Status and decisions

Version `1.0.0` is published as a [GitHub Release](https://github.com/Open-Layer/FastActions/releases/tag/v1.0.0). Later changes are listed as unreleased in the [changelog](../CHANGELOG.md).

The documentation describes source behavior, not completed browser acceptance testing. See [manual verification](testing.md) for pending checks and known limitations.

Fast Actions uses the [Apache License, Version 2.0](../LICENSE), with the Grupo EFE, S.A. copyright notice in [NOTICE](../NOTICE). The [licensing decision](adr/0003-apache-2.0-license-grupo-efe-notice.md) records the maintainer's approval and supersedes ADR 0001. Include both files in distributed packages and preserve applicable notices under the license. The [release decision](adr/0002-tagged-extension-releases.md) defines automated ZIP publication through version tags. Chrome Web Store distribution remains pending.

Keep affected documentation and the changelog aligned with implementation changes. Record significant approved architecture decisions through the project's ADR process; do not replace the existing extension stack merely to match another project's infrastructure.

## Repository social preview

The [social preview image](assets/social-preview.png) is a 1280 by 640 pixel PNG under 1 MB, using the project's dark and gold identity.

After merging the image, download the original PNG and upload it through the repository's **Settings → General → Social preview → Edit → Upload an image**. Adding the file to Git does not automatically change the repository setting. See [GitHub's social preview guide](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview).

### Chrome Web Store images

The GitHub social preview is a branding banner. A Chrome Web Store listing also needs images that show the extension in use. The [official listing guide](https://developer.chrome.com/docs/webstore/cws-dashboard-listing#graphic-assets) and [image specifications](https://developer.chrome.com/docs/webstore/images) define these assets:

| Asset | Dimensions | Requirement | Project status |
| --- | --- | --- | --- |
| Store icon | 128 by 128 pixels, PNG | Required | Available at [icons/icon-128.png](../icons/icon-128.png), included in extension packages. |
| Screenshots | 1280 by 800 or 640 by 400 pixels | At least one, up to five | Three [real extension captures](assets/chrome-web-store/README.md#screenshots) at 1280 by 800 pixels. |
| Small promotional tile | 440 by 280 pixels, PNG or JPEG | Optional | Available at [small-promo.png](assets/chrome-web-store/small-promo.png). |
| Marquee promotional tile | 1400 by 560 pixels, PNG or JPEG | Optional | Available at [marquee.png](assets/chrome-web-store/marquee.png). |

Screenshots must show the actual current experience, with square corners and no padding. The prepared captures use a controlled page with synthetic content. See the [asset inventory and capture notes](assets/chrome-web-store/README.md) for file sizes, provenance and observed behavior. The 1280 by 640 GitHub banner does not meet the screenshot dimensions or replace those captures. Chrome Web Store publication remains a separate maintainer decision.
