---
title: "地图格式与关联文件"
nav_title: "地图格式与文件"
description: "详述 LocalGen v6 的 .lgmp 二进制地图结构、旧版 .lg 兼容性、generals.io 官方 .json 编码、运行时目录及规划中的文件类型。"
doc_group: "play"
weight: 50
---

本文档梳理 `src/core/map.hpp` 实现的全部地图文件格式、`LocalGen-new` 运行时资源目录，以及规划中与旧版 v5 的文件约定。

## 支持的地图格式 {#map-formats}

| 扩展名 | 格式名称 | v6 状态 | 元数据 | 支持模块 |
| :---: | --- | --- | :---: | --- |
| `.lgmp` | LocalGen v6 地图 | **当前标准** | 支持（`title`、`author`、`created`、`description`） | Local Game、地图编辑器（打开与保存）、Bot 模拟器（`--map`） |
| `.lg` | LocalGen v5 地图 | 旧版兼容 | 无 | 地图编辑器（无需旧版 `.ini` 即可直接打开或保存；转为 `.lgmp` 后即可在 v6 游玩） |
| `.json` | 官方 `generals.io` 地图 | 支持导入 | 支持（`title`、`username`、`created_at`、`description`） | 地图编辑器（打开本地文件或按名称从 `generals.io` 在线导入，保存为 `.lgmp`） |

## `.lgmp` 二进制格式规范 {#lgmp-spec}

`.lgmp` 是基于 Qt `QDataStream`（`QDataStream::Qt_6_7`、大端字节序）序列化的紧凑二进制格式：

1. **魔数（Magic Number）：** `0x4C47364D`（ASCII `"LG6M"`）。
2. **元数据字段：** `QString title`、`QString author`、`QDateTime creationDateTime`（必须有效，否则加载失败）与 `QString description`。
3. **地图尺寸：** `quint16 width`、`quint16 height`。
4. **压缩格子载荷：** 对 `ceil(width * height * 19 / 8)` 字节的原始位流执行 `qCompress` 9 级压缩（4 字节大端未压缩长度前缀 + zlib 流）得到的 `QByteArray`。

每个格子按行优先顺序（`1..height` × `1..width`）以 **LSB 优先** 位打包为 **19 位**：

| 位范围 | 位宽 | 含义 |
| --- | :---: | --- |
| `18..16` | 3 位 | `tile_type_e`（`0..7`） |
| `15` | 1 位 | `lit` 标志位（永久照明格） |
| `14..0` | 15 位 | 无符号偏移编码 `val + 16384`：`TILE_SPAWN` 存储 `spawnTeam`，其他地形存储范围 `[-16384, 16383]` 的有符号兵力 `army` |

## 官方 `.json` 地图格子编码 {#json-codes}

导入 `generals.io` `.json` 地图时，JSON 对象必须包含有效的 `width`、`height`、`map`、非空 `title` 与 ISO-8601 格式的 `created_at`（`username` 与 `description` 可选）。逗号分隔的 `map` 字符串支持以下编码：

| 编码 | 对应格子 |
| --- | --- |
| `L_<编码>` | 附加在任意编码前，开启 **永久照明（Lit）** 标记 |
| *（空字符串）* | 空白平地 |
| 整数（如 `40`、`-1`） | 指定初始兵力的 **城市（City）** |
| `g` 或 `gA`–`gZ` | **出生点（Spawn）**（无标签或 `A`–`Z` 队伍分组） |
| `m` | **山脉（Mountain）** |
| `l` | **瞭望塔（Lookout）** |
| `o` | **天文台（Observatory）** |
| `d` | **沙漠（Desert）** |
| `s` | **沼泽（Swamp）** |
| `n<army>` | 带 `<army>` 驻军的 **中立兵力（Neutral Army）** 格 |

无法识别的编码会在地图编辑器中标红为 `ERR` 并提示警告，便于在保存前修正。

## 运行时资源目录 {#runtime-dirs}

CMake 构建后会自动将以下两个目录复制到 `LocalGen-new` 可执行文件同级目录（Windows/Linux 位于 `build/Release/`，macOS 位于 `LocalGen-new.app/Contents/MacOS/`）：

| 目录 | 内容 | 运行时行为 |
| --- | --- | --- |
| `maps/` | 46 张内置 `.lgmp` 地图及用户自定义地图 | 每次打开 **Local Game** 时自动重新扫描（跳过符号链接；空标题回退为文件名，重名时追加 `(<文件名>)`）。 |
| `fonts/` | `Quicksand-Regular.ttf`、`Quicksand-Medium.ttf`、`Quicksand-Bold.ttf` | 在 `src/main.cpp` 启动时加载；缺失将弹出警告。字体遵循 SIL OFL 1.1 独立许可。 |

## 规划中与旧版文件类型 {#planned-legacy}

以下文件格式已在架构设计中预留或沿自 v5 历史记录，在 LocalGen v6（`6.0.0-dev`）中 **尚未实现**：

| 文件 / 扩展名 | 类别 | 状态说明 |
| :---: | --- | --- |
| `.lgr` | 回放 *（规划中）* | 标准回放文件，记录重演对局所需的地图/种子与操作序列。 |
| `.lgra` | 高级回放 *（规划中）* | 扩展回放格式，额外保存每回合移动队列等分析元数据。 |
| `settings.json` | 配置文件 *（规划中）* | v6 持久化用户偏好设置文件。 |
| `settings.lgsts` | 配置文件 *（旧版 v5）* | 旧版 v5 配置文件，v6 不再读取。 |
