---
title: "Project Architecture & Contribution Workflow"
nav_title: "Architecture & Workflow"
description: "Repository layout, header-only C++20 engine architecture, branch policy, cross-platform CI matrix, and pull request workflow for LocalGen v6."
doc_group: "develop"
weight: 90
---

This guide maps out the **LocalGen v6** (`SZXC-WG/LocalGen-new`) codebase and explains how core engine headers, bots, Qt 6 UI modules, and cross-platform CI fit together.

## Repository layout {#layout}

```text
LocalGen-new/
├── CMakeLists.txt           # CMake build definition (LocalGen-new + LocalGen-bot-simulator)
├── docs/                    # Gameplay, bot API, file formats, commit & style docs
├── res/                     # Icons, SVGs, 46 bundled .lgmp maps, Quicksand fonts, sounds
├── scripts/                 # Packaging helpers (e.g., package-macos-dmg.sh)
├── simulator/               # Headless CLI bot-vs-bot simulator (LocalGen-bot-simulator)
└── src/
    ├── main.cpp             # Application entry point & Quicksand font initialization
    ├── core/                # Header-only C++20 game engine
    ├── bots/                # Single-file C++20 built-in bots + template.cpp + DummyBot.cpp
    └── ui/                  # Qt 6 Widgets & Charts UI
```

## Header-only C++20 core engine (`src/core/`) {#core-engine}

LocalGen v6 decouples the simulation into clean, modular C++20 headers shared by both the desktop UI and the headless simulator:

| Header | Responsibility |
| --- | --- |
| `board.hpp` | `BasicBoard<TileT>`, 1-indexed padded storage, `tiles()` span access, `forEachTile()` iteration (`Board` & `BoardView`). |
| `tile.hpp` | `tile_type_e`, `Tile`, `TileView`, fog-of-war projection (`TileView::updateFrom`), `isImpassableTile()`, `isCityLikeTile()`. |
| `vision.hpp` | Dedicated `Vision` subsystem computing hard & soft visibility buffers, Lookouts, Observatories, Watchtower, Misty Veil, Crystal Clear, and Fading Smog. |
| `modifiers.hpp` | `Modifiers` configuration struct and `isValidModifiers()` exclusivity validation. |
| `mapgen.hpp` | Standalone procedural random map generator `generateMap(...)` (including `City State` placement). |
| `map.hpp` | Binary `.lgmp` (v6), legacy `.lg` (v5), and official `generals.io` `.json` serialization & parsing. |
| `game.hpp` | `BasicGame` simulation loop (`init`, `step`, `isMoveAvailable`, `updateBoard`, move priority, surrender countdowns, `ranklist`). |
| `move.hpp` / `message.hpp` / `player.hpp` / `bot.h` / `utils.hpp` | Moves, `GameEvent` variant messages, `Player`, `BasicBot`, `BotFactory` / `BotRegistrar`, and fundamental types (`Coord`, `army_t`, `index_t`). |

## Qt 6 desktop UI (`src/ui/`) {#ui-modules}

- **`mainWindow/`** — Entry menu (`Local Game`, `Create Map`, planned placeholders, right-click `About` / `About Qt`).
- **`localGameDialog/`** — Speed, map selector (auto-scanning `maps/`), modifier checkboxes with exclusivity logic, and 2–16 player slots.
- **`localGameWindow/`** — Match runner integrating `MapWidget`, collapsible `LeaderboardWidget`, `ChatBoxWidget`, and `AnalysisChartWidget` (with Army/Land and Linear/Log mini-sliders).
- **`mapCreatorWindow/`** — Interactive tile canvas, tool palette, metadata sidebar, and `generals.io` online map importer.
- **`utils/`** — Custom `GeneralsButton` widget, `SurrenderConfirmDialog`, and platform popup compatibility helpers.

## Branch policy {#branches}

- **`master`** — Active **LocalGen v6** development (`6.0.0-dev`). Target all new features, bots, refactors, and documentation PRs here.
- **`v5.0`** — Legacy EGE 24.04 release line; receives security and critical bug fixes only.

## Continuous Integration & portability {#ci}

Pull requests targeting `master` automatically run cross-platform builds across:

- **Linux:** `x86_64` and `ARM64` (GCC)
- **macOS:** `x86_64` and `ARM64` (Clang)
- **Windows:** `x86_64` and `ARM64` (MSVC), `x86_64` (MinGW), and `x86_64` (LLVM-MinGW)
- **Static analysis:** CodeQL

*(Documentation-only PRs touching only `**.md` or `docs/**` skip full C++ CI builds.)*

> [!WARNING]
> **Cross-platform portability tip:** Avoid compiler-specific extensions and never assume `char` is signed — `char` is unsigned by default on `ARM64` Linux/Windows/macOS toolchains (explicitly use `int8_t` / `uint8_t` for binary or signed byte logic).

## Pull request workflow {#pr-workflow}

1. Build and verify both `Debug` and `Release` configurations for `LocalGen-new` and `LocalGen-bot-simulator`.
2. Format modified C++ files with `clang-format` using `.clang-format`.
3. Follow [C++ Naming & Style Conventions]({{< relref "docs/naming-method" >}}) and [Commit Guidelines]({{< relref "docs/commit-regulations" >}}).
4. Explain *what* changed and *why*, reference related issues (e.g., `Closes #123`), and include simulator benchmark tables when adding or modifying bots.
