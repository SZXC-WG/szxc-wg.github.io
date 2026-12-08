---
title: "Gameplay, Rules & Controls"
nav_title: "Gameplay & Controls"
description: "Main menu, Local Game setup, half-turn army growth, combat, move priority, surrender rules, HUD panels, and mouse/keyboard shortcuts in LocalGen v6."
doc_group: "play"
weight: 20
---

This guide covers how **Local Generals.io (LocalGen v6)** plays — from match setup and exact core engine mechanics to HUD panels and keyboard/mouse controls. For special terrain vision rules and all 9 game modifiers, see [Terrain, Vision & Modifiers]({{< relref "docs/terrain-and-modifiers" >}}).

## Main menu & modes {#main-menu}

Launching `LocalGen-new` opens the main menu:

- **Local Game** — Configure and play offline matches with **2–16 players** (1 optional human player plus built-in bots, or an all-bot spectator match).
- **Create Map** — Launch the built-in [Map Creator]({{< relref "docs/map-creator" >}}) to author, edit, or import custom maps.
- **Web Game** *(planned)* — Not yet implemented in v6.
- **Load Replay** *(planned)* — Not yet implemented in v6.

> [!TIP]
> Right-click anywhere on the main menu window to open the **About** and **About Qt** dialogs.

## Setting up a Local Game {#local-game-setup}

In the **Local Game** dialog, you can configure every match parameter:

| Setting | Range / Options | Details |
| --- | --- | --- |
| **Game Speed** | `1` – `1000` | Half-turn interval is `500 / speed` ms. Speed `1` equals 2 half-turns (1 full turn) per second. |
| **Show analysis** | Checkbox | Displays the live Army/Land trend chart in the bottom-right corner. Automatically disabled when **Silent War** is enabled. |
| **Enable sounds** | *(Disabled)* | Sound effects are not yet wired up in v6. |
| **Game Map** | `Standard` or any `.lgmp` in `maps/` | `Standard` generates a balanced random board; selecting a custom map locks width and height to the file. |
| **Map Height / Width** | `1` – `100` (default `20`) | Editable only when **Standard** random map is selected. |
| **Modifiers** | 9 active checkboxes | See [Terrain, Vision & Modifiers]({{< relref "docs/terrain-and-modifiers#modifiers" >}}). |
| **Number of players** | `2` – `16` | **P1** can be `Human` or any registered bot; **P2–P16** are bots. Assigning a bot to P1 launches a full-map spectator match. |

## Core game rules {#core-rules}

### Turns & army growth {#turns-and-growth}

- The simulation advances in **half-turns**, displayed in the top-left counter as `Turn N` (first half-turn) and `Turn N.` (second half-turn). Two half-turns make one full turn.
- Every player begins with a single **General** tile holding **1** army.
- At the end of every **full turn**:
  - Every owned **General**, **City**, and **Captured General** gains `+1` army.
  - Every owned **Swamp** loses `1` army; if its army drops to `0`, it immediately reverts to neutral.
- Every **25 full turns** (`Turn 25, 50, 75, ...`), every owned tile **except Deserts** gains an extra `+1` army. Swamps that drop to `0` from attrition revert to neutral first and do not receive this bonus.

### Movement & combat {#movement-and-combat}

- Each half-turn, the engine pops and executes at most **one legal move** from each alive player's move queue (invalid queued moves are silently skipped until a legal move is found or the queue empties).
- Moves step **orthogonally** (up, down, left, or right) from an owned tile with **more than 1 army** onto a passable neighboring tile.
- A **full move** sends `army - 1` troops (leaving `1` behind). A **50% split move** (`Z`) sends `floor(army / 2)` troops.
- Stepping onto your own tile merges armies. Attacking a neutral or enemy tile subtracts the attacking troops from the defender; if the defender drops below `0`, the attacker captures the tile with the excess troops.

### Capturing generals {#capturing-generals}

- Capturing an opponent's **General** immediately eliminates that player and increments the capturer's kill count (marked by a skull icon on the leaderboard).
- All of the eliminated player's remaining tiles transfer to the capturer, with armies on non-general tiles halved and rounded up: `(army + 1) / 2` whenever `army > 1`.
- Under standard rules, the captured General becomes a **Captured General** — it produces `+1` army every full turn just like a City, while remaining disguised as a blank plain tile inside other players' fog of war.

