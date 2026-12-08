---
title: "About LocalGen"
description: "The story behind Local Generals.io (LocalGen), its evolution from a terminal prototype to C++20 & Qt 6, and the SZXC Work Group community."
eyebrow: "Project Overview"
---

## What is LocalGen? {#what-is-localgen}

**Local Generals.io (LocalGen)** is an independent, unofficial, open-source desktop implementation of [generals.io](https://generals.io), developed by **SZXC Work Group (SZXC-WG)**. It focuses on offline matches against built-in AI bots, custom map creation, and reproducible C++20 bot experimentation.

LocalGen v6 (`master` branch) is a ground-up cross-platform rewrite in **C++20** and **Qt 6.7+**, targeting Windows, macOS, and Linux across both `x86_64` and `ARM64` architectures.

## Evolution & branch history {#evolution}

LocalGen has grown through several major generations of UI frameworks and build systems:

| Version(s) | UI Framework | Build System | Repository / Branch | Status |
| --- | --- | --- | --- | --- |
| Legacy | Terminal | MinGW Makefiles | `Local-Generals.io` / `main` | Archived |
| v1 | Terminal | MinGW Makefiles | `LocalGen-new` (historical commits) | Unmaintained |
| v2–v4 | EGE 20.08 | MinGW Makefiles | `LocalGen-new` (historical commits) | Unmaintained |
| v5 | EGE 24.04 | CMake / Makefiles | `LocalGen-new` / `v5.0` | Security & critical bug fixes only |
| **v6** | **Qt 6.7+** | **CMake / Ninja** | `LocalGen-new` / **`master`** | **Active development (`6.0.0-dev`)** |

## What's next in v6 {#roadmap}

LocalGen v6 (`6.0.0-dev`) already delivers full offline gameplay, 9 active modifiers, 10 playable built-in bots, 46 bundled `.lgmp` maps, the Map Creator, and the headless OpenSkill Bot Simulator. The following features are planned for upcoming milestones:

- **Web Game** — LAN / online multiplayer support
- **Load Replay** — Saving and re-simulating matches (`.lgr` / `.lgra`)
- **Audio Effects** — Wiring up sound feedback in Local Game
- **Defection** — Completing the reserved 10th modifier
- **Persistent Settings** — Saving preferences to `settings.json`

## Links & governance {#links}

- **Application source:** [SZXC-WG/LocalGen-new](https://github.com/SZXC-WG/LocalGen-new) (`GPL-3.0-or-later`)
- **Documentation website:** [SZXC-WG/szxc-wg.github.io](https://github.com/SZXC-WG/szxc-wg.github.io)
- **Community & people:** [Contributors]({{< relref "contributors" >}}), [Contributing]({{< relref "contribute" >}}), and [Code of Conduct]({{< relref "docs/code-of-conduct" >}})
- **Legal notices:** [Disclaimer]({{< relref "disclaimer" >}}) and [Website License]({{< relref "website-license" >}})
