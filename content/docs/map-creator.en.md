---
title: "Map Creator"
nav_title: "Map Creator"
description: "Author, edit, import, and install custom LocalGen v6 maps (.lgmp, .lg, and generals.io .json) with team spawns and Lit Tiles."
doc_group: "play"
weight: 40
---

Select **Create Map** from the main menu to open LocalGen v6's built-in **Map Creator** — an interactive tile editor supporting boards up to `100×100`, all special terrains, team-labeled spawns, Lit Tiles, and direct online map importing.

## Workspace overview {#workspace}

### Top toolbar {#top-toolbar}

- **Open** — Load `.lgmp` (LocalGen v6), `.lg` (legacy v5, no `.ini` companion required), or official `generals.io` `.json` map files.
- **Save** — Export to **`.lgmp`** (recommended; stores full metadata and compressed binary tiles) or legacy `.lg` (no metadata).
- **Import** — Fetch a public map directly from `generals.io` by entering its exact map title (requires internet access).
- **W / H sliders** — Resize the map dynamically between `1` and `100` tiles per dimension (new canvases start at `10×10`).

### Left painting palette {#palette}

Press <kbd>Up</kbd> / <kbd>Down</kbd> (or click an icon) to cycle through tools. The bottom bar updates automatically with contextual hints, army strength spinners, or spawn team selectors:

| Tool | Behavior & Parameters |
| --- | --- |
| **Mountain** | Impassable barrier tile. |
| **Lookout** | Impassable vision tower (`+` cross or `5×5` when dominant). |
| **Observatory** | Impassable ray-projecting tower (7-tile ray + Observatory = 8 tiles). |
| **Desert** | Passable tile excluded from the 25-turn `+1` army bonus. |
| **Swamp** | Passable tile draining `-1` army per full turn. |
| **Spawn** | Marks candidate General starting positions; optionally assign a team group label (`A`–`Z`). |
| **City** | Neutral city with configurable strength from `-9999` to `9999`. |
| **Neutral Army** | Plain tile pre-filled with neutral troops (`-9999` to `9999`; setting `0` erases to blank plain). |
| **Light Tile** | Toggles the **Lit** flag onto any existing tile, making it permanently visible to every player. |
| **Erase** | Resets the tile back to an unlit blank plain tile. |

### Canvas controls & metadata sidebar {#canvas-controls}

- **Paint tiles:** Left-click a tile, or right-click / right-drag across multiple tiles.
- **Pan & zoom:** Left-drag to pan; use the mouse wheel or trackpad pinch/scroll to zoom; press <kbd>C</kbd> to fit and center the entire canvas.
- **Metadata sidebar (right, collapsible):** Edit **Title**, **Author**, **Created** timestamp, and **Description**. These fields are embedded in `.lgmp` files and displayed in the **Local Game** map selector.

> [!NOTE]
> When importing an official `.json` map containing unrecognized tile codes, the Map Creator flags those cells as red `ERR` tiles and displays a warning dialog so you can repair them before saving as `.lgmp`.

## Custom map spawn selection priority {#spawn-priority}

When a match starts on a custom `.lgmp` map, the engine assigns one General per player in the following strict priority order (randomly shuffling within each tier) and converts any remaining unused spawn tiles into blank plain tiles:

1. **One random spawn from each labeled team group (`A`–`Z`)**
2. **Unlabeled spawn tiles**
3. **Remaining spawns from labeled team groups (`A`–`Z`)**
4. **Empty plain tiles (`0` army)**

> [!TIP]
> To guarantee balanced symmetric starts for 2–4 players, assign distinct team group letters (`A`, `B`, `C`, `D`) to each corner's spawn candidates.

## Installing custom maps into Local Game {#installing-maps}

Save your finished map as a **`.lgmp`** file inside the `maps/` directory located next to the `LocalGen-new` executable:

- **Windows / Linux:** `<LocalGen folder>/maps/`
- **macOS:** `LocalGen-new.app/Contents/MacOS/maps/`

The **Local Game** dialog rescans `maps/` every time it opens (ignoring symlinks; empty titles fall back to filenames, and duplicate titles append `(<filename>)`), so your map appears immediately with no restart required.

For binary format details and `.json` tile codes, see [Map Formats & Associated Files]({{< relref "docs/associated-files" >}}).
