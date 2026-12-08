---
title: "C++ Naming & Style Conventions"
nav_title: "C++ Naming & Style"
description: "Formatting settings (.clang-format), C++20 naming rules, SPDX headers, and header-only ODR hygiene in LocalGen v6."
doc_group: "develop"
weight: 100
---

All C++ code in **LocalGen v6** targets **C++20** and is formatted with `clang-format` using the repository's `.clang-format` configuration.

## Formatting (`.clang-format`) {#formatting}

Run `clang-format` on every modified C++ file before committing (VS Code formats automatically on save via `.vscode/settings.json`). Key style parameters:

- **Base style:** Google
- **Standard:** C++20
- **Indentation:** 4 spaces (`UseTab: Never`)
- **Column limit:** 80 characters
- **Short `case` statements:** Aligned consecutively and allowed on a single line

## Naming rules {#naming-rules}

| Entity | Convention | Examples |
| --- | --- | --- |
| **Namespaces** | `snake_case` | `namespace detail`, `namespace local_generals` |
| **Classes & Structs** | `PascalCase` | `BasicBoard`, `BasicGame`, `GameConstantsPack`, `TileView` |
| **Core Type Aliases** | `snake_case` with `_t` suffix | `index_t`, `army_t`, `pos_t`, `turn_t`, `speed_t`, `mask_t` |
| **Unscoped Enums** | `snake_case` with `_e` suffix | `enum tile_type_e` |
| **Scoped Enums (`enum class`)** | `PascalCase` | `enum class MoveType` |
| **Enum Values** | `UPPER_SNAKE_CASE` | `TILE_CITY`, `TILE_OBSTACLE`, `MoveType::MOVE_ARMY` |
| **Functions & Methods** | `camelCase` | `isMoveAvailable()`, `updateHardVision()`, `forEachTile()` |
| **Variables & Parameters** | `camelCase` (private members may use trailing `_`) | `playerCount`, `halfTurnPhase`, `width_`, `tiles_` |
| **Constants** | `UPPER_SNAKE_CASE` (public/header) or `kPascalCase` (local/internal `constexpr`) | `TILE_TYPE_COUNT`, `MAGIC_6`, `kDirs`, `kConfidenceZ95` |
| **Global Macros** | `UPPER_SNAKE_CASE` (prefer `constexpr` when possible) | `APP_VERSION_STRING` |

## Additional C++20 guidelines {#additional-guidelines}

- **Header guards:** Use `#pragma once` in all headers.
- **SPDX license header:** Include the license notice at the top of new source and header files:
  ```cpp
  // Copyright (C) 2026 YourName
  // SPDX-License-Identifier: GPL-3.0-or-later
  ```
- **Descriptive locals:** Prefer clear names over cryptic single letters, except for conventional tight-scope indices and coordinates (`r`/`c`, `x`/`y`, `i`/`j`).
- **Header-only core & ODR hygiene:** Mark free functions in `src/core/*.hpp` as `inline` or `constexpr` (and keep internal helpers inside `namespace detail`) so multiple translation units never trigger One Definition Rule violations.
- **Bot translation unit isolation:** Place helper classes, structs, and functions inside your bot class or an anonymous `namespace` so bots under `src/bots/` never collide at link time.
