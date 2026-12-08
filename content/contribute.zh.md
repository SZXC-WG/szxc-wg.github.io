---
title: "参与贡献"
description: "反馈 Bug、创作自定义 .lgmp 地图、优化 Qt 6 界面，或为 LocalGen v6 贡献全新的 C++20 AI Bot。"
eyebrow: "加入社区"
---

LocalGen 由热爱策略游戏、地图创作与 C++ 开发的社区成员共同建设。所有新功能、新 Bot、架构重构与文档更新均面向 [`SZXC-WG/LocalGen-new`](https://github.com/SZXC-WG/LocalGen-new) 仓库的 **`master`** 分支（LocalGen v6）。

## 贡献方向 {#ways}

| 贡献类型 | 从哪里开始 |
| --- | --- |
| **反馈缺陷或提出建议** | 在 [LocalGen-new Issues](https://github.com/SZXC-WG/LocalGen-new/issues) 中使用 v6 Bug 报告模板提交议题。 |
| **开发或强化 AI Bot** | 阅读 [Bot 开发与 C++20 API 参考]({{< relref "docs/bot-development" >}})，使用 [Bot 模拟器]({{< relref "docs/simulator-guide" >}}) 跑分评测后提交 Pull Request。 |
| **创作自定义地图** | 在 [地图编辑器]({{< relref "docs/map-creator" >}}) 中设计平衡地图，填写完整元数据并保存为 `.lgmp`，提交至 `res/maps/`。 |
| **改进核心引擎或 Qt 6 界面** | 阅读 [项目架构与贡献流程]({{< relref "docs/architecture" >}}) 并配置本地 C++20 + Qt 6.7+ 构建环境。 |
| **完善双语文档** | 向 `LocalGen-new/docs/` 或本文档站仓库 [`szxc-wg.github.io`](https://github.com/SZXC-WG/szxc-wg.github.io) 提交文档改进。 |

## 提交 Pull Request 前的检查清单 {#checklist}

1. 确保 **`Debug`** 与 **`Release`** 配置下 `LocalGen-new` 与 `LocalGen-bot-simulator` 均能无错编译并正常运行。
2. 使用仓库根目录的 `.clang-format`（Google 基础风格、C++20、4 空格缩进、80 列行宽）格式化修改过的 C++ 文件。
3. 遵守 [C++ 命名与代码风格规范]({{< relref "docs/naming-method" >}})，并为新文件添加 `SPDX-License-Identifier: GPL-3.0-or-later` 许可头。
4. 按照 [提交信息规范]({{< relref "docs/commit-regulations" >}})（`<type>(<scope>): <subject>`）组织原子化提交。
5. 提交 Bot PR 时，请在描述中附上算法简介、最坏时间复杂度估算、`--shuffle --latency` 模拟器评测表，并同步更新 `src/bots/README.md`。

## 社区规范与开源协议 {#standards}

参与社区交流与协作请遵守 [行为准则]({{< relref "docs/code-of-conduct" >}})。向 `LocalGen-new` 提交的代码均遵循 **GPL-3.0-or-later** 许可协议。
