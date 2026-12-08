---
title: "关于 LocalGen"
description: "了解 Local Generals.io（LocalGen）的项目定位、从终端原型到 C++20 与 Qt 6 架构的演进历程，以及 SZXC Work Group 开源社区。"
eyebrow: "项目概览"
---

## 什么是 LocalGen？ {#what-is-localgen}

**Local Generals.io（LocalGen）** 是由 **SZXC Work Group（SZXC-WG）** 维护的独立、非官方开源桌面端 [generals.io](https://generals.io) 实现，专注于离线人机对战、自定义地图创作以及可复现的 C++20 Bot 算法研发与评测。

LocalGen v6（`master` 分支）基于 **C++20** 与 **Qt 6.7+** 全新跨平台重构，原生覆盖 Windows、macOS 与 Linux 的 `x86_64` 与 `ARM64` 架构。

## 演进历程与分支策略 {#evolution}

LocalGen 历经多代界面框架与构建系统的持续迭代：

| 版本 | 界面框架 | 构建系统 | 仓库 / 分支 | 维护状态 |
| --- | --- | --- | --- | --- |
| Legacy | 终端字符界面 | MinGW Makefiles | `Local-Generals.io` / `main` | 已归档 |
| v1 | 终端字符界面 | MinGW Makefiles | `LocalGen-new`（历史提交） | 停止维护 |
| v2–v4 | EGE 20.08 | MinGW Makefiles | `LocalGen-new`（历史提交） | 停止维护 |
| v5 | EGE 24.04 | CMake / Makefiles | `LocalGen-new` / `v5.0` | 仅接收安全与严重缺陷修复 |
| **v6** | **Qt 6.7+** | **CMake / Ninja** | `LocalGen-new` / **`master`** | **活跃开发中（`6.0.0-dev`）** |

## v6 后续规划 {#roadmap}

当前 LocalGen v6（`6.0.0-dev`）已经提供完整的离线本地对战、9 项游戏变体、10 个启用内置 Bot、46 张内置 `.lgmp` 地图、可视化地图编辑器与 OpenSkill Bot 模拟器。以下功能仍在规划中：

- **Web Game** — 局域网与在线联机模式
- **Load Replay** — 对局回放录制与重放（`.lgr` / `.lgra`）
- **音效系统** — 为本地对局接入音频反馈
- **Defection** — 完善已预留的第 10 项游戏变体
- **持久化配置** — 将用户偏好保存至 `settings.json`

## 相关链接与社区治理 {#links}

- **主程序源码：** [SZXC-WG/LocalGen-new](https://github.com/SZXC-WG/LocalGen-new)（`GPL-3.0-or-later`）
- **文档站源码：** [SZXC-WG/szxc-wg.github.io](https://github.com/SZXC-WG/szxc-wg.github.io)
- **社区与成员：** [贡献者名单]({{< relref "contributors" >}})、[参与贡献]({{< relref "contribute" >}}) 与 [行为准则]({{< relref "docs/code-of-conduct" >}})
- **法律声明：** [免责声明]({{< relref "disclaimer" >}}) 与 [网站许可说明]({{< relref "website-license" >}})
