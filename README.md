# Fast Actions

Quick actions for web design and development in a Chrome Manifest V3 extension, maintained under [Open-Layer](https://github.com/Open-Layer).

## Current capabilities

- Pick a HEX color, capture the visible tab and read viewport dimensions.
- Format JSON pages, detect web technologies, look up a site's server IP and inspect SEO metadata.
- Translate selected text through the context menu using browser translation APIs.
- Save light/dark theme and translator preferences.

Seven actions are visible in the popup, plus contextual translation. Copy URL and Copy Title are implemented but hidden. Features described here are implemented in source; browser acceptance testing is still pending.

## Local development

The extension uses plain HTML, CSS and JavaScript. It has no npm dependencies or application build step. Use Node.js 24 for the repository checks:

```sh
node scripts/check.mjs
```

In Chrome 138 or newer, open `chrome://extensions`, enable Developer mode, choose **Load unpacked** and select this repository's directory. See the [installation guide](deploy/README.md) and [manual checks](docs/testing.md). Translation also requires supported browser APIs, language pairs and models.

After CI passes, download the versioned extension ZIP from the workflow's **Artifacts** section or run summary. Official versions are published with the ZIP in [GitHub Releases](https://github.com/Open-Layer/FastActions/releases) when a matching `v<manifest.version>` tag is pushed from a commit in `main`. See [packaging and releases](deploy/README.md#automated-packaging-and-releases).

## Working on the project

Follow the [Open-Layer contribution standards](https://github.com/Open-Layer/.github/blob/main/CONTRIBUTING.md) and [local agent instructions](AGENTS.md). Work from `main` on a separate branch, use Conventional Commits, and submit a pull request with applicable checks and human maintainer review. Merge by squash after approval. Significant decisions belong in [ADRs](docs/adr/README.md).

Unless explicitly stated otherwise, contributions intentionally submitted for inclusion are provided under Apache 2.0, as described in Section 5 of [LICENSE](LICENSE).

CI reuses the reviewed corporate governance and secret scan workflows and adds static extension checks. Static checks do not replace browser testing. See [project documentation](docs/README.md), [changelog](CHANGELOG.md) and the organization [security policy](https://github.com/Open-Layer/.github/blob/main/SECURITY.md).

## Data and permissions

The manifest requests `activeTab`, `scripting`, `storage`, `contextMenus` and `clipboardWrite`. IP lookup sends the current hostname to `ip.guide`; SEO previews may load page-provided image URLs. See [permissions and data](docs/README.md#permissions-and-data).

## Status and licensing

Version `1.0.1` is published in [GitHub Releases](https://github.com/Open-Layer/FastActions/releases/tag/v1.0.1) as `FastActions-1.0.1.zip`, built from tag `v1.0.1`. `main` can contain later changes that are not released yet; see the [changelog](CHANGELOG.md). Known limitations and pending browser verification are documented in [testing](docs/testing.md).

Fast Actions is licensed under the [Apache License, Version 2.0](LICENSE). See [NOTICE](NOTICE) for the copyright notice. Redistributions must include the license and preserve applicable notices as required by its terms. The [licensing decision](docs/adr/0003-apache-2.0-license-grupo-efe-notice.md) records the maintainer's choice. GitHub Releases is the approved ZIP distribution channel; Chrome Web Store distribution remains a pending maintainer decision.
