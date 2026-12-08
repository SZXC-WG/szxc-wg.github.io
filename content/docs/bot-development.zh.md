---
title: "Bot 开发与 C++20 API 参考"
nav_title: "Bot API 参考"
description: "详述 LocalGen v6 单文件 C++20 Bot 的开发流程、引擎半回合生命周期、BasicBot / BoardView 完整 API 与线程安全最佳实践。"
doc_group: "bots"
weight: 70
aliases:
  - /docs/bot-contributions/
---

LocalGen v6 的 Bot 是直接编入 `LocalGen-new` 桌面端与 `LocalGen-bot-simulator` 无界面模拟器的 **C++20** 类。本参考文档覆盖从零编写、注册、性能优化到评测提交的全部核心接口与细节。

## 快速开始 {#quick-start}

1. 复制 `src/bots/template.cpp`（或参考 `src/bots/DummyBot.cpp`）为新文件，例如 `src/bots/myBot.cpp`。
2. 引入 `"core/bot.h"` 与 `"core/game.hpp"`。
3. 继承 `BasicBot`，覆写 `init(...)` 与 `requestMove(...)`，并使用 `BotRegistrar` 完成注册。
4. 将 `src/bots/myBot.cpp` 加入 `CMakeLists.txt` 的 `LOCALGEN_BOT_SOURCES` 列表。
5. 以 `Release` 模式编译并通过 [Bot 模拟器]({{< relref "docs/simulator-guide" >}}) 跑分评测。

