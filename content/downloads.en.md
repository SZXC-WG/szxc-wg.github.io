---
title: "Downloads"
description: "Download prebuilt LocalGen v6 packages for Windows, macOS, and Linux (x86_64 and ARM64), or compile from source."
layout: "downloads"
---

## Platform launch notes {#platform-notes}

- **Windows (`ZIP`)** — Extract the entire archive into a folder and run `LocalGen-new.exe`. Keep the bundled `maps/`, `fonts/`, and Qt runtime DLLs alongside the executable.
- **macOS (`DMG`)** — Open the disk image and drag `LocalGen-new.app` to Applications (or run it directly). Release DMGs are packaged via `scripts/package-macos-dmg.sh` with sanitized framework metadata and ad-hoc signing.
- **Linux (`AppImage`)** — Mark the file executable (`chmod +x LocalGen-*.AppImage`) and run it.

> [!IMPORTANT]
> **Linux AppImage users:** If the AppImage fails to launch due to a missing OpenGL runtime library, install `libopengl0`:
>
> ```bash
> sudo apt install libopengl0
> ```

## Bundled runtime folders {#runtime-folders}

Every packaged release includes two directories next to the `LocalGen-new` executable (or inside `LocalGen-new.app/Contents/MacOS/` on macOS):

- `maps/` — Contains **46 bundled `.lgmp` arenas**. Drop your own `.lgmp` maps here and reopen **Local Game** to play them without restarting.
- `fonts/` — Contains the bundled **Quicksand** fonts (`Regular`, `Medium`, `Bold`), licensed under SIL OFL 1.1.

## Current v6 development status {#status}

> [!NOTE]
> LocalGen v6 is under active development (`6.0.0-dev`). Prebuilt releases include full offline **Local Game** (with 9 active modifiers and 10 enabled bots) and the built-in **Map Creator**. **Web Game**, **Load Replay**, **Audio effects**, and the **Defection** modifier are planned and not yet enabled.
>
> Need the headless **Bot Simulator** (`LocalGen-bot-simulator`)? Follow the [Installation & Building from Source]({{< relref "docs/getting-started#build" >}}) guide to compile it directly from source.
