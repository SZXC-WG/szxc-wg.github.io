---
title: "Bot Development & C++20 API Reference"
nav_title: "Bot API Reference"
description: "Complete technical reference for writing, registering, optimizing, and testing single-file C++20 bots against LocalGen v6's BasicBot and BoardView APIs."
doc_group: "bots"
weight: 70
aliases:
  - /docs/bot-contributions/
---

LocalGen v6 bots are **C++20** classes compiled directly into both the desktop application (`LocalGen-new`) and the headless benchmark CLI (`LocalGen-bot-simulator`). This guide covers the full lifecycle, core data types, visibility projection rules, and engineering best practices.

## Quick start {#quick-start}

1. Copy `src/bots/template.cpp` (or inspect `src/bots/DummyBot.cpp`) to a new single file such as `src/bots/myBot.cpp`.
2. Include `"core/bot.h"` and `"core/game.hpp"`.
3. Inherit from `BasicBot`, override `init(...)` and `requestMove(...)`, and register your class with `BotRegistrar`.
4. Add `src/bots/myBot.cpp` to `LOCALGEN_BOT_SOURCES` in `CMakeLists.txt`.
5. Build in `Release` mode and evaluate with [`LocalGen-bot-simulator`]({{< relref "docs/simulator-guide" >}}).

### Minimal working bot {#minimal-working-bot}

```cpp
// Copyright (C) 2026 YourName
// SPDX-License-Identifier: GPL-3.0-or-later

#include <algorithm>
#include <array>
#include <random>

#include "core/bot.h"
#include "core/game.hpp"

class MyBot : public BasicBot {
   private:
    static constexpr std::array<Coord, 4> kDirs = {
        {{-1, 0}, {1, 0}, {0, -1}, {0, 1}}};

    index_t myId = -1;
    std::mt19937 rng{std::random_device{}()};

   public:
    void init(index_t playerId, const GameConstantsPack& constants) override {
        myId = playerId;
        (void)constants;  // Save map dimensions, playerCount, or modifiers here
    }

    void requestMove(const BoardView& boardView,
                     const std::vector<RankItem>& rank) override {
        (void)rank;
        moveQueue.clear();  // Replace any stale moves if planning per half-turn

        Coord bestSrc{-1, -1};
        army_t bestArmy = 1;
        boardView.forEachTile([&](Coord pos, const TileView& tile) {
            if (tile.occupier == myId && tile.army > bestArmy) {
                bestArmy = tile.army;
                bestSrc = pos;
            }
        });
        if (bestSrc.x == -1) return;

        auto dirs = kDirs;
        std::ranges::shuffle(dirs, rng);
        for (Coord d : dirs) {
            Coord dst = bestSrc + d;
            if (boardView.isInvalidPos(dst)) continue;
            if (isImpassableTile(boardView.tileAt(dst).type)) continue;
            moveQueue.emplace_back(MoveType::MOVE_ARMY, bestSrc, dst, false);
            return;
        }
    }
};

static BotRegistrar<MyBot> myBot_reg("MyBot");
```

> [!IMPORTANT]
> - **No required constructor arguments:** `BotRegistrar<T>` instantiates your bot via `new T()`.
> - **Use `BotRegistrar` (not the removed `REGISTER_BOT` macro):** `static BotRegistrar<MyBot> myBot_reg("MyBot");` registers your bot at startup (duplicate names overwrite earlier registrations).
> - **Isolate symbols per translation unit:** Keep each bot self-contained in one `.cpp` file and wrap helper types/functions inside your bot class or an anonymous `namespace`.

## Game loop & lifecycle {#game-loop-lifecycle}

Understanding the exact step order inside `BasicGame::step()` (`src/core/game.hpp`) prevents off-by-one turn bugs:

1. **Initialization (`BasicGame::init()`):**
   - Validates `Modifiers` and places player Generals.
   - Wires each player's `sendMessage(...)` callback.
   - Calls `init(playerId, constants)` once per player.
   - Computes initial vision.
2. **Each half-turn (`BasicGame::step()`):**
   1. On half-turn 0 (`curTurn == 0, curHalfTurnPhase == 0`), broadcasts system chat notices listing active modifiers and special tile types.
   2. Calls `step()` on each alive player to pop the next move from `moveQueue` (silently skipping illegal moves until a legal move is found or `moveQueue` is empty).
   3. Processes surrenders, sorts army moves by priority, and executes them.
   4. Ticks active surrender countdowns (50 half-turns to neutralize).
   5. If only 1 player remains alive, broadcasts `GameMessageWin`.
   6. Advances the clock (`curTurn += curHalfTurnPhase; curHalfTurnPhase ^= 1;`). When `curHalfTurnPhase == 0` (full turn completed), applies General/City `+1`, Swamp `-1`, and (every 25 full turns) map-wide `+1` excluding Deserts.
   7. Recomputes `Vision` for the updated board.
   8. Builds the sorted `ranklist()` and invokes `requestMove(boardView, rank)` for every alive player.

