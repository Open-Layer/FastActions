# Installation, packaging and distribution

Fast Actions is a Chrome extension. Its existing application files run in the browser without a server deployment or application build step.

## Unpacked development installation

The manifest declares Chrome **138 or newer**. Individual features also depend on browser APIs and available translation models; that minimum alone does not guarantee every feature is available.

1. Obtain the reviewed project checkout.
2. Run `node scripts/check.mjs` from the repository root and inspect the result.
3. Open `chrome://extensions` in Chrome and enable **Developer mode**.
4. Choose **Load unpacked** and select the directory containing `manifest.json`.
5. Open the extension popup and inspect any errors reported on the extensions page.
6. Complete and record the applicable [manual verification scenarios](../docs/testing.md).

After source changes, use the extension's reload control on `chrome://extensions`, then reopen the popup and reload test pages as needed. The source review and static checks do not establish that browser installation or runtime behavior has passed. Manual acceptance testing remains pending.

## Reviewable package contents

Packages contain only the committed application files and their required resources, preserving relative paths:

```text
manifest.json
LICENSE
NOTICE
background.js
popup.html
popup.css
popup.js
actions/
icons/
```

Include all required technology JSON definitions under `actions/` and referenced images under `icons/`. Keep `manifest.json`, `LICENSE` and `NOTICE` at the archive root. Exclude `.git`, `.github`, development documentation, development scripts, editor files, logs, test artifacts, credentials and other secrets from the runtime archive. Preserve applicable third-party license and attribution notices when present.

Before approving an artifact, inspect its complete file list, rerun static checks against its staged files where applicable, and load the exact staged extension into Chrome for manual verification. Record the source revision, manifest version and test results. Do not describe an untested package as release-ready.

## Automated packaging and releases

The CI workflow creates `FastActions-<manifest.version>.zip` after governance, secret scanning and extension checks pass. The archive is made directly from the checked-out Git commit, with the files listed above and no enclosing directory. It includes `LICENSE` and `NOTICE`; development files and untracked files are excluded.

For a PR or a push to `main`, open **Actions → CI → successful run → Artifacts** and download the ZIP. A download link also appears in the run summary. Artifact downloads require a GitHub session and repository read access; CI artifacts are retained for 14 days. Extract the ZIP and use **Load unpacked** on the directory containing `manifest.json` to test it.

To package the current committed revision locally, run:

```sh
node scripts/check.mjs
node scripts/package.mjs
```

The script reads the version and files from `HEAD`; commit intended source changes before packaging. It writes the ZIP under `dist/` and requires Git and Node.js 24.

For an official release:

1. Update `manifest.json`, changelog and affected documentation in a reviewed PR; complete the applicable browser checks.
2. Merge the reviewed changes into `main` and synchronize the local checkout.
3. When publication is approved, create and push a tag exactly matching the manifest version. `v1.0.1` is already published, so this example uses a later version, `1.0.2`:

   ```sh
   git tag v1.0.2
   git push origin v1.0.2
   ```

4. The tag workflow runs CI, verifies that the tag matches the manifest version and that its commit belongs to `main`, then publishes the release with its ZIP in **Releases**; in this example, **Fast Actions 1.0.2** with `FastActions-1.0.2.zip`.

Only the release job has `contents: write` permission. Release publication uses the GitHub Actions token; no personal access token or additional secret is required. Immediately before publication, the job verifies that the remote tag still resolves to the packaged commit, including annotated tags. A package upload failure prevents publication, and an existing release is not overwritten. Use a new version for a new published package; do not move version tags. See the [release decision](../docs/adr/0002-tagged-extension-releases.md).

GitHub CLI creates a draft, uploads the asset and then publishes it. A failed or cancelled run can leave a draft behind. Inspect that draft and the failed logs before retrying; the workflow does not delete drafts, replace existing releases or overwrite assets automatically.

## Publication and updates

Version `1.0.1` is the latest published version: the [Fast Actions 1.0.1](https://github.com/Open-Layer/FastActions/releases/tag/v1.0.1) GitHub Release provides `FastActions-1.0.1.zip`, built from tag `v1.0.1`. Version `1.0.0` was published on December 13, 2026; release dates are listed in the [changelog](../CHANGELOG.md). A manifest version alone remains source metadata: a version is published only when its matching tag and release exist, and `main` can contain later unreleased changes. The project is licensed under Apache 2.0; include `LICENSE` and `NOTICE` in every package. GitHub Releases is the approved ZIP publication channel. Chrome Web Store ownership, store publication and update strategy remain maintainer decisions.

Creating a version tag publishes a GitHub Release automatically after validation, so obtain maintainer authorization before pushing that tag. Store uploads are separate. Keep the manifest version, changelog and affected documentation synchronized under Semantic Versioning.

For local development rollback, restore a reviewed earlier checkout and reload that unpacked extension. Store-distributed updates and recovery procedures must be documented and tested when a distribution channel is selected. Do not assume a browser store permits installing a lower version as an update.
