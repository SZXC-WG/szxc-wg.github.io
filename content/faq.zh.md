---
title: "常见问题（FAQ）"
description: "关于 LocalGen v6 安装运行、规划功能、自定义地图、Qt 6 源码构建与 Bot 开发的常见问题解答。"
eyebrow: "支持与解答"
---

## 游玩与功能 {#playing}

### LocalGen 与 generals.io 官方有关系吗？ {#affiliation}

没有。LocalGen 是由 **SZXC Work Group** 维护的独立非官方开源项目，面向离线游玩、自定义地图创作和 AI/Bot 研究。所有缺陷反馈与问题请提交至 [LocalGen-new Issues](https://github.com/SZXC-WG/LocalGen-new/issues)，请勿联系 `generals.io` 官方支持。详情请参阅 [免责声明]({{< relref "disclaimer" >}})。

### 为什么 Web Game、Load Replay、音效或 Defection 目前不可用？ {#planned-features}

LocalGen v6（`6.0.0-dev`）是基于 C++20 与 Qt 6 的全面重构版本。当前离线 **Local Game**（2–16 人、9 项游戏变体、10 个内置 Bot、实时局势分析图表）、**地图编辑器（Map Creator）** 与无界面 **Bot 模拟器** 均已完整可用；**网络联机（Web Game）**、**回放加载（Load Replay）**、**音效系统** 以及 **Defection** 变体仍在规划开发中。

### 如何观看纯 Bot 混战而不亲自操作？ {#spectator-mode}

在 **Local Game** 设置对话框中，将 **P1** 从 `Human` 改为任意已注册的内置 Bot 即可。对局会自动以全图观战模式启动，你可以随时调节高达 `1000x` 的倍速并观察兵力/领地趋势图。

### 如何让我制作的地图出现在 Local Game 列表中？ {#custom-maps}

在地图编辑器中将地图保存为 `.lgmp` 格式，并放入 `LocalGen-new` 可执行文件同级的 `maps/` 文件夹（macOS 位于 `LocalGen-new.app/Contents/MacOS/maps/`）。**Local Game** 对话框每次打开都会重新扫描 `maps/` 目录，无需重启程序。旧版 `.lg` 或官方 `.json` 地图可在地图编辑器中打开后另存为 `.lgmp`。

## 安装与构建 {#installation}

### Linux AppImage 启动时报 OpenGL 库缺失 {#linux-opengl}

在 Debian/Ubuntu 系发行版中安装 `libopengl0` 即可：

```bash
sudo apt install libopengl0
```

### 从源码编译时 CMake 提示找不到 `Qt6::Charts` {#qt-charts}

`Qt Charts`（`qtcharts`）属于 Qt 6 的可选附加组件，在 Qt 在线安装器中默认不勾选。请确保安装 Qt 6.7+ 时同时勾选 `Widgets`、`Svg`、`Network` 与 **`Charts`** 模块。

### 在 macOS 上为什么不建议直接使用 `macdeployqt ... -dmg`？ {#macos-dmg}

较新的 Qt 与 macOS 组合下，直接拷贝的框架可能残留不合规的扩展属性元数据，导致生成 DMG 内的应用签名失效。请使用仓库内置的打包脚本：

```bash
bash scripts/package-macos-dmg.sh build/Release/LocalGen-new.app LocalGen-new.dmg
```

## Bot 与模拟器 {#bots-faq}

### 为什么我的 Bot 在 `LocalGen-bot-simulator` 中崩溃或行为异常？ {#bot-thread-safety}

`LocalGen-bot-simulator` 会跨 CPU 工作线程并发执行多场独立对局。**严禁在 Bot 中使用可变的 `static` 或全局变量**——所有单局状态、缓存与随机数生成器（RNG）都应声明为非静态类成员。

### 为什么第 0 回合入队的移动指令没有生效？ {#turn-zero}

第一次 `requestMove(...)` 在第 0 个半回合末尾触发，此时尚未经历完整第 1 回合的产兵增长，王城兵力仍为 `1`，因此入队的 `MOVE_ARMY` 会在第 1 个半回合被判定非法并丢弃。王城在第 1 个半回合末尾增至 `2` 兵力，第 2 个半回合才是首次合法行军时机。详见 [Bot 开发与 C++20 API 参考]({{< relref "docs/bot-development#game-loop-lifecycle" >}})。

### `LocalGen-bot-simulator` 支持启用游戏变体（Modifiers）吗？ {#sim-modifiers}

目前 `LocalGen-bot-simulator` 固定以默认 `Modifiers{}` 规则运行（不启用任何变体）。如需测试适配游戏变体的 Bot 逻辑，请在桌面版 **Local Game** 中开启纯 Bot 观战模式进行验证。