> [!NOTE]
> - `requestMove(...)` is invoked **once per half-turn** (at the end of `step()`), not once per full turn.
> - The very first `requestMove(...)` runs at the end of half-turn 0 before full turn 1 growth, so every General still has `army == 1` and any `MOVE_ARMY` queued then is skipped on half-turn 1. Generals reach `2` army at the end of half-turn 1, making **half-turn 2** the first legal army move.

## Core API reference {#core-api}

### Base classes & events {#base-classes}

`BasicBot` (`src/core/bot.h`) inherits publicly from `Player` (`src/core/player.hpp`):

| Member / Method | Description |
| --- | --- |
| `std::deque<Move> moveQueue` | *(protected)* Pending moves popped one legal move per half-turn by the engine. |
| `virtual void init(index_t playerId, const GameConstantsPack& constants) = 0` | Called once before the match starts. |
| `virtual void requestMove(const BoardView& boardView, const std::vector<RankItem>& rank) = 0` | Called every half-turn while your bot is alive. Push moves onto `moveQueue` here. |
| `void surrender()` | *(protected)* Clears `moveQueue` and enqueues `MoveType::SURRENDER`. |
| `void sendMessage(const std::string& text)` | Broadcasts a non-blank chat message (shown in UI chat and delivered to all players via `onText`). |
| `virtual void onGameEvent(const GameEvent& event)` | Dispatches to `onWin`, `onCapture`, `onSurrender`, and `onText` (full `turn` only). Override `onGameEvent` directly if you also need `halfTurnPhase`. |
| `onWin(turn_t, const GameMessageWin&)` | *(protected, optional)* Triggered when a player wins (`winner`). |
| `onCapture(turn_t, const GameMessageCapture&)` | *(protected, optional)* Triggered when a General is captured (`capturer`, `captured`). |
| `onSurrender(turn_t, const GameMessageSurrender&)` | *(protected, optional)* Triggered when a player surrenders (`player`). |
| `onText(turn_t, const GameMessageText&)` | *(protected, optional)* Triggered on chat or system notices (`sender == -1` for system). |

```cpp
struct GameMessageWin       { index_t winner; };
struct GameMessageCapture   { index_t capturer; index_t captured; };
struct GameMessageSurrender { index_t player; };
struct GameMessageText      { index_t sender; std::string text; };

using GameMessageData = std::variant<GameMessageWin, GameMessageCapture,
                                     GameMessageSurrender, GameMessageText>;

struct GameEvent {
    turn_t turn;               // Full-turn number
    uint8_t halfTurnPhase = 0; // 0 = first half-turn, 1 = second half-turn
    GameMessageData data;
};
```

### Fundamental types & coordinates (`src/core/utils.hpp`) {#types}

```cpp
using index_t = int32_t;   // Player IDs: 0 .. playerCount - 1, or -1 for neutral/unoccupied
using army_t  = int64_t;   // Troop counts (can be negative on special neutral tiles such as City State)
using pos_t   = int32_t;   // 1-indexed board coordinates
using turn_t  = uint32_t;  // Turn / half-turn counters
using speed_t = double;

struct Coord {
    pos_t x = 0, y = 0;    // x = row [1..height], y = column [1..width]
    auto operator<=>(const Coord&) const = default;
    constexpr Coord operator+(Coord r) const noexcept;
};
// std::hash<Coord> is specialized for std::unordered_map / std::unordered_set.
```

> [!WARNING]
> **Coordinate convention:** `Coord.x` is the **row** (`1..mapHeight`), and `Coord.y` is the **column** (`1..mapWidth`). Do not confuse `(x, y)` with screen `(col, row)`.

### Constants & modifiers (`src/core/game.hpp`, `src/core/modifiers.hpp`) {#constants-modifiers}

```cpp
struct Modifiers {
    // Vision modifiers
    bool watchtower   = false;
    bool mistyVeil    = false;
    bool crystalClear = false;
    bool fadingSmog   = false;

    // Behavioral modifiers
    bool leapfrog     = false;
    bool cityState    = false;
    bool defenseless  = false;
    bool defection    = false;
    bool slippery     = false;

    // Display modifiers
    bool silentWar    = false;
};

struct GameConstantsPack {
    pos_t mapHeight, mapWidth;
    index_t playerCount;
    Modifiers modifiers;
};
```

### `BoardView` & `TileView` (`src/core/board.hpp`, `src/core/tile.hpp`) {#board-view}

`BoardView` is an alias for `BasicBoard<TileView>`, storing a **1-indexed** grid wrapped in a 1-tile dummy border (`(height + 2) * (width + 2)`):

| Method | Description |
| --- | --- |
| `getHeight()` / `getWidth()` | Playable board dimensions (`pos_t`). |
| `stride()` | Row stride (`width + 2`) for flat indexing `x * stride() + y`. |
| `isValidPos(x, y)` / `isValidPos(Coord)` | Returns `true` iff `1 <= x <= height && 1 <= y <= width`. |
| `isInvalidPos(x, y)` / `isInvalidPos(Coord)` | Negation of `isValidPos`. |
| `tileAt(x, y)` / `tileAt(Coord)` | Returns `const TileView&` at 1-indexed `(x, y)`. |
| `forEachTile(fn)` | Iterates over valid tiles in `[1..height] × [1..width]`, invoking `fn(tile)` or `fn(coord, tile)`. |
| `tiles()` | Returns `std::span<const TileView>` over the entire padded buffer (including border padding). |

