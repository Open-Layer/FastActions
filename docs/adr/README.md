# Architecture Decision Records (ADRs)

Use ADRs to document significant architectural and technical decisions.

## Process

1. Open a decision issue describing the problem, options, trade-offs and recommendation.
2. Obtain maintainer approval before implementing the decision.
3. Record the approved decision in a numbered Markdown file, such as `0001-example-decision.md`.
4. Link the decision issue and related pull requests.
5. Preserve historical ADRs. Supersede an existing decision with a new ADR rather than rewriting its history.

## ADR template

```markdown
# NNNN — Decision title

- Status: Proposed / Accepted / Rejected / Superseded
- Date: YYYY-MM-DD
- Related issue: #N

## Context

Describe the problem, constraints and motivation.

## Options

Describe the alternatives and their trade-offs.

## Decision

Record the selected option and rationale after approval.

## Consequences

Describe benefits, risks, migration implications and limitations.

## Supersedes / Superseded by

Link related ADRs when applicable.
```

## Recorded decisions

- [0001 — Apache 2.0 license](0001-apache-2.0-license.md) — Superseded by 0003.
- [0002 — Tagged extension releases](0002-tagged-extension-releases.md) — Accepted.
- [0003 — Apache 2.0 license and Grupo EFE copyright notice](0003-apache-2.0-license-grupo-efe-notice.md) — Accepted.

The current extension architecture is documented in [project documentation](../README.md).