### 最小可运行 Bot 示例 {#minimal-working-bot}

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
        (void)constants;  // 在此处保存地图尺寸、玩家数量或游戏变体
    }

    void requestMove(const BoardView& boardView,
                     const std::vector<RankItem>& rank) override {
        (void)rank;
        moveQueue.clear();  // 若每半回合重新规划，请先清空残留队列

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
> - **不要定义带必选参数的构造函数：** `BotRegistrar<T>` 通过 `new T()` 实例化你的 Bot。
> - **使用 `BotRegistrar`（已移除旧宏 `REGISTER_BOT`）：** `static BotRegistrar<MyBot> myBot_reg("MyBot");` 在启动时注册 Bot（重名会覆盖先前注册）。
> - **保持翻译单元符号隔离：** 每个 Bot 自包含于单个 `.cpp` 文件中，辅助类或工具函数请置于类内部或匿名 `namespace`。

## 游戏主循环与生命周期 {#game-loop-lifecycle}

掌握 `BasicGame::step()`（`src/core/game.hpp`）的精确执行顺序可以有效避免回合差一错误：

1. **初始化（`BasicGame::init()`）：**
   - 校验 `Modifiers` 合法性并放置所有玩家王城。
   - 绑定每位玩家的 `sendMessage(...)` 回调。
   - 为每位玩家调用一次 `init(playerId, constants)`。
   - 计算开局初始视野。
2. **每个半回合（`BasicGame::step()`）：**
   1. 在第 0 个半回合（`curTurn == 0, curHalfTurnPhase == 0`），广播启用变体与特殊地形的系统公告。
   2. 对每位存活玩家调用 `step()` 从 `moveQueue` 弹出下一条指令（静默跳过非法指令，直到找到合法移动或队列为空）。
   3. 处理投降请求，按优先级排序所有行军指令并逐一执行。
   4. 推进所有进行中的投降倒计时（50 个半回合后领地中立化）。
   5. 若仅剩 1 名存活玩家，广播 `GameMessageWin`。
   6. 推进时钟（`curTurn += curHalfTurnPhase; curHalfTurnPhase ^= 1;`）。当 `curHalfTurnPhase == 0`（完成整回合）时，结算王城/城市 `+1`、沼泽 `-1`，以及每 25 完整回合的除沙漠外全图 `+1`。
   7. 根据最新棋盘重新计算 `Vision`。
   8. 生成有序排行榜 `ranklist()`，并为每位存活玩家调用 `requestMove(boardView, rank)`。

> [!NOTE]
> - `requestMove(...)` 在 **每个半回合**（`step()` 末尾）调用一次，而非每完整回合一次。
> - 首次 `requestMove(...)` 发生在第 0 个半回合末尾、第 1 完整回合增兵之前，此时所有王城兵力均为 `1`，在此入队的 `MOVE_ARMY` 会在第 1 个半回合被判定非法并丢弃；王城在第 1 个半回合末尾增至 `2` 兵力，因此 **第 2 个半回合** 是首次合法行军时机。

## 核心 API 参考 {#core-api}

### 基类与事件回调 {#base-classes}

`BasicBot`（`src/core/bot.h`）公有继承自 `Player`（`src/core/player.hpp`）：

| 成员 / 方法 | 说明 |
| --- | --- |
| `std::deque<Move> moveQueue` | *（protected）* 待执行移动队列，引擎每半回合弹出 1 条合法指令。 |
| `virtual void init(index_t playerId, const GameConstantsPack& constants) = 0` | 开局前调用一次，传入本方编号与对局常量。 |
| `virtual void requestMove(const BoardView& boardView, const std::vector<RankItem>& rank) = 0` | 存活期间每半回合调用一次，在此向 `moveQueue` 推入决策。 |
| `void surrender()` | *（protected）* 清空 `moveQueue` 并入队 `MoveType::SURRENDER`。 |
| `void sendMessage(const std::string& text)` | 广播非空聊天消息（显示在局内聊天栏并通过 `onText` 分发给所有玩家）。 |
| `virtual void onGameEvent(const GameEvent& event)` | 默认分发至 `onWin`、`onCapture`、`onSurrender` 与 `onText`（仅传完整回合号 `turn`）；若需要 `halfTurnPhase` 可直接覆写本方法。 |
| `onWin(turn_t, const GameMessageWin&)` | *（protected，可选）* 玩家获胜时触发（`winner`）。 |
| `onCapture(turn_t, const GameMessageCapture&)` | *（protected，可选）* 发生王城攻陷时触发（`capturer`、`captured`）。 |
| `onSurrender(turn_t, const GameMessageSurrender&)` | *（protected，可选）* 玩家投降时触发（`player`）。 |
| `onText(turn_t, const GameMessageText&)` | *（protected，可选）* 收到玩家聊天或系统公告时触发（系统消息 `sender == -1`）。 |

```cpp
struct GameMessageWin       { index_t winner; };
struct GameMessageCapture   { index_t capturer; index_t captured; };
struct GameMessageSurrender { index_t player; };
struct GameMessageText      { index_t sender; std::string text; };

using GameMessageData = std::variant<GameMessageWin, GameMessageCapture,
                                     GameMessageSurrender, GameMessageText>;

struct GameEvent {
    turn_t turn;               // 完整回合号
    uint8_t halfTurnPhase = 0; // 0 = 前半回合，1 = 后半回合
    GameMessageData data;
};
```

### 基础类型与坐标约定（`src/core/utils.hpp`） {#types}

```cpp
using index_t = int32_t;   // 玩家 ID：0 .. playerCount - 1；-1 表示中立或无归属
using army_t  = int64_t;   // 兵力数值（在 City State 等特殊中立格上可为负数）
using pos_t   = int32_t;   // 1-indexed 棋盘坐标
using turn_t  = uint32_t;  // 回合 / 半回合计数
using speed_t = double;

struct Coord {
    pos_t x = 0, y = 0;    // x = 行号 [1..height]，y = 列号 [1..width]
    auto operator<=>(const Coord&) const = default;
    constexpr Coord operator+(Coord r) const noexcept;
};
// 已特化 std::hash<Coord>，可直接用于 std::unordered_map / std::unordered_set。
```

> [!WARNING]
> **坐标约定：** `Coord.x` 表示 **行号**（`1..mapHeight`），`Coord.y` 表示 **列号**（`1..mapWidth`），切勿与屏幕坐标 `(col, row)` 混淆。

### 对局常量与变体（`src/core/game.hpp`、`src/core/modifiers.hpp`） {#constants-modifiers}

```cpp
struct Modifiers {
    // 视野类变体
    bool watchtower   = false;
    bool mistyVeil    = false;
    bool crystalClear = false;
    bool fadingSmog   = false;

    // 规则行为类变体
    bool leapfrog     = false;
    bool cityState    = false;
    bool defenseless  = false;
    bool defection    = false;
    bool slippery     = false;

    // 界面显示类变体
    bool silentWar    = false;
};

struct GameConstantsPack {
    pos_t mapHeight, mapWidth;
    index_t playerCount;
    Modifiers modifiers;
};
```

### `BoardView` 与 `TileView`（`src/core/board.hpp`、`src/core/tile.hpp`） {#board-view}

`BoardView` 是 `BasicBoard<TileView>` 的类型别名，采用 **1-indexed** 布局并在棋盘四周带有一圈虚拟边界（总大小 `(height + 2) * (width + 2)`）：

| 方法 | 说明 |
| --- | --- |
| `getHeight()` / `getWidth()` | 有效棋盘高与宽（`pos_t`）。 |
| `stride()` | 行步长（`width + 2`），便于使用一维平铺下标 `x * stride() + y`。 |
| `isValidPos(x, y)` / `isValidPos(Coord)` | 当且仅当 `1 <= x <= height && 1 <= y <= width` 时返回 `true`。 |
| `isInvalidPos(x, y)` / `isInvalidPos(Coord)` | `isValidPos` 的逻辑取反。 |
| `tileAt(x, y)` / `tileAt(Coord)` | 返回 1-indexed 位置 `(x, y)` 处的 `const TileView&`。 |
| `forEachTile(fn)` | 遍历 `[1..height] × [1..width]` 内全部有效格，支持 `fn(tile)` 或 `fn(coord, tile)`。 |
| `tiles()` | 返回覆盖整块带边界缓冲区的 `std::span<const TileView>`。 |

```cpp
enum tile_type_e {
    TILE_SPAWN = 0,            // 别名：TILE_GENERAL
    TILE_BLANK = 1,            // 别名：TILE_PLAIN、TILE_NEUTRAL
    TILE_MOUNTAIN = 2,
    TILE_CITY = 3,
    TILE_SWAMP = 4,
    TILE_DESERT = 5,
    TILE_LOOKOUT = 6,
    TILE_OBSERVATORY = 7,
    TILE_OBSTACLE = 8,         // 山脉、城市、瞭望塔、天文台在迷雾中的统一投影
    TILE_CAPTURED_GENERAL = 9  // 内部棋盘类型；可见时投影为 TILE_CITY，迷雾中投影为 TILE_BLANK
};

constexpr bool isImpassableTile(tile_type_e type) noexcept; // Mountain, Lookout, Observatory
constexpr bool isCityLikeTile(tile_type_e type) noexcept;   // City, General, Captured General

struct TileView {
    bool visible = false;
    index_t occupier = -1;     // 中立或不可见时为 -1
    tile_type_e type = TILE_BLANK;
    army_t army = 0;           // 不可见时为 0
};
```

**视野投影规则（`TileView::updateFrom`）：**

- 当 `visible == true`：`occupier` 与 `army` 为精确值，`TILE_CAPTURED_GENERAL` 投影为 `TILE_CITY`。
- 当 `visible == false`：`occupier == -1`、`army == 0`，地形按以下规则投影：
  - `TILE_SPAWN` / `TILE_CAPTURED_GENERAL` -> `TILE_BLANK`
  - `TILE_MOUNTAIN` / `TILE_CITY` / `TILE_LOOKOUT` / `TILE_OBSERVATORY` -> `TILE_OBSTACLE`
  - `TILE_SWAMP` / `TILE_DESERT` / `TILE_BLANK` -> 原样保留

### 移动指令与合法性（`src/core/move.hpp`） {#moves}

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

一条 `MoveType::MOVE_ARMY` 合法当且仅当同时满足：

1. `from` 与 `to` 均位于 `[1..height] × [1..width]` 内。
2. 曼哈顿距离 `|from.x - to.x| + |from.y - to.y| == 1`。
3. `from` 归本方所有且 `from.army > 1`。
4. `!isImpassableTile(to.type)`（注意迷雾中的 `TILE_OBSTACLE` 未被 `isImpassableTile` 视为不可通行，因为它可能是城市；若误撞未探明的山脉/瞭望塔/天文台，引擎会校验失败并跳过该指令）。

### 排行榜（`RankItem`） {#leaderboard}

```cpp
struct RankItem {
    army_t army = 0;
    index_t player = -1;
    pos_t land = 0;
    int killCount = 0;
    turn_t surrLeft = static_cast<turn_t>(-1); // 投降倒计时（半回合），未投降时为 uint32_t 最大值
    bool alive = false;
};
```

> [!WARNING]
> `rank` 按当前排名降序排列（`killCount > 0`、总兵力、更晚淘汰、更小玩家 ID）——**切勿直接用 `rank[myId]` 索引**，请遍历匹配 `item.player == myId`。`Silent War` 仅作用于界面展示，`rank` 始终携带真实的 `army` 与 `land`。

## 工程最佳实践 {#best-practices}

1. **必须线程安全：** `LocalGen-bot-simulator` 会并发执行多场独立对局。严禁使用可变的 `static` 或全局变量（仅允许 `constexpr` / `const` 常量表），请将缓存与 RNG 作为非静态成员变量存放。
2. **显式管理 `moveQueue`：** 如果每半回合重算策略，务必先执行 `moveQueue.clear()`，避免旧指令按 FIFO 堆积。
3. **预分配平铺缓冲区：** 地图最大可达 `100×100` 且对局常超过 `1000` 半回合，建议在 `init()` 中预分配 `std::vector` 并以 `x * boardView.stride() + y` 访问。
4. **兼顾特殊地形与游戏变体：** 避免在 `TILE_SWAMP` 滞留兵力，留意 `TILE_DESERT` 无 25 回合加成，检查 `constants.modifiers` 适配 *Leapfrog* / *Defenseless* / *Slippery* 与视野变体，兼容 `2–16` 名玩家，并正确处理兵力为 `0` 或负数的中立城市（如 *City State* 的 `-1` 城市）。
5. **提交 PR 前充分跑分：** 在 `Release` 模式下覆盖随机图与自定义 `.lgmp` 地图进行评测：
   ```bash
   ./build/Release/LocalGen-bot-simulator --games 100 --shuffle --latency --bots MyBot XiaruizeBot KutuBot GcBot
   ```
   由于命令行模拟器固定以 `Modifiers{}` 运行，若实现了变体特化逻辑，也请在桌面端 **Local Game** 观战模式下进行实测。
