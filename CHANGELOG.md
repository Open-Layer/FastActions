# Changelog

All notable changes to this project will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.1] - 2026-12-27

### Added

- Add a repository social preview image, configuration instructions and Chrome Web Store image requirements.
- Prepare Chrome Web Store promotional artwork and three real extension screenshots on a controlled demo page.

### Changed

- Name Grupo EFE, S.A. as the copyright holder in `NOTICE`, in the same format as OpenSMS. The license remains Apache 2.0. ADR 0003 records the decision and supersedes ADR 0001.
- Update the pinned `actions/setup-node` CI action from v4.4.0 to v7.2.0.

### Fixed

- Correct 22 technology icon references, used by 33 technology definitions, so they match bundled image file names exactly. SvelteKit, Tawk.to and Vercel Analytics named images that did not exist and now use the bundled Svelte, Tawk.to and Vercel images. The other 19 references differed from their files only in letter case and did not resolve on case-sensitive file systems.

Published from tag `v1.0.1` as `FastActions-1.0.1.zip` in GitHub Releases.

## [1.0.0] - 2026-12-13

### Added

- Import the existing Fast Actions Chrome extension, bundled technology definitions and icons.
- Adopt Open-Layer repository conventions, agent instructions, ownership, documentation and dependency update configuration.
- Add corporate governance and secret scanning with static extension checks in CI.
- Adopt Apache 2.0 with the official license text, a project attribution notice and a recorded licensing decision.
- Generate versioned extension ZIPs after CI validation and publish them in GitHub Releases for matching version tags on `main`.

Published from tag `v1.0.0` as `FastActions-1.0.0.zip` in GitHub Releases.

[Unreleased]: https://github.com/Open-Layer/FastActions/compare/v1.0.1...HEAD
[1.0.1]: https://github.com/Open-Layer/FastActions/releases/tag/v1.0.1
[1.0.0]: https://github.com/Open-Layer/FastActions/releases/tag/v1.0.0
