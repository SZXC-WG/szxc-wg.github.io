# LocalGen Project Website

The official documentation, downloads hub, interactive vision-modifier sandbox, built-in bot directory, and simulator CLI builder for **Local Generals.io (LocalGen v6)** — built from scratch with **Hugo** and deployed to [GitHub Pages](https://szxc-wg.github.io/) via **GitHub Actions**.

All English and Simplified Chinese guides are verified against [`SZXC-WG/LocalGen-new`](https://github.com/SZXC-WG/LocalGen-new) commit `d0af643` (`6.0.0-dev`, C++20 & Qt 6.7+).

## Local Preview

Install **Hugo Extended 0.165.0** (matching `.github/workflows/hugo.yaml`):

```sh
hugo server
```

Open the printed local URL. The English site is served at `/` and the Simplified Chinese site at `/zh/`.

## Build & Validation

```sh
hugo build --gc --minify --panicOnWarning --printI18nWarnings --printPathWarnings
python scripts/check_site.py public
```

`public/` is build output and should not be committed. `scripts/check_site.py` uses only the Python standard library and verifies local links, HTML anchors, local assets (including CSS font URLs and manifest icons), duplicate IDs, document language, and reciprocal English/Chinese alternate links.

## Project Structure

| Location | Purpose |
| --- | --- |
| `config/_default/` | Hugo config (`hugo.toml`) and EN/ZH navigation menus (`menus.en.toml`, `menus.zh.toml`) |
| `content/` | Bilingual landing and hub pages (`downloads`, `releases`, `bots`, `simulator`, `about`, `contribute`, `contributors`, `faq`, `disclaimer`, `website-license`) |
| `content/docs/` | 12 bilingual LocalGen v6 guides (`.en.md` and `.zh.md` pairs) across `start`, `play`, `bots`, and `develop` groups |
| `layouts/` | Custom Hugo templates, partials, Goldmark render hooks (GitHub alerts, heading anchors, code copy blocks, scrollable tables), and per-language `index.json` search indices |
| `assets/css/main.css` | Light/dark LocalGen teal theme, Chroma syntax highlighting, responsive 3-column docs layout, and interactive component styles |
| `assets/js/site.js` | Theme toggle, `Ctrl+K` instant search modal, homepage vision-modifier sandbox, bot roster filter, simulator CLI command builder, scrollspy TOC, and code copy |
| `i18n/` | English (`en.toml`) and Simplified Chinese (`zh.toml`) interface strings |
| `data/` | `project.json`, `releases.json`, `contributors.json`, `bots.json`, and `modifiers.json` snapshots |
| `static/` | Teal crown SVG/PNG icons, webmanifest, `.nojekyll`, and self-hosted Quicksand, Inter, and JetBrains Mono fonts (`SIL OFL 1.1`) |

## Writing Documentation

Create matching `.en.md` and `.zh.md` files under `content/docs/` with front matter:

```yaml
---
title: "Your Guide Title"
nav_title: "Short Sidebar Label"
description: "Concise summary of what this guide covers."
doc_group: play
weight: 35
---
```

Valid `doc_group` values:

- `start` — Getting Started
- `play` — Gameplay & Maps
- `bots` — Bots & Simulator
- `develop` — Contributing & Style

Keep `weight` increasing across groups so sidebar order and previous/next pagination stay consistent. Use Hugo `relref` for internal links and explicit `{#anchor}` IDs on headings that are linked from other pages. GitHub-style alerts (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`) render automatically as styled callouts.

## Refreshing GitHub Metadata

Normal builds use committed JSON snapshots and make no network calls. To refresh GitHub releases and contributors:

```sh
python scripts/sync_localgen.py
```

Set `GITHUB_TOKEN` or `GH_TOKEN` for authenticated GitHub API requests. `.github/workflows/sync-localgen-data.yaml` runs weekly on Mondays at 03:00 UTC and deploys automatically when metadata changes.

## Licensing

This website repository does not currently declare a repository-wide license. The LocalGen application source is licensed under **GPL-3.0-or-later**, and the bundled **Quicksand**, **Inter**, and **JetBrains Mono** fonts are licensed separately under **SIL Open Font License 1.1** (`static/fonts/OFL*.txt`).