```cpp
enum tile_type_e {
    TILE_SPAWN = 0,            // Alias: TILE_GENERAL
    TILE_BLANK = 1,            // Aliases: TILE_PLAIN, TILE_NEUTRAL
    TILE_MOUNTAIN = 2,
    TILE_CITY = 3,
    TILE_SWAMP = 4,
    TILE_DESERT = 5,
    TILE_LOOKOUT = 6,
    TILE_OBSERVATORY = 7,
    TILE_OBSTACLE = 8,         // Fog projection for mountains, cities, lookouts, observatories
    TILE_CAPTURED_GENERAL = 9  // Internal board type; projected to TILE_CITY (visible) or TILE_BLANK (fog)
};

constexpr bool isImpassableTile(tile_type_e type) noexcept; // Mountain, Lookout, Observatory
constexpr bool isCityLikeTile(tile_type_e type) noexcept;   // City, General, Captured General

struct TileView {
    bool visible = false;
    index_t occupier = -1;     // -1 when neutral or not visible
    tile_type_e type = TILE_BLANK;
    army_t army = 0;           // 0 when not visible
};
```

**Visibility projection (`TileView::updateFrom`):**

- When `visible == true`: `occupier` and `army` are exact, and `TILE_CAPTURED_GENERAL` projects to `TILE_CITY`.
- When `visible == false`: `occupier == -1`, `army == 0`, and `type` projects as:
  - `TILE_SPAWN` / `TILE_CAPTURED_GENERAL` -> `TILE_BLANK`
  - `TILE_MOUNTAIN` / `TILE_CITY` / `TILE_LOOKOUT` / `TILE_OBSERVATORY` -> `TILE_OBSTACLE`
  - `TILE_SWAMP` / `TILE_DESERT` / `TILE_BLANK` -> preserved unchanged

### Moves & legality (`src/core/move.hpp`) {#moves}

```cpp
enum class MoveType {
    EMPTY = 0,
    SURRENDER = 1,
    MOVE_ARMY = 2,
};

struct Move {
    MoveType type = MoveType::EMPTY;
    Coord from, to;
    bool takeHalf = false;
};
```

A `MoveType::MOVE_ARMY` move is legal iff:

1. `from` and `to` lie inside `[1..height] × [1..width]`.
2. Manhattan distance `|from.x - to.x| + |from.y - to.y| == 1`.
3. `from` is occupied by your bot and `from.army > 1`.
4. `!isImpassableTile(to.type)` (note: `TILE_OBSTACLE` in fog is *not* marked impassable by `isImpassableTile`, because it might be a City; stepping into an unseen Mountain, Lookout, or Observatory simply fails validation and is skipped).

### Leaderboard (`RankItem`) {#leaderboard}

```cpp
struct RankItem {
    army_t army = 0;
    index_t player = -1;
    pos_t land = 0;
    int killCount = 0;
    turn_t surrLeft = static_cast<turn_t>(-1); // Active surrender countdown (half-turns), else max uint32_t
    bool alive = false;
};
```

> [!WARNING]
> `rank` is sorted in descending standing order (`killCount > 0`, `army`, later elimination, lower `player` ID) — **never index `rank[myId]` directly**; search for `item.player == myId` instead. `Silent War` is UI-only, so `rank` always contains exact `army` and `land` totals.

## Engineering best practices {#best-practices}

1. **Thread safety is mandatory:** `LocalGen-bot-simulator` runs matches concurrently across worker threads. Never store mutable `static` or global state (only `constexpr` / `const` lookup tables are safe). Keep RNGs and caches as non-static class members.
2. **Manage `moveQueue` explicitly:** Call `moveQueue.clear()` at the top of `requestMove()` if you re-plan each half-turn; otherwise stale moves accumulate in FIFO order.
3. **Pre-allocate flat buffers:** Boards reach `100×100` and matches run `1000+` half-turns. Allocate `std::vector` scratch arrays once in `init()` and index via `x * boardView.stride() + y`.
4. **Respect terrain and modifiers:** Avoid parking troops on `TILE_SWAMP`, remember `TILE_DESERT` skips the 25-turn bonus, inspect `constants.modifiers` for *Leapfrog* / *Defenseless* / *Slippery* / vision rules, handle `2–16` players, and expect neutral cities with `0` or negative army (such as `-1` under *City State*).
5. **Benchmark before opening a PR:** Profile in `Release` mode across both random boards and custom `.lgmp` maps:
   ```bash
   ./build/Release/LocalGen-bot-simulator --games 100 --shuffle --latency --bots MyBot XiaruizeBot KutuBot GcBot
   ```
   Remember to also verify modifier-aware strategies in **Local Game** spectator mode, as the CLI simulator runs with `Modifiers{}`.
