---
title: "Commit Guidelines"
nav_title: "Commit Guidelines"
description: "Structured commit message format, commit types, examples, and git history hygiene used in LocalGen v6."
doc_group: "develop"
weight: 110
---

Consistent commit messages keep git history in **LocalGen v6** clear, searchable, and easy to review.

## Commit message format {#format}

```text
<type>(<scope>): <subject>

<body>

<footer>
```

- **`type`** *(required)* — Category describing the intent of the commit (see [Commit types](#types)).
- **`scope`** *(optional)* — Affected module or area (e.g., `core`, `ui`, `vision`, `mapgen`, `modifiers`, `bots`, `simulator`, `docs`, `ci`). Omit parentheses if no specific scope applies.
- **`subject`** *(required)* — Concise summary (at most **72 characters**):
  - Use the **imperative present tense** (`add`, `fix`, `remove`, `simplify` — not `added` or `adding`).
  - Start with a lowercase letter (except proper nouns or acronyms).
  - Do not end with a trailing period.
- **`body`** *(optional)* — Explains *why* the change is needed and summarizes non-obvious implementation details. Wrap lines at 72 characters.
- **`footer`** *(optional)* — Issue references or breaking-change notes (e.g., `Closes #42`, `BREAKING CHANGE: ...`).

## Commit types {#types}

| Type | Purpose | Example |
| --- | --- | --- |
| `feat` | Add a new feature | `feat(localGame): add modifier selector` |
| `upd` | Update or enhance an existing feature | `upd(vision): reveal desert tile types at any time` |
| `fix` | Fix a bug | `fix(vision): correct observatory vision range` |
| `refactor` | Restructure code without changing behavior | `refactor(core): decouple Board into BasicBoard and Vision` |
| `docs` | Update documentation or comments | `docs(readme): update macOS DMG packaging steps` |
| `style` | Formatting, whitespace, or lint-only edits | `style(ui): format headers with clang-format` |
| `chore` | Build scripts, versioning, dependencies, or maintenance | `chore: bump version to 6.0.0-dev` |
| `test` | Add or update tests / benchmarks | `test(core): verify move priority under Slippery` |
| `ci` | Continuous integration or packaging workflow changes | `ci: add ARM64 Windows MSVC build target` |

### Good vs. bad examples {#examples}

- **Good:** `feat(core): support Fading Smog modifier`
- **Good:** `fix(mapgen): correct city state starting army`
- **Bad:** `Adding new modifier` *(missing type, non-imperative)*
- **Bad:** `fix stuff` *(too vague)*

## Commit hygiene {#hygiene}

- **Keep commits atomic and focused:** Each commit should capture one coherent logical change that builds cleanly and can be reviewed or reverted independently.
- **Commit iteratively:** Split large features or refactors into reviewable steps rather than bundling unrelated changes.
- **Avoid noise commits:** Fold trivial typo fixes or accidental formatting churn into the relevant commit instead of creating standalone noise commits.
- **Rebase and squash before merging:** Rebase feature branches onto `master` and squash work-in-progress fixup commits so repository history remains clean and linear.
