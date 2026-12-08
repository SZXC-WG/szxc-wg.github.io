---
title: "C++ 命名与代码风格规范"
nav_title: "C++ 命名与风格"
description: "LocalGen v6 的 .clang-format 格式配置、C++20 命名约定、SPDX 许可头以及纯头文件核心引擎的 ODR 规范。"
doc_group: "develop"
weight: 100
---

**LocalGen v6** 的全部 C++ 代码均面向 **C++20** 标准，并统一使用仓库根目录的 `.clang-format` 配合 `clang-format` 进行格式化。

## 格式配置（`.clang-format`） {#formatting}

提交前请对所有修改过的 C++ 文件执行 `clang-format`（使用 VS Code 时，`.vscode/settings.json` 已开启保存自动格式化）。核心规则如下：

- **基础风格：** Google
- **语言标准：** C++20
- **缩进：** 4 空格（`UseTab: Never`）
- **行宽限制：** 80 字符
- **短 `case` 语句：** 连续对齐并允许单行书写

## 命名规则 {#naming-rules}

| 实体类别 | 命名约定 | 示例 |
| --- | --- | --- |
| **命名空间** | `snake_case` | `namespace detail`, `namespace local_generals` |
| **类与结构体** | `PascalCase` | `BasicBoard`, `BasicGame`, `GameConstantsPack`, `TileView` |
| **基础 / 核心类型别名** | `snake_case` 加 `_t` 后缀 | `index_t`, `army_t`, `pos_t`, `turn_t`, `speed_t`, `mask_t` |
| **非作用域枚举** | `snake_case` 加 `_e` 后缀 | `enum tile_type_e` |
| **作用域枚举（`enum class`）** | `PascalCase` | `enum class MoveType` |
| **枚举值** | `UPPER_SNAKE_CASE` | `TILE_CITY`, `TILE_OBSTACLE`, `MoveType::MOVE_ARMY` |
| **函数与方法** | `camelCase` | `isMoveAvailable()`, `updateHardVision()`, `forEachTile()` |
| **变量与参数** | `camelCase`（私有成员可选尾部下划线 `_`） | `playerCount`, `halfTurnPhase`, `width_`, `tiles_` |
| **常量** | `UPPER_SNAKE_CASE`（公共/头文件）或 `kPascalCase`（局部/内部 `constexpr`） | `TILE_TYPE_COUNT`, `MAGIC_6`, `kDirs`, `kConfidenceZ95` |
| **全局宏** | `UPPER_SNAKE_CASE`（优先使用 `constexpr` 替代） | `APP_VERSION_STRING` |

## 其他 C++20 编码准则 {#additional-guidelines}

- **头文件保护：** 所有头文件统一使用 `#pragma once`。
- **SPDX 许可头：** 新增源文件与头文件顶部请添加标准许可声明：
  ```cpp
  // Copyright (C) 2026 YourName
  // SPDX-License-Identifier: GPL-3.0-or-later
  ```
- **清晰命名：** 除紧凑作用域内的常见索引或坐标（`r`/`c`、`x`/`y`、`i`/`j`）外，优先使用语义明确的变量名。
- **纯头文件核心与 ODR 规范：** `src/core/*.hpp` 中的自由函数必须标记为 `inline` 或 `constexpr`（内部辅助实现放入 `namespace detail`），防止跨翻译单元触发单一定义规则（ODR）冲突。
- **Bot 翻译单元隔离：** 将 Bot 专属的辅助类型与工具函数封装在 Bot 类内部或匿名 `namespace` 中，避免 `src/bots/` 下多个 Bot 链接时发生符号冲突。
