---
title: "提交信息规范"
nav_title: "提交信息规范"
description: "LocalGen v6 的 Commit 信息格式、提交类型定义、正反示例以及 Git 历史整洁规范。"
doc_group: "develop"
weight: 110
---

规范统一的提交信息能够让 **LocalGen v6** 的 Git 历史清晰易读、便于检索和代码审查。

## Commit 信息格式 {#format}

```text
<type>(<scope>): <subject>

<body>

<footer>
```

- **`type`** *（必填）* — 描述本次提交意图的类别（见下方 [提交类型](#types)）。
- **`scope`** *（可选）* — 受影响的模块或范围（如 `core`、`ui`、`vision`、`mapgen`、`modifiers`、`bots`、`simulator`、`docs`、`ci`）；无明确范围时可省略括号。
- **`subject`** *（必填）* — 简明扼要的变更摘要（不超过 **72 字符**）：
  - 使用 **英文祈使句现在时**（如 `add`、`fix`、`remove`、`simplify`，而非 `added` 或 `adding`）。
  - 除专有名词与缩写外，首字母小写。
  - 结尾不加句号。
- **`body`** *（可选）* — 解释本次改动的 **原因** 及非显而易见的实现细节，每行控制在 72 字符以内。
- **`footer`** *（可选）* — 关联 Issue 或破坏性变更说明（例如 `Closes #42`、`BREAKING CHANGE: ...`）。

## 提交类型 {#types}

| 类型 | 用途 | 示例 |
| --- | --- | --- |
| `feat` | 新增功能 | `feat(localGame): add modifier selector` |
| `upd` | 优化或改进现有功能 | `upd(vision): reveal desert tile types at any time` |
| `fix` | 修复缺陷 | `fix(vision): correct observatory vision range` |
| `refactor` | 不改变行为的代码重构 | `refactor(core): decouple Board into BasicBoard and Vision` |
| `docs` | 更新文档或注释 | `docs(readme): update macOS DMG packaging steps` |
| `style` | 纯格式、空白或 Lint 调整 | `style(ui): format headers with clang-format` |
| `chore` | 构建脚本、版本号、依赖或日常维护 | `chore: bump version to 6.0.0-dev` |
| `test` | 添加或更新测试与基准 | `test(core): verify move priority under Slippery` |
| `ci` | 持续集成或打包流程变更 | `ci: add ARM64 Windows MSVC build target` |

### 正反示例 {#examples}

- **推荐：** `feat(core): support Fading Smog modifier`
- **推荐：** `fix(mapgen): correct city state starting army`
- **不推荐：** `Adding new modifier` *（缺少类型、未使用祈使句）*
- **不推荐：** `fix stuff` *（描述过于模糊）*

## 提交历史卫生 {#hygiene}

- **保持原子化与聚焦：** 每次提交应对应一个独立、完整且可编译的逻辑变更，便于审查与单独回滚。
- **分步迭代提交：** 将大型功能或重构拆分为多个可审查的步骤，不要把无关改动混入同一提交。
- **减少噪音提交：** 轻微拼写或格式修正应合并进对应提交，避免产生无意义的零碎提交。
- **合并前 Rebase 与 Squash：** 发起或合并 PR 前，请将特性分支变基至 `master` 并压缩中间调试提交，保持主分支历史线性整洁。
