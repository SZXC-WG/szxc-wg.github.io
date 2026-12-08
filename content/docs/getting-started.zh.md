---
title: "安装与源码构建"
nav_title: "安装与构建"
description: "获取 LocalGen v6 预编译发行包，或使用 C++20、Qt 6.7+、CMake 与 Ninja 从源码编译主程序和 Bot 模拟器。"
doc_group: "start"
weight: 10
---

LocalGen v6（`master` 分支，版本号 `6.0.0-dev`）基于 **C++20** 与 **Qt 6.7+** 全新跨平台重构，支持 Windows、Linux 和 macOS 的 `x86_64` 与 `ARM64` 架构。

## 快速上手：下载预编译包 {#prebuilt}

如果仅需离线游玩或创作地图，可直接前往 [下载页]({{< relref "downloads" >}}) 或 [GitHub Releases](https://github.com/SZXC-WG/LocalGen-new/releases) 获取预编译包：

- **Windows（`ZIP`）** — 完整解压便携包后运行 `LocalGen-new.exe`，请保留同级目录中的 `maps/`、`fonts/` 与 Qt 运行时 DLL。
- **macOS（`DMG`）** — 挂载磁盘映像后直接运行 `LocalGen-new.app` 或拖入「应用程序」。
- **Linux（`AppImage`）** — 添加可执行权限（`chmod +x LocalGen-*.AppImage`）后启动。

> [!IMPORTANT]
> **Linux AppImage 用户提示：** 如果 AppImage 因缺少 OpenGL 运行时库而无法启动，请先安装 `libopengl0`：
>
> ```bash
> sudo apt install libopengl0
> ```

## 从源码构建 {#build}

从源码编译会同时构建 Qt 桌面主程序与无界面 `LocalGen-bot-simulator` 命令行评测工具。

### 环境依赖 {#prerequisites}

请确保以下工具已安装并位于系统 `PATH` 中：

- 支持 **C++20** 的编译器（GCC、Clang 或 MSVC）
- **Qt 6.7+**，需包含 `Widgets`、`Svg`、`Network` 与 **`Charts`** 模块（注意 `Charts` / `qtcharts` 为可选附加组件，安装 Qt 时必须手动勾选；上游 CI 当前使用 Qt 6.8.3）
- **CMake 3.19+**
- **Ninja 1.10+**

### 克隆、配置与编译 {#compile}

将以下命令中的 `/path/to/qt.toolchain.cmake` 替换为本机实际的 Qt 6 工具链文件路径（通常位于 `$QT_ROOT_DIR/lib/cmake/Qt6/qt.toolchain.cmake`）：

```bash
git clone https://github.com/SZXC-WG/LocalGen-new.git
cd LocalGen-new
cmake -B build -S . -G "Ninja Multi-Config" -DCMAKE_TOOLCHAIN_FILE=/path/to/qt.toolchain.cmake
cmake --build build --config Release
```

本地开发调试（启用断言、越界检查与调试符号）可同时编译 `Debug` 配置：

```bash
cmake --build build --config Debug
```

专注迭代 AI Bot 算法时，可以仅重新编译命令行模拟器以缩短编译耗时：

```bash
cmake --build build --config Release --target LocalGen-bot-simulator
```

### 构建产物与运行时目录 {#outputs}

编译完成后，会在 `build/Release/`（或 `build/Debug/`）目录生成两个可执行文件，且 CMake 会自动将 `res/maps/` 与 `res/fonts/` 拷贝至 `LocalGen-new` 可执行文件同级目录（Windows/Linux 位于 `build/Release/`，macOS 位于 `LocalGen-new.app/Contents/MacOS/`）：

| 目标名称 | 产物文件 | 用途 |
| --- | --- | --- |
| `LocalGen-new` | `LocalGen-new` / `LocalGen-new.exe` / `LocalGen-new.app` | Qt 6 桌面主程序（本地对战 + 地图编辑器） |
| `LocalGen-bot-simulator` | `LocalGen-bot-simulator` / `LocalGen-bot-simulator.exe` | 多线程无界面 Bot 对战评测命令行工具 |

## 平台打包说明 {#packaging}

- **Windows：** 直接运行 `build/Release/` 或 `build/Debug/` 下的程序时，请确保 `$QT_ROOT_DIR/bin` 已加入 `PATH`（以便加载 `Qt6Core.dll` 等运行库）。如需制作独立绿色便携包，请将 `LocalGen-new.exe`、`maps/`、`fonts/` 与 `LICENSE` 复制至发布目录，再对 `LocalGen-new.exe` 执行 `windeployqt`。
- **macOS：** 若需部署 Qt 框架、清理拷贝产生的扩展元数据、执行临时签名并封装为可在 Finder 中正常启动的 DMG 映像，请运行：

```bash
bash scripts/package-macos-dmg.sh build/Release/LocalGen-new.app LocalGen-new.dmg
```

> [!WARNING]
> 请避免直接使用 `macdeployqt ... -dmg`：在较新的 Qt 与 macOS 组合下，该命令可能在拷贝的框架中残留不合规的扩展元数据，导致生成的 DMG 内应用签名失效。

## VS Code 开发环境 {#vscode}

如果你使用 VS Code（或兼容编辑器），推荐安装 **CMake Tools** 与 **C/C++** 扩展。仓库已内置 `.vscode/settings.json`，预配置了：

- 输出至 `build/` 的 `Ninja Multi-Config` 生成器
- `C++20` 标准以及基于仓库 `.clang-format` 的保存自动格式化

## 当前 v6 功能状态 {#v6-status}

> [!NOTE]
> LocalGen v6（`6.0.0-dev`）现已完整支持离线 **Local Game**（2–16 人、9 项游戏变体、10 个启用 Bot、46 张内置地图）、**地图编辑器（Map Creator）** 与 **Bot 模拟器**。**网络/局域网联机（Web Game）**、**回放加载（Load Replay）**、**音效系统** 以及 **Defection** 变体仍在规划中，暂未开放。

准备开局？接下来请阅读 [游戏玩法、规则与操作]({{< relref "docs/local-game" >}})。
