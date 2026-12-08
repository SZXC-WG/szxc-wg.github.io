---
title: "Bot Simulator"
description: "Benchmark C++20 bots at scale with LocalGen-bot-simulator — multi-threaded FFA matches, OpenSkill ratings, Wilson 95% CIs, and microsecond latency profiling."
layout: "simulator"
---

## Why use the simulator? {#why-simulator}

`LocalGen-bot-simulator` links directly against the exact same header-only C++20 engine (`BasicGame`, `Vision`, `generateMap`, `openMap_v6`) and `BotFactory` registry as the desktop application, without spawning Qt GUI windows.

- **Multi-threaded execution** — Distributes matches across all available hardware threads (or `--threads N`).
- **Statistical rigor** — Computes **Plackett-Luce FFA OpenSkill** ratings (starting at `mu = 25.00`, `sigma = 25 / 3`, replayed in deterministic game-number order) with 95% Gaussian confidence intervals alongside **Wilson 95% win-rate confidence intervals**.
- **Per-call latency profiling** — Pass `--latency` to wrap each bot in a steady-clock timer and report average `requestMove()` runtime in microseconds (`us`).
- **Standard & custom `.lgmp` boards** — Evaluate bots across random maps of any size or pass `--map res/maps/arena01.lgmp`.

> [!NOTE]
> `LocalGen-bot-simulator` currently runs every match with default rules (`Modifiers{}` — no modifiers enabled). If your bot implements modifier-aware logic, test those rulesets in **Local Game** spectator mode as well.

## Sample benchmark output {#sample-output}

From an 8-game 4-bot FFA run with `--shuffle --latency`:

```text
+-------------+-----------+----------------+------+----------+--------------------+----------+----------+----------+----------+----------+-------------+
| Bot         | OpenSkill | OS 95% CI      | Wins | Win Rate | Win 95% CI         | Avg Rank | Avg Kill | Survived | Avg Army | Avg Land | Avg Latency |
+-------------+-----------+----------------+------+----------+--------------------+----------+----------+----------+----------+----------+-------------+
| XiaruizeBot |     37.45 | [23.02, 51.87] |    4 |   50.00% | [ 21.52%,  78.48%] |     1.50 |     1.25 |        4 |   647.25 |    89.50 |   492.98 us |
| GcBot       |     27.48 | [13.53, 41.43] |    3 |   37.50% | [ 13.68%,  69.43%] |     2.12 |     1.12 |        3 |   254.00 |    74.75 |    40.19 us |
| KutuBot     |     23.99 | [10.38, 37.61] |    1 |   12.50% | [  2.24%,  47.09%] |     2.75 |     0.50 |        2 |   279.62 |    37.62 |   718.19 us |
| ZlyBot v2.1 |     11.65 | [-2.12, 25.43] |    0 |    0.00% | [  0.00%,  32.44%] |     3.62 |     0.00 |        0 |     0.00 |     0.00 |   207.78 us |
+-------------+-----------+----------------+------+----------+--------------------+----------+----------+----------+----------+----------+-------------+
```

## Build & full reference {#next-steps}

To compile only the CLI tool while iterating on a bot:

```bash
cmake --build build --config Release --target LocalGen-bot-simulator
```

Read the complete [Bot Simulator CLI Guide]({{< relref "docs/simulator-guide" >}}) for every flag, metric formula, and exit code (`0`–`4`).
