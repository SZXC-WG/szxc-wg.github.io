---
title: "Bot 模拟器命令行指南"
nav_title: "Bot 模拟器指南"
description: "详述 LocalGen-bot-simulator 全部命令行参数、Plackett-Luce OpenSkill 评分、Wilson 95% 置信区间、耗时剖析与退出码。"
doc_group: "bots"
weight: 80
---

`LocalGen-bot-simulator` 是 LocalGen v6 提供的轻量级多线程无界面命令行工具，用于在不启动 Qt 图形界面的情况下对内置 C++20 Bot 开展大规模对战评测。你也可以在 [Bot 模拟器页]({{< relref "simulator" >}}) 使用交互式命令生成器组装参数。

## 编译模拟器 {#building}

编译项目时会自动构建 `LocalGen-bot-simulator`，开发 Bot 时也可单独编译此目标：

```bash
cmake -B build -S . -G "Ninja Multi-Config" -DCMAKE_TOOLCHAIN_FILE=/path/to/qt.toolchain.cmake
cmake --build build --config Release --target LocalGen-bot-simulator
```

产物位于 `build/Release/LocalGen-bot-simulator`（Windows 为 `build/Release/LocalGen-bot-simulator.exe`，运行时请确保 `$QT_ROOT_DIR/bin` 已加入 `PATH` 以便加载 `Qt6Core.dll`）。

## 命令行选项 {#options}

```text
Usage: LocalGen-bot-simulator [options]
```

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| `--games N` | `8` | 模拟对局总数（正整数）。 |
| `--width N` | `20` | 随机地图宽度；指定 `--map` 时忽略。 |
| `--height N` | `20` | 随机地图高度；指定 `--map` 时忽略。 |
| `--map PATH` | *（无）* | 指定所有对局使用的自定义 v6 `.lgmp` 地图，取代随机生成。 |
| `--threads N` | `auto` | CPU 工作线程数（默认取硬件并发数并限制在 `[1, games]`）。 |
| `--steps N` | `1000` | 单局最大 **半回合数**；若到达上限时仍有多人存活，则当前排名第一者获胜。 |
| `--silent` | `false` | 隐藏启动横幅和单局进度日志，仅打印最终汇总表。 |
| `--shuffle` | `false` | 每局随机打乱玩家编号与出生顺序，消除席位顺序偏差。 |
| `--latency` | `false` | 以单调时钟统计每个 Bot 的平均 `requestMove()` 耗时（微秒 `us`）。 |
| `--bots A B ...` | `XiaruizeBot GcBot` | 以空格分隔的 **2 至 16 个** 已注册 Bot 名称（允许重复以进行镜像对局）。含空格的名称必须加引号（如 `"ZlyBot v2.1"`）。 |
| `--help`, `-h` | — | 输出命令行帮助信息。 |

> [!NOTE]
> 当前模拟器固定采用默认规则（`Modifiers{}`，不启用游戏变体）。

## 常用示例 {#examples}

在 `20×20` 随机地图上运行 50 局单挑，开启席位随机化与耗时统计：

```bash
./build/Release/LocalGen-bot-simulator --games 50 --shuffle --latency --bots XiaruizeBot KutuBot
```

在内置 `.lgmp` 地图上评测 4 个 Bot 的混战阵容，仅输出最终汇总表：

```bash
./build/Release/LocalGen-bot-simulator --games 40 --map res/maps/arena01.lgmp --steps 600 --shuffle --silent --bots XiaruizeBot KutuBot GcBot "ZlyBot v2.1"
```

查看当前二进制内已注册的全部 Bot 名称（故意传入一个不存在的名称即可触发列表输出）：

```bash
./build/Release/LocalGen-bot-simulator --bots __list__ GcBot
```

## 汇总表字段定义 {#metrics}

| 列名 | 含义 |
| --- | --- |
| `Bot` | 注册 Bot 名称（行按 `OpenSkill` 降序排列，其次按 `Wins` 降序）。 |
| `OpenSkill` | Plackett-Luce FFA 实力均值 `mu`（初始 `25.00`，`sigma = 25 / 3`）。评分更新严格按局号顺序确定性回放，不受多线程完成先后影响。 |
| `OS 95% CI` | 95% 高斯置信区间 `[mu - 1.96 * sigma, mu + 1.96 * sigma]`。 |
| `Wins` | 夺冠次数（含达到 `--steps` 上限时位居榜首）。 |
| `Win Rate` | 胜率百分比（`Wins / games`）。 |
| `Win 95% CI` | 胜率的 95% Wilson 得分区间。 |
| `Avg Rank` | 平均完赛名次（`1.00` 为最优）。 |
| `Avg Kill` | 场均王城击杀数。 |
| `Survived` | 终局时依然存活的对局数。 |
| `Avg Army` | 终局平均兵力。 |
| `Avg Land` | 终局平均领地格数。 |
| `Avg Latency` | *（仅开启 `--latency` 时显示）* 每次 `requestMove()` 调用的平均耗时（微秒 `us`）。 |

## 退出码 {#exit-codes}

| 退出码 | 含义 |
| :---: | --- |
| `0` | 正常完成 |
| `1` | 命令行参数无效（或指定了 `--help`） |
| `2` | `--map` 加载或校验失败（必须为合法的 v6 `.lgmp` 文件） |
| `3` | `--bots` 中包含未注册的 Bot 名称（可用列表会打印至 `stderr`） |
| `4` | 运行时仿真错误（例如地图出生点与空地不足以容纳指定玩家数） |

## 并发与镜像对局说明 {#notes}

- 单局结果会在工作线程结束时立即打印，因此未指定 `--silent` 或 `--threads 1` 时局号可能乱序输出。
- 在 `--bots` 中多次传入同一 Bot 名称可运行镜像赛，每个席位都会在汇总表中独立占一行。
- 由于多场独立对局并发执行，所有参与模拟器的 Bot 必须严格保证 **线程安全**（禁止可变 `static` 或全局状态）。
