---
title: "内置 Bot 清单与提交流程"
nav_title: "内置 Bot 清单"
description: "LocalGen v6 全部 14 个 C++20 内置 Bot 目录、作者、实现与时间复杂度对比，以及新 Bot 提交要求与检查表。"
doc_group: "bots"
weight: 60
---

所有内置 Bot 均以单文件 **C++20** 源码形式存放在 `LocalGen-new/src/bots/` 目录下，直接编译进 `LocalGen-new` 桌面端与 `LocalGen-bot-simulator` 命令行模拟器。你也可以在 [内置 Bot 交互总览页]({{< relref "bots" >}}) 按状态、复杂度和关键词实时筛选。

## 内置 Bot 清单 {#directory}

默认启用的 Bot 通过 `CMakeLists.txt` 中的 `LOCALGEN_BOT_SOURCES` 编入构建。下表中的时间复杂度为每半回合严格最坏情况的粗略估算，其中 `n` 为地图总格数，`k` 为多源规划器考虑的候选出发格数；在典型棋盘上，高阶 Bot 的实际耗时通常远低于最坏上界。

| 注册名称 | 源文件 | 默认启用 | 作者 | 实现复杂度 | 最坏时间复杂度 | 算法摘要 |
| --- | --- | :---: | --- | --- | --- | --- |
| `SmartRandomBot` | `smartRandomBot.cpp` | 是 | AppOfficer / GoodCoder666 | 低 | `O(n)` | 最大兵力格贪心基准 |
| `KtqBot` | `ktqBot.cpp` | 是 | ktq1124298818 / GoodCoder666 | 低 | `O(n)` | 单焦点局部贪心 |
| `ZlyBot` | `zlyBot.cpp` | 是 | AppOfficer | 中 | `O(n)` | 单焦点 BFS 启发式 |
| `ZlyBot v2` | `zlyBot_v2.cpp` | 是 | AppOfficer | 中 | `O(n log n)` | 带记忆的加权搜索 |
| `ZlyBot v2.1` | `zlyBot_v2.1.cpp` | 是 | AppOfficer | 中 | `O(n log n)` | 双焦点攻防搜索 |
| `SzlyBot` | `szlyBot.cpp` | 是 | GoodCoder666 | 中 | `O(n)` | 地形加权 BFS 启发式 |
| `GcBot` | `gcBot.cpp` | 是 | GoodCoder666 | 中 | `O(n)` | 自适应启发式 BFS |
| `XiaruizeBot` | `xiaruizeBot.cpp` | 是 | xiaruize0911 | 高 | `O(kn^2)` | 多源战略搜索规划器 |
| `KutuBot` | `KutuBot.cpp` | 是 | pinkHC | 高 | `O(n log n)` | 统一战略目标规划器 |
| `oimbot` | `oimBot.cpp` | 是 | oimasterkafuu and contributors | 高 | `O(n^2)` | 带记忆的威胁与目标规划器 |
| `DummyBot` | `DummyBot.cpp` | 否 | AppOfficer | 低 | `O(n)` | 最小化参考示例实现 |
| `XrzBot` | `xrzBot.cpp` | 否 | xiaruize0911 | 低 | `O(n)` | 聚焦随机贪心 |
| `LyBot` | `LyBot.cpp` | 否 | pinkHC | 高 | `O(n^2)` | 多人局目标规划器 |
| `ZlyBot v3-alpha.1` | `zlyBot_v3.cpp` | 否 | AppOfficer | 高 | `O(n^2)` | 实验性可达性与路径 DP 规划器（开发中） |

> [!TIP]
> 在命令行向 `LocalGen-bot-simulator --bots` 传递包含空格的注册名（如 `"ZlyBot v2"`、`"ZlyBot v2.1"`）时，必须使用引号包裹。

## 模板与参考文件 {#templates}

- **`src/bots/template.cpp`** — 最小骨架模板，包含必需的头文件、`BasicBot` 覆写方法与 `BotRegistrar` 注册语句。
- **`src/bots/DummyBot.cpp`** — 带注释的最小可运行示例（在 `CMakeLists.txt` 中默认未启用）。若希望参考更现代的写法（显式清空 `moveQueue` 并使用 `forEachTile`），请见 [最小可运行 Bot 示例]({{< relref "docs/bot-development#minimal-working-bot" >}})。

## 提交新 Bot 的硬性要求 {#requirements}

发起 Pull Request 提交新 Bot 前，请确认满足以下全部条件：

1. **标准 C++20：** 能在 Linux/macOS/Windows 的 GCC、Clang、MSVC（含 `x86_64` 与 `ARM64`）下无错编译。
2. **单文件自包含：** 完整代码位于单个 `src/bots/<yourBot>.cpp` 中，辅助类型与函数封装在 Bot 类或匿名 `namespace` 内，避免链接符号冲突。
3. **头文件引入：** 引入 `"core/bot.h"` 与 `"core/game.hpp"`。
4. **基类接口：** 继承 `BasicBot`，不定义带必选参数的构造函数，并覆写 `init(index_t playerId, const GameConstantsPack& constants)` 与 `requestMove(const BoardView& boardView, const std::vector<RankItem>& rank)`。
5. **注册方式：** 使用 `BotRegistrar` 以唯一名称注册：
   ```cpp
   static BotRegistrar<MyBot> myBot_reg("MyBot");
   ```
6. **严格线程安全：** 严禁使用可变的 `static` 或全局变量，`LocalGen-bot-simulator` 会跨工作线程并发执行多局对战。
7. **格式与许可：** 按仓库 `.clang-format` 格式化，并在文件顶部注明 `SPDX-License-Identifier: GPL-3.0-or-later`。

## 提交检查清单 {#checklist}

1. 将源文件放入 `src/bots/`，并在 `CMakeLists.txt` 的 `LOCALGEN_BOT_SOURCES` 中登记。
2. 确保 `Debug` 与 `Release` 均编译通过，再使用 [Bot 模拟器]({{< relref "docs/simulator-guide" >}}) 带 `--shuffle --latency` 开展多地图跑分测试。
3. 在 `src/bots/README.md` 表格中补充你的 Bot 行。
4. 在 PR 说明中附上算法简介、最坏时间复杂度估算以及模拟器评测表（OpenSkill、胜率与平均 `requestMove()` 耗时）。
