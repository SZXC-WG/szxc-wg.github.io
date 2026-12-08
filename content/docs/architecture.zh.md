---
title: "项目架构与贡献流程"
nav_title: "项目架构与流程"
description: "梳理 LocalGen v6 仓库目录结构、纯头文件 C++20 核心引擎模块、Qt 6 界面组件、分支维护策略与跨平台 CI 流程。"
doc_group: "develop"
weight: 90
---

本指南帮助贡献者快速熟悉 **LocalGen v6**（`SZXC-WG/LocalGen-new`）的代码组织，了解核心引擎、内置 Bot、Qt 6 桌面界面与跨平台 CI 的协作方式。

## 仓库目录结构 {#layout}

```text
LocalGen-new/
├── CMakeLists.txt           # CMake 构建定义（LocalGen-new + LocalGen-bot-simulator）
├── docs/                    # 玩法、Bot API、文件格式、提交与代码风格文档
├── res/                     # 图标、SVG、46 张内置 .lgmp 地图、Quicksand 字体与音效资源
├── scripts/                 # 打包脚本（如 package-macos-dmg.sh）
├── simulator/               # 无界面 CLI Bot 对战模拟器（LocalGen-bot-simulator）
└── src/
    ├── main.cpp             # 程序入口与 Quicksand 字体初始化
    ├── core/                # 纯头文件 C++20 核心游戏引擎
    ├── bots/                # 单文件 C++20 内置 Bot + template.cpp + DummyBot.cpp
    └── ui/                  # Qt 6 Widgets 与 Charts 桌面界面
```

## 纯头文件 C++20 核心引擎（`src/core/`） {#core-engine}

LocalGen v6 将核心仿真逻辑解耦为模块化的纯头文件 C++20 引擎，由桌面主程序与命令行模拟器共同复用：

| 头文件 | 职责 |
| --- | --- |
| `board.hpp` | `BasicBoard<TileT>`、1-indexed 带边界网格、`tiles()` span 访问与 `forEachTile()` 遍历（`Board` 与 `BoardView`）。 |
| `tile.hpp` | `tile_type_e`、`Tile`、`TileView`、战争迷雾投影（`TileView::updateFrom`）、`isImpassableTile()` 与 `isCityLikeTile()`。 |
| `vision.hpp` | 独立的 `Vision` 视野子系统，计算硬/柔视野缓冲、瞭望塔、天文台及全部视野类变体。 |
| `modifiers.hpp` | `Modifiers` 结构体与 `isValidModifiers()` 互斥校验。 |
| `mapgen.hpp` | 独立的随机地图生成函数 `generateMap(...)`（含 `City State` 城市放置）。 |
| `map.hpp` | 二进制 `.lgmp`（v6）、旧版 `.lg`（v5）与官方 `generals.io` `.json` 地图读写。 |
| `game.hpp` | `BasicGame` 仿真主循环（`init`、`step`、`isMoveAvailable`、`updateBoard`、移动优先级、投降倒计时与 `ranklist`）。 |
| `move.hpp` / `message.hpp` / `player.hpp` / `bot.h` / `utils.hpp` | 指令、`GameEvent` 变体消息、`Player`、`BasicBot`、`BotFactory` / `BotRegistrar` 与基础类型（`Coord`、`army_t`、`index_t`）。 |

## Qt 6 桌面界面（`src/ui/`） {#ui-modules}

- **`mainWindow/`** — 主菜单入口（`Local Game`、`Create Map`、规划中模式占位提示及右键 `About` / `About Qt`）。
- **`localGameDialog/`** — 对局速度、地图列表（每次打开自动扫描 `maps/`）、带互斥联动的变体勾选框以及 2–16 人席位配置。
- **`localGameWindow/`** — 本地对局窗口，集成 `MapWidget`、可折叠 `LeaderboardWidget`、`ChatBoxWidget` 与 `AnalysisChartWidget`（含 Army/Land 与 Linear/Log 迷你滑块）。
- **`mapCreatorWindow/`** — 交互式地图画布、工具栏、元数据侧边栏与 `generals.io` 在线导入器。
- **`utils/`** — 自定义 `GeneralsButton` 按钮、`SurrenderConfirmDialog` 及跨平台下拉弹窗兼容工具。

## 分支维护策略 {#branches}

- **`master`** — **LocalGen v6** 活跃开发主分支（`6.0.0-dev`）。所有新功能、Bot、重构与文档更新均应提交至此分支。
- **`v5.0`** — 旧版 EGE 24.04 分支，仅接受安全与严重缺陷修复。

## 持续集成与可移植性 {#ci}

面向 `master` 的 Pull Request 会自动触发以下多平台构建与扫描：

- **Linux：** `x86_64` 与 `ARM64`（GCC）
- **macOS：** `x86_64` 与 `ARM64`（Clang）
- **Windows：** `x86_64` 与 `ARM64`（MSVC）、`x86_64`（MinGW）、`x86_64`（LLVM-MinGW）
- **静态分析：** CodeQL

*（仅修改 `**.md` 或 `docs/**` 的纯文档 PR 会自动跳过完整 C++ CI 编译。）*

> [!WARNING]
> **跨平台提示：** 避免依赖特定编译器扩展，且切勿假设 `char` 默认为有符号类型——在 `ARM64` 平台上 `char` 默认为无符号，涉及二进制或有符号字节运算时请显式使用 `int8_t` / `uint8_t`。

## Pull Request 工作流 {#pr-workflow}

1. 在本地同时验证 `LocalGen-new` 与 `LocalGen-bot-simulator` 的 `Debug` 和 `Release` 构建。
2. 使用仓库 `.clang-format` 格式化所有修改过的 C++ 文件。
3. 遵守 [C++ 命名与代码风格规范]({{< relref "docs/naming-method" >}}) 与 [提交信息规范]({{< relref "docs/commit-regulations" >}})。
4. 在 PR 描述中清楚说明修改内容与原因、关联相关 Issue（如 `Closes #123`）；若涉及新增或改动 Bot，请附上模拟器评测表。