### Move priority {#move-priority}

When multiple players issue moves on the same half-turn, the engine executes them in **descending priority**:

1. **Default priority order:**
   1. **Chase** — Attacking an enemy tile whose owner is actively moving *out* of that tile on the same half-turn (takes precedence even if the fleeing stack is on a General).
   2. **Defensive** — Moving onto one of your own tiles.
   3. **Normal** — Moving onto a neutral tile or a non-fleeing, non-general enemy tile.
   4. **General Capture** — Attacking a stationary enemy General.
2. **Tie-breakers:**
   - Larger total army on the **source tile** moves first.
   - If still tied, player index breaks ties in alternating directions between even and odd half-turns for fairness.

> [!NOTE]
> Enabling the **Slippery** modifier changes move priority to **Defensive > Normal > Chase > General Capture**, allowing defensive reinforcements and escapes to resolve ahead of chasing attacks.

### Surrender & leaderboard ranking {#surrender-and-ranking}

- Pressing `Esc` as a living human player opens a surrender confirmation dialog. Surrendering immediately eliminates you (revealing the entire map to spectate the rest of the match) and starts a **50 half-turn (25 full-turn)** countdown before your remaining tiles turn neutral (turning your surrendered General into a neutral **Captured General**).
- Leaderboard rows are sorted by:
  1. Having at least one kill (`killCount > 0`)
  2. Total army
  3. Survival / later elimination turn
  4. Lower player index

## Controls & HUD {#controls}

### Mouse & trackpad {#mouse}

| Action | Effect |
| --- | --- |
| **Left-click tile** | Select (focus) a tile; clicking outside the grid clears focus |
| **Left-click & drag** | Pan the map camera |
| **Mouse wheel** | Zoom in / out anchored at the cursor |
| **Trackpad scroll / pinch** | Pan / zoom the map smoothly |
| **Left-click Leaderboard** | Toggle between full and compact leaderboard layouts |

### Keyboard shortcuts {#shortcuts}

| Key(s) | Effect |
| --- | --- |
| <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> or Arrow keys | Queue an army move from the focused tile and advance focus |
| <kbd>Shift</kbd> + <kbd>WASD</kbd>/Arrows, or <kbd>I</kbd> <kbd>J</kbd> <kbd>K</kbd> <kbd>L</kbd> | Move tile focus **without** queuing a move |
| <kbd>Z</kbd> | Toggle **50% army split** for the next move from the focused tile (shows `50%` on passable tiles) |
| <kbd>E</kbd> | Undo the last queued move and return focus to its origin |
| <kbd>Q</kbd> | Clear the entire move queue |
| <kbd>Space</kbd> | Deselect (clear) tile focus |
| <kbd>H</kbd> | Focus your General tile |
| <kbd>G</kbd> | Center the camera on and focus your General tile |
| <kbd>C</kbd> | Fit and center the entire map in the window |
| <kbd>0</kbd> / <kbd>9</kbd> | Zoom in / zoom out |
| <kbd>Enter</kbd> | Focus the bottom-left chat box to send a message (human players only) |
| <kbd>Esc</kbd> | Open the Surrender confirmation dialog (while alive as human; closes the game window when spectating or eliminated) |

### HUD overlays {#hud}

- **Turn Counter (top-left):** Shows `Turn N` (first half-turn) and `Turn N.` (second half-turn).
- **Leaderboard (top-right):** Displays live standings, skull kill indicator (`>= 1` kill), army, and land totals; eliminated players appear darkened. Click anywhere on the panel to collapse or expand it.
- **Chat & Event Feed (bottom-left):** Broadcasts active modifiers, special tile types present on the map, captures, surrenders, victories, and player/bot messages stamped with turn numbers.
- **Analysis Chart (bottom-right, optional):** Plots smoothed per-step **Army** or **Land** curves for every player, equipped with compact mini-sliders to toggle **Army / Land** and **Linear / Log** scales.
