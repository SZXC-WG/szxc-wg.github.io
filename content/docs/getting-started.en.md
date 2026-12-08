---
title: "Installation & Building from Source"
nav_title: "Installation & Build"
description: "Install prebuilt LocalGen v6 packages or compile LocalGen-new and LocalGen-bot-simulator from source with C++20, Qt 6.7+, CMake, and Ninja."
doc_group: "start"
weight: 10
---

LocalGen v6 (`master` branch, version `6.0.0-dev`) is a cross-platform rewrite powered by **C++20** and **Qt 6.7+**, targeting Windows, Linux, and macOS on both `x86_64` and `ARM64`.

## Quick start with prebuilt packages {#prebuilt}

For playing offline matches and creating custom maps, download the latest release from the [Downloads page]({{< relref "downloads" >}}) or [GitHub Releases](https://github.com/SZXC-WG/LocalGen-new/releases):

- **Windows (`ZIP`)** — Extract the portable archive and launch `LocalGen-new.exe`. Keep `maps/`, `fonts/`, and Qt DLLs together in the extracted directory.
- **macOS (`DMG`)** — Open the disk image and run `LocalGen-new.app` (or drag it into `/Applications`).
- **Linux (`AppImage`)** — Make the file executable (`chmod +x LocalGen-*.AppImage`) and run it.

> [!IMPORTANT]
> **Linux AppImage users:** If the AppImage fails to launch due to a missing OpenGL runtime library, install `libopengl0`:
>
> ```bash
> sudo apt install libopengl0
> ```

## Building from source {#build}

Building from source produces both the Qt desktop application and the headless `LocalGen-bot-simulator` CLI tool.

### Prerequisites {#prerequisites}

Ensure the following tools are installed and available in `PATH`:

- A **C++20**-compliant compiler (GCC, Clang, or MSVC)
- **Qt 6.7+** with the `Widgets`, `Svg`, `Network`, and **`Charts`** modules (`Charts` / `qtcharts` is an optional Qt add-on component and must be selected explicitly when installing Qt; upstream CI currently builds with Qt 6.8.3)
- **CMake 3.19+**
- **Ninja 1.10+**

### Clone, configure, and compile {#compile}

Replace `/path/to/qt.toolchain.cmake` with your actual Qt 6 toolchain file (typically `$QT_ROOT_DIR/lib/cmake/Qt6/qt.toolchain.cmake`):

```bash
git clone https://github.com/SZXC-WG/LocalGen-new.git
cd LocalGen-new
cmake -B build -S . -G "Ninja Multi-Config" -DCMAKE_TOOLCHAIN_FILE=/path/to/qt.toolchain.cmake
cmake --build build --config Release
```

For local debugging (assertions, bounds checking, and debug symbols), also build the `Debug` configuration:

```bash
cmake --build build --config Debug
```

When iterating specifically on AI bots, you can rebuild only the headless CLI simulator:

```bash
cmake --build build --config Release --target LocalGen-bot-simulator
```

### Build outputs & runtime assets {#outputs}

Building writes two executables under `build/Release/` (or `build/Debug/`), and CMake automatically copies `res/maps/` and `res/fonts/` alongside `LocalGen-new` (directly in `build/Release/` on Windows/Linux, or inside `LocalGen-new.app/Contents/MacOS/` on macOS):

| Target | Output Binary | Purpose |
| --- | --- | --- |
| `LocalGen-new` | `LocalGen-new` / `LocalGen-new.exe` / `LocalGen-new.app` | Main Qt 6 desktop application (Local Game + Map Creator) |
| `LocalGen-bot-simulator` | `LocalGen-bot-simulator` / `LocalGen-bot-simulator.exe` | Multi-threaded headless CLI bot benchmark tool |

## Platform packaging notes {#packaging}

- **Windows:** When running binaries directly from `build/Release/` or `build/Debug/`, ensure `$QT_ROOT_DIR/bin` is in `PATH` so Qt DLLs (including `Qt6Core.dll`) can be loaded. To produce a standalone portable directory, copy `LocalGen-new.exe`, `maps/`, `fonts/`, and `LICENSE` into a staging folder and run `windeployqt` on `LocalGen-new.exe`.
- **macOS:** To deploy Qt frameworks, sanitize extended bundle metadata, ad-hoc sign, and build a Finder-launchable DMG, run:

```bash
bash scripts/package-macos-dmg.sh build/Release/LocalGen-new.app LocalGen-new.dmg
```

> [!WARNING]
> Avoid `macdeployqt ... -dmg` on macOS: recent Qt and macOS combinations can leave disallowed extended metadata on copied frameworks and invalidate the app signature inside the resulting DMG.

## VS Code development setup {#vscode}

If you use VS Code (or a compatible fork), install the **CMake Tools** and **C/C++** extensions. `LocalGen-new` ships with `.vscode/settings.json` preconfigured for:

- `Ninja Multi-Config` generator outputting to `build/`
- `C++20` language standard and format-on-save using the repository's `.clang-format`

## Current v6 status {#v6-status}

> [!NOTE]
> LocalGen v6 (`6.0.0-dev`) supports full offline **Local Game** (2–16 players, 9 active modifiers, 10 enabled bots, 46 bundled maps), **Map Creator**, and **Bot Simulator**. **Web Game (LAN/online)**, **Load Replay**, **Audio effects**, and the **Defection** modifier are currently planned and not yet enabled in v6.

Ready to jump in? Continue to [Gameplay, Rules & Controls]({{< relref "docs/local-game" >}}).
