# 0003 — Apache 2.0 license and Grupo EFE copyright notice

- Status: Accepted
- Date: 2026-12-26
- Approval: The maintainer chose to align the Fast Actions `NOTICE` with OpenSMS and to name Grupo EFE, S.A. as the copyright holder.

## Context

[ADR 0001](0001-apache-2.0-license.md) adopted Apache 2.0 with a `NOTICE` that credited "Fast Actions contributors" as the copyright holder. OpenSMS and OpenSMS-legacy, the other licensed Open-Layer projects, use the same license with a shorter `NOTICE` that names Grupo EFE, S.A., which maintains the Open-Layer projects. The projects stated the same license with different copyright information.

## Options

- Keep the ADR 0001 notice crediting Fast Actions contributors. Nothing changes, but the organization's licensed projects keep different copyright holders and notice formats.
- Use the OpenSMS notice format and name Grupo EFE, S.A. The licensed Open-Layer projects then state the same copyright information.

## Decision

Fast Actions stays under the unmodified official Apache License, Version 2.0 in the root `LICENSE` file. This part of ADR 0001 does not change.

The `NOTICE` file uses the OpenSMS format: the product name, `Copyright 2026 Grupo EFE, S.A.`, a statement that the product is licensed under Apache 2.0 and a pointer to `LICENSE`. The notice is informational and adds no licensing conditions.

Contributions intentionally submitted for inclusion continue to follow Section 5 of the license unless explicitly stated otherwise. This decision does not add a contributor license agreement or a copyright assignment process.

## Consequences

- The `NOTICE` no longer credits "Fast Actions contributors" and no longer carries the Open-Layer attribution line or the project URL.
- Use, modification and redistribution, including commercial use, remain permitted under the license's terms.
- Redistributions include the license and preserve relevant notices as Section 4 requires; modified files carry the change notices it requires.
- Include `LICENSE` and `NOTICE` at the root of extension packages.
- Preserve applicable notices and review licensing when adding third-party resources. This ADR does not adopt the OpenSMS policy on dependencies and GPL references; that remains a separate maintainer decision.
- The published `1.0.0` package keeps the `NOTICE` it was released with. The new notice ships from the next released version.
- This decision does not change runtime behavior, permissions, manifest version or release status.

## Supersedes / Superseded by

Supersedes [ADR 0001 — Apache 2.0 license](0001-apache-2.0-license.md).

## References

- [OpenSMS NOTICE](https://github.com/Open-Layer/OpenSMS/blob/main/NOTICE)
- [Official Apache License, Version 2.0](https://www.apache.org/licenses/LICENSE-2.0)
