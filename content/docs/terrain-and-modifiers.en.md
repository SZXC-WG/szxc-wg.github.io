---
title: "Terrain, Vision & Modifiers"
nav_title: "Terrain & Modifiers"
description: "Complete reference for all LocalGen v6 terrain types, fog-of-war projection, Lookout and Observatory mechanics, and all 9 playable Game Modifiers."
doc_group: "play"
weight: 30
---

LocalGen v6 decouples visibility into a dedicated `Vision` engine (`src/core/vision.hpp`) and introduces **9 playable Game Modifiers** (`src/core/modifiers.hpp`) that dramatically change scouting, combat priority, economy, and information warfare.

## Terrain & vision mechanics {#terrain}

By default, every tile you own grants hard vision over itself and its **8 surrounding tiles** (a `3×3` square).

| Tile Type | Passable | Army Growth / Special Effect | Appearance in Fog of War |
| --- | :---: | --- | --- |
| **Plain / Blank** | Yes | `+1` every 25 full turns (owned). | Plain |
| **Mountain** | No | Impassable barrier shaping choke points. | Obstacle |
| **City** | Yes | `+1` every full turn and every 25 turns (owned). Random maps spawn neutral cities at `40–49` army. | Obstacle |
| **General (Spawn)** | Yes | Starts at `1` army; `+1` every full turn and every 25 turns. Losing it eliminates you. | Plain |
| **Captured General** | Yes | Same army growth as a City while owned. | Plain |
| **Neutral Army** | Yes | Plain tile pre-populated with neutral troops in custom maps. | Plain |
| **Swamp** | Yes | Drains `-1` army every full turn; reverts to neutral when army reaches `0`. | **Swamp** (always visible type) |
| **Desert** | Yes | Does **not** receive the 25-turn army bonus. | **Desert** (always visible type) |
| **Lookout** | No | Grants orthogonal neighbors a cross (`+`) of vision. A sole adjacent player — or one dominating the runner-up (`runnerUp < largest * 66 / 100 - 1`) — gains a **`5×5` vision square**. | Obstacle |
| **Observatory** | No | Occupying an orthogonal neighbor projects a **7-tile vision ray** straight across and away from the Observatory (**8 tiles** including the Observatory tile itself). | Obstacle |
| **Lit Tile** *(flag)* | *(Any)* | Can be toggled onto any tile in custom maps. Permanently visible to **all** players. | Always visible |

### Lookout dominance formula {#lookout}

Lookouts reward controlling adjacent troop presence:

- Any player owning an orthogonally adjacent tile sees a `+` cross centered on the Lookout.
- If **only one player** is orthogonally adjacent to the Lookout — or if the player with the largest adjacent army strictly satisfies `runnerUp < largest * 66 / 100 - 1` — that player's Lookout vision expands to a full **`5×5` square** centered on the Lookout.

### Observatory ray projection {#observatory}

Occupying any of the 4 orthogonal neighbors of an Observatory fires a straight-line ray **across** the Observatory into the opposite direction for **7 tiles beyond the Observatory** (8 visible tiles total, counting the Observatory itself).

## Game Modifiers {#modifiers}

Modifiers can be freely combined in the **Local Game** dialog, subject to the vision exclusivity constraint below. At **Turn 0**, the engine automatically announces all active modifiers and special tile types present on the board in the chat/event feed.

### Vision Modifiers {#vision-modifiers}

> [!IMPORTANT]
> **Mutual exclusivity rule:** **Crystal Clear** is mutually exclusive with **Watchtower**, **Misty Veil**, and **Fading Smog**. Checking **Crystal Clear** clears the other three automatically, and checking any of those three clears **Crystal Clear**.

- **Watchtower** — Owned **Cities**, **Generals**, and **Captured Generals** project vision in a **4-step Manhattan diamond** (`|dx| + |dy| <= 4`). When combined with **Misty Veil**, owning any tile orthogonally adjacent to a City, General, or Captured General also reveals that tile.
- **Misty Veil** — Owned tiles no longer reveal their 8 neighboring tiles; you only see tiles you directly occupy (plus vision granted by Watchtower, Lookouts, Observatories, Lit Tiles, or Fading Smog).
- **Crystal Clear** — Removes fog of war entirely; the whole board is visible to every player at all times.
- **Fading Smog** — Retains **soft vision** over previously seen tiles for as long as they remain **4-connected** to your owned territory. Enemy territory cuts the connection, and another player's hard vision overrides stale soft vision. Every **25 half-turns** (`12.5` full turns), connected soft vision expands outward by 1 orthogonal step from passable tiles.

### Behavioral Modifiers {#behavioral-modifiers}

- **Leapfrog** — Capturing an enemy General relocates **your** General to that newly captured tile and converts your previous General into a **Captured General** (retaining city-like `+1/turn` growth while disguised as plain in fog).
- **City State** — Spawns a free neutral City (`-1` army — sending `1` troop captures it with `2` army, a `+1` net troop gain!) adjacent to every player's General on **Standard** random maps. Does not apply to custom `.lgmp` maps.
- **Defenseless** — Attacking an enemy General with **any** positive army (`>= 1`) captures it immediately (starting at `0` army if the garrison exceeded the incoming attack).
- **Slippery** — Reorders move execution priority to **Defensive > Normal > Chase > General Capture**, making defensive reinforcements and escapes resolve ahead of chasing attacks.
- **Defection** *(planned)* — Reserved in the UI and `Modifiers` struct (`src/core/modifiers.hpp`), not yet enabled in v6.

### Display Modifiers {#display-modifiers}

- **Silent War** — Hides the **Army** and **Land** columns in the leaderboard and disables the bottom-right **Analysis** trend chart.

> [!NOTE]
> `Silent War` is a UI display modifier only. Inside the C++20 Bot API, `rank` (`std::vector<RankItem>`) still delivers exact army and land counts to bots.
