---
title: "Contribute to LocalGen"
description: "Report bugs, design custom .lgmp maps, improve the Qt 6 interface, or submit a C++20 AI bot to LocalGen v6."
eyebrow: "Get Involved"
---

LocalGen is built in the open by strategy players, map creators, and C++ developers. All new features, bots, refactors, and documentation updates target the **`master`** branch (LocalGen v6) of [`SZXC-WG/LocalGen-new`](https://github.com/SZXC-WG/LocalGen-new).

## Ways to contribute {#ways}

| Contribution | Where to start |
| --- | --- |
| **Report a bug or suggest a feature** | Open an issue in [LocalGen-new Issues](https://github.com/SZXC-WG/LocalGen-new/issues) using the v6 bug report template. |
| **Write or upgrade an AI bot** | Follow the [Bot Development & C++20 API Reference]({{< relref "docs/bot-development" >}}), benchmark in the [Bot Simulator]({{< relref "docs/simulator-guide" >}}), and open a pull request. |
| **Design custom maps** | Build balanced arenas in the [Map Creator]({{< relref "docs/map-creator" >}}), save them as `.lgmp` files with full metadata, and submit them under `res/maps/`. |
| **Improve core engine or Qt 6 UI** | Read [Project Architecture & Contribution Workflow]({{< relref "docs/architecture" >}}) and set up a local C++20 + Qt 6.7+ build. |
| **Improve documentation** | Contribute to upstream docs in `LocalGen-new/docs/` or bilingual web guides in [`szxc-wg.github.io`](https://github.com/SZXC-WG/szxc-wg.github.io). |

## Before opening a pull request {#checklist}

1. Build and test both **`Debug`** and **`Release`** configurations (`LocalGen-new` and `LocalGen-bot-simulator`).
2. Format modified C++ files with `clang-format` using the repository's `.clang-format` (Google base style, C++20, 4-space indentation, 80-column limit).
3. Follow the [C++ Naming & Style Conventions]({{< relref "docs/naming-method" >}}) and include the `SPDX-License-Identifier: GPL-3.0-or-later` header in new source files.
4. Write clean atomic commits matching the [Commit Guidelines]({{< relref "docs/commit-regulations" >}}) (`<type>(<scope>): <subject>`).
5. For bot PRs, include an algorithm summary, worst-case per-half-turn time complexity estimate, simulator benchmark tables (`--shuffle --latency`), and an updated row in `src/bots/README.md`.

## Community standards & license {#standards}

All participants agree to uphold our [Code of Conduct]({{< relref "docs/code-of-conduct" >}}). Code contributed to `LocalGen-new` is licensed under **GPL-3.0-or-later**.
