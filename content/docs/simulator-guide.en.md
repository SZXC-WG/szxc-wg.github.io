---
title: "Bot Simulator CLI Guide"
nav_title: "Bot Simulator CLI"
description: "Complete reference for LocalGen-bot-simulator — CLI options, Plackett-Luce FFA OpenSkill ratings, Wilson 95% confidence intervals, latency profiling, and exit codes."
doc_group: "bots"
weight: 80
---

`LocalGen-bot-simulator` is LocalGen v6's multi-threaded headless CLI for benchmarking and evaluating built-in C++20 bots without launching the Qt GUI. You can also assemble commands interactively on the [Bot Simulator page]({{< relref "simulator" >}}).

## Building the simulator {#building}

`LocalGen-bot-simulator` is built automatically alongside `LocalGen-new`, or can be built on its own while iterating on bots:

```bash
cmake -B build -S . -G "Ninja Multi-Config" -DCMAKE_TOOLCHAIN_FILE=/path/to/qt.toolchain.cmake
cmake --build build --config Release --target LocalGen-bot-simulator
```

The executable is placed at `build/Release/LocalGen-bot-simulator` (`build/Release/LocalGen-bot-simulator.exe` on Windows — ensure `$QT_ROOT_DIR/bin` is in `PATH` on Windows so `Qt6Core.dll` can be loaded).

## CLI options {#options}

```text
Usage: LocalGen-bot-simulator [options]
```

| Option | Default | Description |
| --- | --- | --- |
| `--games N` | `8` | Total number of matches to simulate (positive integer). |
| `--width N` | `20` | Random map width. Ignored when `--map` is set. |
| `--height N` | `20` | Random map height. Ignored when `--map` is set. |
| `--map PATH` | *(none)* | Load a custom v6 `.lgmp` map for every match instead of generating random boards. |
| `--threads N` | `auto` | Number of CPU worker threads (defaults to hardware concurrency, clamped to `[1, games]`). |
| `--steps N` | `1000` | Maximum number of **half-turns** per match. If reached with multiple survivors, the top-ranked player wins. |
| `--silent` | `false` | Suppress startup banner and per-game logs, printing only the final summary table. |
| `--shuffle` | `false` | Randomize player index assignments on every match to eliminate spawn/seat-order bias. |
| `--latency` | `false` | Wrap each bot in a steady-clock timer and report average `requestMove()` latency in microseconds (`us`). |
| `--bots A B ...` | `XiaruizeBot GcBot` | Space-separated list of **2 to 16** registered bot names (repeats allowed for mirror matches). Quote names containing spaces (e.g., `"ZlyBot v2.1"`). |
| `--help`, `-h` | — | Print usage information. |

> [!NOTE]
> `LocalGen-bot-simulator` currently runs all matches with the default ruleset (`Modifiers{}` — no modifiers enabled).

## Practical examples {#examples}

Run 50 head-to-head matches on `20×20` random boards with shuffled seating and latency profiling:

```bash
./build/Release/LocalGen-bot-simulator --games 50 --shuffle --latency --bots XiaruizeBot KutuBot
```

Evaluate a 4-bot FFA lineup on a bundled `.lgmp` map, printing only the final summary table:

```bash
./build/Release/LocalGen-bot-simulator --games 40 --map res/maps/arena01.lgmp --steps 600 --shuffle --silent --bots XiaruizeBot KutuBot GcBot "ZlyBot v2.1"
```

List every registered bot compiled into the binary (by intentionally passing an unknown name):

```bash
./build/Release/LocalGen-bot-simulator --bots __list__ GcBot
```

## Summary table metrics {#metrics}

| Column | Meaning |
| --- | --- |
| `Bot` | Registered bot name (rows are sorted by descending `OpenSkill`, then `Wins`). |
| `OpenSkill` | Plackett-Luce FFA mean skill rating `mu` (initialized at `25.00`, `sigma = 25 / 3`). Rating updates are replayed in game-number order so final ratings remain deterministic regardless of worker thread finish order. |
| `OS 95% CI` | 95% Gaussian confidence interval `[mu - 1.96 * sigma, mu + 1.96 * sigma]`. |
| `Wins` | Number of 1st-place finishes (including leading when `--steps` is reached). |
| `Win Rate` | `Wins / games` expressed as a percentage. |
| `Win 95% CI` | 95% Wilson score confidence interval for win rate. |
| `Avg Rank` | Mean finishing position (`1.00` is best). |
| `Avg Kill` | Mean General captures per match. |
| `Survived` | Number of matches in which the bot remained alive at match end. |
| `Avg Army` | Mean army total at match end. |
| `Avg Land` | Mean tile count at match end. |
| `Avg Latency` | *(Only with `--latency`)* Mean `requestMove()` execution time in microseconds (`us`). |

## Exit codes {#exit-codes}

| Code | Meaning |
| :---: | --- |
| `0` | Success |
| `1` | Invalid CLI arguments (or `--help` requested) |
| `2` | Failed to load or validate `--map` (must be a valid v6 `.lgmp` file) |
| `3` | Unknown bot name passed to `--bots` (available bot names are printed to `stderr`) |
| `4` | Runtime simulation error (for example, map lacks enough spawn/blank tiles for the requested player count) |

## Concurrency & mirror matches {#notes}

- Per-game logs print immediately as each worker finishes, so game numbers can appear out of order unless `--silent` or `--threads 1` is passed.
- Passing the same bot name multiple times in `--bots` runs a mirror match; each seat is tracked and reported on its own row in the final table.
- Because matches run concurrently across threads, every bot tested in the simulator must be strictly **thread-safe** (no mutable `static` or global state).
