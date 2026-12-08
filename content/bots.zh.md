---
title: "内置 Bot 一览"
description: "浏览 LocalGen v6 全部 14 个 C++20 内置 Bot——包含 10 个默认启用的对战 Bot 与 4 个参考或实验性模块。"
layout: "bots"
---

## 清单说明 {#roster-notes}

所有内置 Bot 均以单文件 C++20 模块的形式存放在 `LocalGen-new` 的 `src/bots/` 目录下。凡被列入 `CMakeLists.txt` 中 `LOCALGEN_BOT_SOURCES` 的 Bot，都会直接编译进 `LocalGen-new` 桌面主程序与 `LocalGen-bot-simulator` 命令行模拟器。

- **最坏时间复杂度**为每半回合严格最坏情况的粗略估算，其中 `n` 为地图总格数，`k` 为多源规划器考虑的候选出发格数；在常规对局中，高阶 Bot 的实际运行速度通常远快于最坏上界。
- **命令行引号规则：** 向 `LocalGen-bot-simulator --bots` 传递包含空格的注册名（如 `"ZlyBot v2"` 或 `"ZlyBot v2.1"`）时，请务必用引号包裹。
- **未启用 / 实验性 Bot：** `DummyBot`、`XrzBot`、`LyBot` 与仍在开发中的 `ZlyBot v3-alpha.1` 保留在 `src/bots/` 中供学习参考或算法试验；如需在本地测试，将其源文件加入 `LOCALGEN_BOT_SOURCES` 重新编译即可。

## 编写你自己的 C++20 Bot {#write-your-own}

想打造更强的策略规划器，或为现有 Bot 增强变体规则适配？请阅读 [Bot 开发与 C++20 API 参考]({{< relref "docs/bot-development" >}})、查看 [内置 Bot 详解]({{< relref "docs/built-in-bots" >}})，并在 [Bot 模拟器]({{< relref "simulator" >}}) 中开展大规模评测。
