---
title: "Built-in Bots"
description: "Explore all 14 built-in C++20 bots in LocalGen v6 — 10 compiled and ready to play, plus 4 reference or experimental modules."
layout: "bots"
---

## Understanding the roster {#roster-notes}

All bots live as single-file C++20 modules under `src/bots/` in `LocalGen-new`. Enabled bots are listed in `LOCALGEN_BOT_SOURCES` inside `CMakeLists.txt` and compiled directly into both `LocalGen-new` and `LocalGen-bot-simulator`.

- **Time complexities** are rough per-half-turn strict worst-case estimates, where `n` is the number of map tiles and `k` is the number of candidate source stacks evaluated by a multi-source planner. In practice, advanced bots run much faster on typical maps.
- **Quoting names in the CLI:** Registered names containing spaces (such as `"ZlyBot v2"` or `"ZlyBot v2.1"`) must be quoted when passed to `LocalGen-bot-simulator --bots`.
- **Disabled / experimental bots:** `DummyBot`, `XrzBot`, `LyBot`, and the in-progress `ZlyBot v3-alpha.1` remain in `src/bots/` for reference or active research and can be enabled locally by adding their source files to `LOCALGEN_BOT_SOURCES`.

## Write your own C++20 bot {#write-your-own}

Ready to build a stronger planner or add modifier awareness? Start with the [Bot Development & C++20 API Reference]({{< relref "docs/bot-development" >}}), review the [Built-in Bots Guide]({{< relref "docs/built-in-bots" >}}), and benchmark your bot in the [Bot Simulator]({{< relref "simulator" >}}).
