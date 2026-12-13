# 0002 — Tagged extension releases

- Status: Accepted
- Date: 2026-12-13
- Approval: The maintainer requested ZIP packaging in Actions and selected automatic releases for version tags.

## Context

The extension runs directly in Chrome without compilation. A repeatable package should contain its runtime files and license notices, with a stable versioned download for official releases.

## Decision

- Create `FastActions-<manifest.version>.zip` from the committed Git snapshot using an explicit file and directory list.
- Package only after the corporate and extension checks pass; upload a directly downloadable CI artifact retained for 14 days.
- Publish the ZIP in GitHub Releases on pushed `v<manifest.version>` tags whose commits belong to `main`.
- Check the remote tag's resolved commit immediately before publication to reject stale runs after a tag has moved.
- Keep normal CI and packaging read-only; grant repository content write access only to the tag-only release job.
- Use the existing Actions token and GitHub CLI on the hosted runner, with no new repository secrets.
- Keep published version tags and releases unchanged; publish a new version for a new package.

## Consequences

PRs and `main` pushes produce test packages, while a maintainer-created version tag is the publication trigger. The release step verifies the tag and uploads the ZIP before publishing. Chrome Web Store submission remains a separate maintainer decision.

No application build system, runtime dependency, permission or manifest version changes are introduced. Actual Chrome acceptance testing remains necessary before an official release.
