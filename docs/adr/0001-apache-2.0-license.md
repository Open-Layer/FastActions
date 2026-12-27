# 0001 — Apache 2.0 license

- Status: Superseded by [ADR 0003](0003-apache-2.0-license-grupo-efe-notice.md)
- Date: 2026-12-13
- Approval: The maintainer explicitly requested Apache 2.0 and a NOTICE file for Fast Actions.

## Context

The maintainer wants the public project to accept contributions and allow use, modification and redistribution while preserving project credit.

## Options

- Apache 2.0 with a NOTICE file: permissive use, explicit patent provisions and preservation of applicable attribution notices.
- MIT: a shorter permissive license requiring preservation of its copyright and permission notice.

## Decision

Adopt the unmodified official Apache License, Version 2.0 in the root `LICENSE` file. Add a `NOTICE` identifying Fast Actions, its contributors and the Open-Layer project. The notice is informational and adds no licensing conditions.

The copyright notice credits Fast Actions contributors without assigning their copyright to another entity. Contributions intentionally submitted for inclusion follow Section 5 of the license unless explicitly stated otherwise.

## Consequences

- Use, modification and redistribution, including commercial use, are permitted under the license's terms.
- Redistributions include the license and preserve relevant notices; distributed derivatives retain the applicable NOTICE attribution in a form allowed by Section 4.
- Modified files must carry the change notices required by Section 4.
- The license does not require a visible project logo in the interface or public release of modifications.
- Include `LICENSE` and `NOTICE` at the root of extension packages.
- Preserve applicable notices and review licensing when adding third-party resources.
- This decision does not change runtime behavior, permissions, manifest version or release status.

## References

- [Official Apache License, Version 2.0](https://www.apache.org/licenses/LICENSE-2.0)
- [Apache licensing FAQ](https://www.apache.org/foundation/license-faq.html)
