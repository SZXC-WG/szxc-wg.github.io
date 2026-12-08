---
title: "Built-in Bots"
nav_title: "Built-in Bots"
description: "Complete directory of all 14 built-in C++20 bots in LocalGen v6, their authors, complexity ratings, time complexities, and submission checklist."
doc_group: "bots"
weight: 60
---

All built-in bots live under `src/bots/` in `LocalGen-new` as single-file **C++20** modules compiled directly into both `LocalGen-new` and `LocalGen-bot-simulator`. You can also browse and filter this roster interactively on the [Bots overview page]({{< relref "bots" >}}).

## Built-in bot directory {#directory}

Enabled bots are compiled via `LOCALGEN_BOT_SOURCES` in `CMakeLists.txt`. Time complexities are rough **per-half-turn strict worst-case** estimates, where `n` is the number of map tiles and `k` is the number of candidate source stacks evaluated by a multi-source planner. Most advanced bots run significantly faster in practice on typical maps.

| Registered Name | Source File | Enabled | Author(s) | Impl Complexity | Time Complexity | Algorithm Summary |
| --- | --- | :---: | --- | --- | --- | --- |
| `SmartRandomBot` | `smartRandomBot.cpp` | Yes | AppOfficer / GoodCoder666 | Low | `O(n)` | Largest-stack greedy |
| `KtqBot` | `ktqBot.cpp` | Yes | ktq1124298818 / GoodCoder666 | Low | `O(n)` | Single-focus local greedy |
| `ZlyBot` | `zlyBot.cpp` | Yes | AppOfficer | Medium | `O(n)` | Single-focus BFS heuristic |
| `ZlyBot v2` | `zlyBot_v2.cpp` | Yes | AppOfficer | Medium | `O(n log n)` | Memory-aware weighted search |
| `ZlyBot v2.1` | `zlyBot_v2.1.cpp` | Yes | AppOfficer | Medium | `O(n log n)` | Dual-focus defensive search |
| `SzlyBot` | `szlyBot.cpp` | Yes | GoodCoder666 | Medium | `O(n)` | Terrain-weighted BFS heuristic |
| `GcBot` | `gcBot.cpp` | Yes | GoodCoder666 | Medium | `O(n)` | Adaptive heuristic BFS |
| `XiaruizeBot` | `xiaruizeBot.cpp` | Yes | xiaruize0911 | High | `O(kn^2)` | Multi-source strategic search |
| `KutuBot` | `KutuBot.cpp` | Yes | pinkHC | High | `O(n log n)` | Unified strategic objective planner |
| `oimbot` | `oimBot.cpp` | Yes | oimasterkafuu and contributors | High | `O(n^2)` | Memory-aware threat/objective planner |
| `DummyBot` | `DummyBot.cpp` | No | AppOfficer | Low | `O(n)` | Minimal reference implementation |
| `XrzBot` | `xrzBot.cpp` | No | xiaruize0911 | Low | `O(n)` | Focused random greedy |
| `LyBot` | `LyBot.cpp` | No | pinkHC | High | `O(n^2)` | Multiplayer objective planner |
| `ZlyBot v3-alpha.1` | `zlyBot_v3.cpp` | No | AppOfficer | High | `O(n^2)` | Experimental accessibility & route-DP planner (WIP) |

> [!TIP]
> Registered bot names containing spaces — such as `"ZlyBot v2"` or `"ZlyBot v2.1"` — must be wrapped in quotes when passed to `LocalGen-bot-simulator --bots`.

## Template & reference files {#templates}

- **`src/bots/template.cpp`** — Minimal skeleton showing the required includes, `BasicBot` overrides, and `BotRegistrar` registration line.
- **`src/bots/DummyBot.cpp`** — Annotated minimal working example (disabled by default in `CMakeLists.txt`). For a modern starter that explicitly clears `moveQueue` and uses `forEachTile`, see the [Minimal Working Bot]({{< relref "docs/bot-development#minimal-working-bot" >}}).

## Requirements for submitting a new bot {#requirements}

Before opening a pull request to add a new built-in bot, verify all of the following:

1. **Standard C++20:** Compiles cleanly on GCC, Clang, and MSVC across `x86_64` and `ARM64`.
2. **Single-file module:** Self-contained in `src/bots/<yourBot>.cpp`, with helper classes/functions inside your bot class or an anonymous `namespace` to prevent link-time collisions.
3. **Core headers:** Includes `"core/bot.h"` and `"core/game.hpp"`.
4. **Class interface:** Inherits from `BasicBot`, has no required constructor arguments, and overrides `init(index_t playerId, const GameConstantsPack& constants)` and `requestMove(const BoardView& boardView, const std::vector<RankItem>& rank)`.
5. **Registration:** Registers with a unique name using `BotRegistrar`:
   ```cpp
   static BotRegistrar<MyBot> myBot_reg("MyBot");
   ```
6. **Thread safety:** Uses **zero** mutable `static` or global variables, since `LocalGen-bot-simulator` executes games concurrently across worker threads.
7. **Style & license:** Formatted with `.clang-format` and includes `SPDX-License-Identifier: GPL-3.0-or-later`.

## Pull request submission checklist {#checklist}

1. Add `src/bots/<yourBot>.cpp` and list it in `LOCALGEN_BOT_SOURCES` in `CMakeLists.txt`.
2. Verify clean builds in both `Debug` and `Release`, then benchmark in [`LocalGen-bot-simulator`]({{< relref "docs/simulator-guide" >}}) with `--shuffle --latency`.
3. Add a row for your bot in `src/bots/README.md`.
4. Include an algorithm summary, worst-case time complexity estimate, and simulator benchmark tables (OpenSkill rating, win rate, and average `requestMove()` latency) in your pull request description.
