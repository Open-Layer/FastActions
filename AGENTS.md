# Fast Actions — Agent Instructions

## Organization standards

Before changing this repository, read and follow:

- https://github.com/Open-Layer/.github/blob/main/AGENTS.md
- https://github.com/Open-Layer/.github/blob/main/CONTRIBUTING.md

Report unavailable organization documents rather than claiming compliance. The maintainer decides scope, major dependencies, architecture, licensing and publication. Do not implement pending decisions without approval.

## Current project

Fast Actions is an existing Chrome Manifest V3 extension written in plain JavaScript, HTML and CSS. Preserve that architecture when maintaining it. There is no application backend, package manager, bundler, framework or container deployment.

- `manifest.json`: source of extension identity, version, minimum Chrome version and permissions.
- `popup.*`: interface, action loading, result views, themes and browser translation.
- `background.js`: context menu and temporary translation handoff.
- `actions/*.js`: nine implemented action modules; Copy URL and Copy Title are currently hidden.
- `actions/detect-technologies/*.json`, `icons/`: bundled detection data and images. Each `icon` value must match a file name in `icons/technologies/` exactly, including letter case.
- `scripts/check.mjs`: dependency-free repository validation.
- `scripts/package.mjs`: creates a ZIP from committed extension files and the license notices.

Scope is maintaining the present extension and its repository workflow. New permissions, remote services, substantial dependencies and distribution mechanisms require maintainer decisions. Document significant approved changes through `docs/adr/`.

## Development and verification

Use Node.js 24 and run:

```sh
node scripts/check.mjs
git diff --check
```

Load the extension in Chrome using `deploy/README.md`. Execute applicable scenarios from `docs/testing.md` for behavior changes. Record actual results and failures. Do not claim browser behavior passed based on syntax or JSON checks. Do not change checks to conceal failures.

Follow existing two-space, double-quote JavaScript style and EditorConfig. Keep changes focused. Update affected documentation and the changelog alongside implementation changes.

## Workflow and safety

Use GitHub Flow from `main`, Conventional Commit titles and a separate branch. Automated work uses `codex/` branches. Submit draft PRs unless the maintainer requests otherwise; require applicable CI and human review before squash merging. Do not push changes directly to `main`, merge PRs or publish releases without maintainer authorization.

Preserve `@Open-Layer/maintainers` ownership and reviewed workflow/action pins. Review upstream changes before updating them.

CI creates downloadable extension ZIPs after validation. A pushed `v<manifest.version>` tag on a commit in `main` publishes an official GitHub Release with that ZIP. Tag creation is the maintainer-controlled publication trigger: do not create or move version tags without an explicit request. See `deploy/README.md` and `docs/adr/0002-tagged-extension-releases.md`.

Never commit secrets, real customer data or personal browsing samples. Use controlled pages and synthetic data in verification. IP lookup sends the hostname to `ip.guide`; browser translation uses available models. Check `docs/README.md` before changing data flows or permissions.

## Licensing

The maintainer approved Apache 2.0 for Fast Actions. Preserve the official `LICENSE` text and the Grupo EFE, S.A. copyright notice in `NOTICE`; include both in distributed packages. See `docs/adr/0003-apache-2.0-license-grupo-efe-notice.md`, which supersedes ADR 0001. Review licenses and preserve applicable notices when adding third-party resources. Do not introduce extra licensing conditions without maintainer approval.

## Pending decisions

- Chrome Web Store ownership and update/recovery strategy.
- Browser acceptance results and fixes for documented source limitations.

Version `1.0.1` is the latest version published in GitHub Releases, from tag `v1.0.1`; later changes on `main` stay unreleased until a new version is tagged. A manifest version alone does not establish a published release. Follow `deploy/README.md`; obtain maintainer authorization before publication.
