---
title: "Frequently Asked Questions"
description: "Quick answers about installing LocalGen v6, planned features, custom maps, Qt 6 builds, and bot development."
eyebrow: "Support & FAQ"
---

## Playing & Features {#playing}

### Is LocalGen affiliated with generals.io? {#affiliation}

No. LocalGen is an independent, unofficial open-source project maintained by **SZXC Work Group** for offline play, custom map authoring, and AI/bot research. Please send all bug reports and questions to [LocalGen-new Issues](https://github.com/SZXC-WG/LocalGen-new/issues), never to official `generals.io` support. See the [Disclaimer]({{< relref "disclaimer" >}}) for full details.

### Why do Web Game, Load Replay, Sounds, or Defection show as unavailable? {#planned-features}

LocalGen v6 (`6.0.0-dev`) is a ground-up C++20 + Qt 6 rewrite. Offline **Local Game** (2–16 players, 9 active modifiers, 10 enabled bots, live analysis charts), **Map Creator**, and the headless **Bot Simulator** are fully functional. **Web Game**, **Load Replay**, **Audio effects**, and the **Defection** modifier are planned for future v6 releases.

### How do I watch an all-bot match without playing myself? {#spectator-mode}

In the **Local Game** setup dialog, change **P1** from `Human` to any registered built-in bot. The match immediately launches in full-map spectator mode, where you can adjust speed up to `1000x` and follow live Army/Land charts.

### How do I make my custom map appear in Local Game? {#custom-maps}

Save your map in `.lgmp` format into the `maps/` folder next to the `LocalGen-new` executable (or inside `LocalGen-new.app/Contents/MacOS/maps/` on macOS). The **Local Game** dialog rescans `maps/` every time it opens, so no restart is needed. Legacy `.lg` and official `.json` maps can be opened in the **Map Creator** and saved as `.lgmp`.

## Installation & Building {#installation}

### Linux AppImage fails to launch with an OpenGL error {#linux-opengl}

Install `libopengl0` on Debian/Ubuntu-based systems:

```bash
sudo apt install libopengl0
```

### CMake fails to find `Qt6::Charts` when building from source {#qt-charts}

`Qt Charts` (`qtcharts`) is an optional Qt 6 add-on module and is not selected by default in the Qt Online Installer. Make sure you install Qt 6.7+ with `Widgets`, `Svg`, `Network`, and **`Charts`** enabled.

### Why shouldn't I use `macdeployqt ... -dmg` on macOS? {#macos-dmg}

Recent Qt and macOS combinations can leave disallowed extended metadata on copied Qt frameworks, invalidating the app signature inside the resulting DMG. Use the bundled helper script instead:

```bash
bash scripts/package-macos-dmg.sh build/Release/LocalGen-new.app LocalGen-new.dmg
```

## Bots & Simulator {#bots-faq}

### Why did my bot crash or behave erratically in `LocalGen-bot-simulator`? {#bot-thread-safety}

`LocalGen-bot-simulator` executes multiple independent matches concurrently across CPU worker threads. **Never use mutable `static` or global variables** in your bot — store all per-game caches, state, and RNG instances as non-static class members.

### Why are my bot's moves on Turn 0 ignored? {#turn-zero}

The first `requestMove(...)` call occurs at the end of half-turn 0 before full turn 1 army growth, when every General still has `army == 1`. Generals reach `2` army at the end of half-turn 1, making half-turn 2 the first legal `MOVE_ARMY`. See the [Bot Development & C++20 API Reference]({{< relref "docs/bot-development#game-loop-lifecycle" >}}).

### Does `LocalGen-bot-simulator` support Game Modifiers? {#sim-modifiers}

Currently, `LocalGen-bot-simulator` runs all matches with the default `Modifiers{}` configuration (no modifiers active). To test modifier-aware bot strategies, run all-bot spectator games in the desktop **Local Game** window.
