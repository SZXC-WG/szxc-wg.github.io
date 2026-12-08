---
title: "Map Formats & Associated Files"
nav_title: "Map Formats & Files"
description: "Technical specification for .lgmp v6 binary maps, legacy .lg files, official generals.io .json tile codes, runtime directories, and planned formats."
doc_group: "play"
weight: 50
---

This reference catalogs the map file formats implemented in `src/core/map.hpp`, runtime asset directories used by `LocalGen-new`, and planned/legacy file conventions.

## Supported map formats {#map-formats}

| Extension | Format | Status in v6 | Metadata | Supported By |
| :---: | --- | --- | :---: | --- |
| `.lgmp` | LocalGen v6 Map | **Current standard** | Yes (`title`, `author`, `created`, `description`) | Local Game, Map Creator (open & save), Bot Simulator (`--map`) |
| `.lg` | LocalGen v5 Map | Legacy compatibility | No | Map Creator (open directly without a v5 `.ini` file, or save; convert to `.lgmp` to play in v6) |
| `.json` | Official `generals.io` Map | Import supported | Yes (`title`, `username`, `created_at`, `description`) | Map Creator (open local file or import by title from `generals.io`, save as `.lgmp`) |

## `.lgmp` binary format specification {#lgmp-spec}

`.lgmp` is a compact binary container serialized via Qt's `QDataStream` (`QDataStream::Qt_6_7`, big-endian byte order):

1. **Magic number:** `0x4C47364D` (ASCII `"LG6M"`).
2. **Metadata fields:** `QString title`, `QString author`, `QDateTime creationDateTime` (must be valid or loading fails), and `QString description`.
3. **Dimensions:** `quint16 width`, `quint16 height`.
4. **Compressed tile payload:** `QByteArray` compressed with `qCompress` at level `9` (4-byte big-endian uncompressed length prefix + zlib stream) over `ceil(width * height * 19 / 8)` raw bytes.

Each tile is bit-packed **LSB-first** into **19 bits** in row-major order (`1..height` × `1..width`):

| Bit Range | Width | Meaning |
| --- | :---: | --- |
| `18..16` | 3 bits | `tile_type_e` (`0..7`) |
| `15` | 1 bit | `lit` flag (permanently visible to all players) |
| `14..0` | 15 bits | Unsigned bias-encoded value `val + 16384` — stores `spawnTeam` for `TILE_SPAWN`, or signed `army` in `[-16384, 16383]` for other tiles |

## Official `.json` tile codes {#json-codes}

When loading a `generals.io` `.json` map, the JSON object must provide valid `width`, `height`, `map`, a non-empty `title`, and an ISO-8601 `created_at` timestamp (`username` and `description` are optional). The comma-separated `map` string supports:

| Token | Decoded Tile |
| --- | --- |
| `L_<token>` | Prefix on any token below to enable the **Lit** flag |
| *(empty)* | Blank plain tile |
| Integer (e.g., `40`, `-1`) | **City** with that starting army |
| `g` or `gA`–`gZ` | **Spawn** tile (unlabeled or labeled team group `A`–`Z`) |
| `m` | **Mountain** |
| `l` | **Lookout** |
| `o` | **Observatory** |
| `d` | **Desert** |
| `s` | **Swamp** |
| `n<army>` | **Neutral army** tile with `<army>` troops |

Unrecognized tile tokens are marked as red `ERR` tiles with a warning dialog inside the Map Creator so authors can inspect and fix them before saving.

## Runtime asset directories {#runtime-dirs}

CMake post-build rules copy two directories next to the `LocalGen-new` executable (directly inside `build/Release/` on Windows/Linux, or inside `LocalGen-new.app/Contents/MacOS/` on macOS):

| Directory | Contents | Runtime Behavior |
| --- | --- | --- |
| `maps/` | 46 bundled `.lgmp` arenas plus user maps | Rescanned each time **Local Game** opens (ignoring symlinks; empty titles fall back to filenames and duplicates append `(<filename>)`). |
| `fonts/` | `Quicksand-Regular.ttf`, `Quicksand-Medium.ttf`, `Quicksand-Bold.ttf` | Loaded at startup in `src/main.cpp`; missing fonts show a startup warning. Licensed separately under SIL OFL 1.1. |

## Planned & legacy file types {#planned-legacy}

The following formats are reserved in the design or retained from v5 for historical reference and are **not yet implemented** in LocalGen v6 (`6.0.0-dev`):

| File / Extension | Category | Status / Notes |
| :---: | --- | --- |
| `.lgr` | Replay *(planned)* | Standard replay storing the seed/map and move stream needed to re-simulate a match. |
| `.lgra` | Advanced Replay *(planned)* | Extended replay format recording extra per-turn telemetry such as move queues. |
| `settings.json` | Configuration *(planned)* | Persistent v6 user preferences file. |
| `settings.lgsts` | Configuration *(legacy v5)* | Legacy v5 settings file; no longer read in v6. |
