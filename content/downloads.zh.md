---
title: "下载 LocalGen"
description: "获取适用于 Windows、macOS 与 Linux（x86_64 与 ARM64）的 LocalGen v6 预编译发行包，或从源码编译。"
layout: "downloads"
---

## 各平台启动说明 {#platform-notes}

- **Windows（`ZIP`）** — 将压缩包完整解压到同一目录后运行 `LocalGen-new.exe`。请勿将 `maps/`、`fonts/` 目录或 Qt 运行时 DLL 与主程序分离。
- **macOS（`DMG`）** — 打开磁盘映像并将 `LocalGen-new.app` 拖入「应用程序」文件夹即可运行。官方发行 DMG 通过 `scripts/package-macos-dmg.sh` 清理框架元数据并完成临时签名打包。
- **Linux（`AppImage`）** — 赋予可执行权限（`chmod +x LocalGen-*.AppImage`）后直接启动。

> [!IMPORTANT]
> **Linux AppImage 用户提示：** 如果 AppImage 因缺少 OpenGL 运行时库而无法启动，请先安装 `libopengl0`：
>
> ```bash
> sudo apt install libopengl0
> ```

## 随包附带的运行时目录 {#runtime-folders}

每个发行包都在 `LocalGen-new` 可执行文件同级目录（macOS 位于 `LocalGen-new.app/Contents/MacOS/`）附带两个资源目录：

- `maps/` — 内置 **46 张 `.lgmp` 自定义地图**。将新的 `.lgmp` 文件放入此目录后，重新打开 **Local Game** 对话框即可自动识别，无需重启程序。
- `fonts/` — 随附的 **Quicksand** 字体文件（`Regular`、`Medium`、`Bold`），遵循 SIL OFL 1.1 协议。

## 当前 v6 开发状态 {#status}

> [!NOTE]
> LocalGen v6 目前处于活跃开发阶段（`6.0.0-dev`）。预编译发行包已包含完整的离线 **Local Game**（含 9 项游戏变体与 10 个启用 Bot）及内置 **Map Creator**；**网络联机（Web Game）**、**回放加载（Load Replay）**、**音效系统** 与 **Defection** 变体仍在规划中，暂未开放。
>
> 如需使用无界面 **Bot 模拟器（`LocalGen-bot-simulator`）**，请参阅 [安装与源码构建指南]({{< relref "docs/getting-started#build" >}}) 从源码编译。
