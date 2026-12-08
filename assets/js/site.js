(() => {
  "use strict";

  const root = document.documentElement;
  const isZh = (root.lang || "").toLowerCase().startsWith("zh");

  /* ------------------------------------------------------------------------
     1. Theme Toggle
     ------------------------------------------------------------------------ */
  const themeBtn = document.querySelector("[data-theme-toggle]");
  const updateThemeAria = () => {
    if (!themeBtn) return;
    const isDark = root.getAttribute("data-theme") === "dark";
    const label = isDark
      ? themeBtn.getAttribute("data-label-dark")
      : themeBtn.getAttribute("data-label-light");
    if (label) {
      themeBtn.setAttribute("aria-label", label);
      themeBtn.setAttribute("title", label);
    }
  };
  if (themeBtn) {
    updateThemeAria();
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("localgen-theme", next);
      } catch (_) {}
      updateThemeAria();
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer & Docs Sidebar Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const mobileDrawer = document.querySelector("[data-mobile-drawer]");
  if (menuToggle && mobileDrawer) {
    const closeMenu = () => {
      mobileDrawer.setAttribute("data-open", "false");
      menuToggle.setAttribute("aria-expanded", "false");
    };
    menuToggle.addEventListener("click", () => {
      const open = mobileDrawer.getAttribute("data-open") === "true";
      mobileDrawer.setAttribute("data-open", String(!open));
      menuToggle.setAttribute("aria-expanded", String(!open));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileDrawer.getAttribute("data-open") === "true") {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  const docsToggle = document.querySelector("[data-docs-toggle]");
  const docsSidebar = document.querySelector("[data-docs-sidebar]");
  if (docsToggle && docsSidebar) {
    docsToggle.addEventListener("click", () => {
      const open = docsSidebar.getAttribute("data-open") === "true";
      docsSidebar.setAttribute("data-open", String(!open));
      docsToggle.setAttribute("aria-expanded", String(!open));
    });
  }

  /* ------------------------------------------------------------------------
     3. Code Block Copy Buttons
     ------------------------------------------------------------------------ */
  const copyLabel = document.body.getAttribute("data-copy-label") || "Copy";
  const copiedLabel = document.body.getAttribute("data-copied-label") || "Copied";

  const copyText = async (text, button) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    const prev = button.textContent;
    button.textContent = copiedLabel;
    button.classList.add("is-copied");
    window.setTimeout(() => {
      button.textContent = prev || copyLabel;
      button.classList.remove("is-copied");
    }, 1500);
  };

  document.querySelectorAll("[data-copy-code]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const block = btn.closest(".code-block");
      const code = block ? block.querySelector("pre code, pre") : null;
      if (code) copyText(code.textContent || "", btn);
    });
  });

  /* ------------------------------------------------------------------------
     4. TOC Active Heading Scrollspy
     ------------------------------------------------------------------------ */
  const tocLinks = Array.from(document.querySelectorAll(".docs-toc a[href^='#']"));
  if (tocLinks.length > 0 && "IntersectionObserver" in window) {
    const map = new Map();
    tocLinks.forEach((link) => {
      const id = decodeURIComponent(link.getAttribute("href").slice(1));
      const el = document.getElementById(id);
      if (el) map.set(el, link);
    });

    let activeLink = tocLinks[0];
    const setActive = (link) => {
      if (!link || link === activeLink) return;
      if (activeLink) activeLink.classList.remove("is-active");
      activeLink = link;
      activeLink.classList.add("is-active");
    };
    activeLink.classList.add("is-active");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(map.get(entry.target));
            break;
          }
        }
      },
      { rootMargin: "-84px 0px -70% 0px", threshold: 0 }
    );
    map.forEach((_, heading) => observer.observe(heading));
  }

  /* ------------------------------------------------------------------------
     5. Instant Search Modal (Ctrl+K / /)
     ------------------------------------------------------------------------ */
  const searchModal = document.querySelector("[data-search-modal]");
  const searchInput = document.querySelector("[data-search-input]");
  const searchResults = document.querySelector("[data-search-results]");
  const searchTriggers = document.querySelectorAll("[data-search-open]");
  const searchCloseBtns = document.querySelectorAll("[data-search-close]");

  if (searchModal && searchInput && searchResults) {
    const indexUrl = searchModal.getAttribute("data-search-index");
    const emptyText = searchModal.getAttribute("data-empty-text") || "Type to search...";
    const noResultsText = searchModal.getAttribute("data-no-results-text") || "No results.";
    let searchDocs = null;
    let selectedIdx = -1;

    const loadIndex = async () => {
      if (searchDocs !== null || !indexUrl) return;
      try {
        const res = await fetch(indexUrl);
        if (res.ok) searchDocs = await res.json();
        else searchDocs = [];
      } catch (_) {
        searchDocs = [];
      }
    };

    const renderResults = (query) => {
      const q = query.trim().toLowerCase();
      selectedIdx = -1;
      if (!q) {
        searchResults.innerHTML = `<div class="search-status">${emptyText}</div>`;
        return;
      }
      if (!searchDocs) {
        searchResults.innerHTML = `<div class="search-status">...</div>`;
        return;
      }
      const tokens = q.split(/\s+/).filter(Boolean);
      const scored = [];
      for (const doc of searchDocs) {
        const title = (doc.title || "").toLowerCase();
        const desc = (doc.description || "").toLowerCase();
        const body = (doc.content || "").toLowerCase();
        const section = (doc.section || "").toLowerCase();
        let score = 0;
        let matchedAll = true;
        for (const t of tokens) {
          let hit = false;
          if (title.includes(t)) { score += 12; hit = true; }
          if (desc.includes(t)) { score += 6; hit = true; }
          if (section.includes(t)) { score += 4; hit = true; }
          if (body.includes(t)) { score += 2; hit = true; }
          if (!hit) { matchedAll = false; break; }
        }
        if (matchedAll && score > 0) {
          scored.push({ doc, score });
        }
      }
      scored.sort((a, b) => b.score - a.score);
      const top = scored.slice(0, 12);
      if (top.length === 0) {
        searchResults.innerHTML = `<div class="search-status">${noResultsText}</div>`;
        return;
      }
      searchResults.innerHTML = "";
      top.forEach(({ doc }, idx) => {
        const a = document.createElement("a");
        a.className = "search-result-item" + (idx === 0 ? " is-selected" : "");
        a.href = doc.url;
        const topRow = document.createElement("div");
        topRow.className = "search-result-top";
        const tSpan = document.createElement("span");
        tSpan.className = "search-result-title";
        tSpan.textContent = doc.title;
        const sSpan = document.createElement("span");
        sSpan.className = "search-result-section";
        sSpan.textContent = doc.section || "Guide";
        topRow.append(tSpan, sSpan);
        const snip = document.createElement("div");
        snip.className = "search-result-snippet";
        snip.textContent = doc.description || (doc.content || "").slice(0, 140);
        a.append(topRow, snip);
        searchResults.appendChild(a);
      });
      selectedIdx = 0;
    };

    const openSearch = async () => {
      searchModal.setAttribute("data-open", "true");
      document.body.style.overflow = "hidden";
      searchInput.focus();
      await loadIndex();
      renderResults(searchInput.value);
    };

    const closeSearch = () => {
      searchModal.setAttribute("data-open", "false");
      document.body.style.overflow = "";
    };

    searchTriggers.forEach((btn) => btn.addEventListener("click", openSearch));
    searchCloseBtns.forEach((btn) => btn.addEventListener("click", closeSearch));
    searchModal.addEventListener("click", (e) => {
      if (e.target === searchModal) closeSearch();
    });

    searchInput.addEventListener("input", () => renderResults(searchInput.value));
    searchInput.addEventListener("keydown", (e) => {
      const items = searchResults.querySelectorAll(".search-result-item");
      if (e.key === "ArrowDown" && items.length > 0) {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % items.length;
        items.forEach((el, i) => el.classList.toggle("is-selected", i === selectedIdx));
        items[selectedIdx].scrollIntoView({ block: "nearest" });
      } else if (e.key === "ArrowUp" && items.length > 0) {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + items.length) % items.length;
        items.forEach((el, i) => el.classList.toggle("is-selected", i === selectedIdx));
        items[selectedIdx].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter" && selectedIdx >= 0 && items[selectedIdx]) {
        e.preventDefault();
        window.location.href = items[selectedIdx].href;
      }
    });

    document.addEventListener("keydown", (e) => {
      const isOpen = searchModal.getAttribute("data-open") === "true";
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        isOpen ? closeSearch() : openSearch();
      } else if (
        e.key === "/" &&
        !isOpen &&
        !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")
      ) {
        e.preventDefault();
        openSearch();
      } else if (e.key === "Escape" && isOpen) {
        closeSearch();
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Homepage Interactive LocalGen v6 Vision Modifier Sandbox
     ------------------------------------------------------------------------ */
  const sandbox = document.querySelector("[data-vision-sandbox]");
  if (sandbox) {
    const gridEl = sandbox.querySelector("[data-tactical-grid]");
    const hintEl = sandbox.querySelector("[data-board-hint]");
    const countEl = sandbox.querySelector("[data-visible-count]");
    const modeBtns = sandbox.querySelectorAll("[data-board-mode]");

    const ICONS = {
      crown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18v-3l-1-7 5 3 4-6 4 6 5-3-1 7v3z"/><path d="M4 15h16"/></svg>`,
      city: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10l4-3 4 3v10"/><path d="M12 20V6l4-2 4 2v14"/><path d="M2 20h20"/></svg>`,
      mountain: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19l6-11 4 7 3-4 5 8z"/></svg>`,
      obstacle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19l5-10 4 6 3-4 4 8z"/><path d="M2 19h20"/></svg>`,
      swamp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 10h16M6 14h12M9 18h6"/></svg>`,
      desert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 17c4-3 8-3 12 0s6 3 8 1M2 12c5-2 9-2 13 1"/></svg>`,
      lookout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l6 4H6l6-4z"/><path d="M8 7l-2 14M16 7l2 14M7 14h10"/></svg>`,
      observatory: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19a7 7 0 0 1 14 0"/><path d="M14 10l5-5"/><path d="M3 19h18"/></svg>`
    };

    // Curated 9x9 tactical board showcasing LocalGen v6 tiles & vision mechanics
    const N = 9;
    const makeTile = (r, c) => ({ r, c, type: "plain", owner: -1, army: 0, lit: false });
    const board = Array.from({ length: N }, (_, r) =>
      Array.from({ length: N }, (_, c) => makeTile(r, c))
    );

    const set = (r, c, patch) => Object.assign(board[r][c], patch);

    // P1 (You — Teal)
    set(1, 1, { type: "general", owner: 0, army: 48 });
    set(1, 2, { type: "plain", owner: 0, army: 3 });
    set(2, 1, { type: "plain", owner: 0, army: 2 });
    set(2, 2, { type: "city", owner: 0, army: 31 });
    set(2, 3, { type: "plain", owner: 0, army: 19 });
    set(3, 3, { type: "plain", owner: 0, army: 12 });

    // Terrain features
    set(0, 4, { type: "mountain" });
    set(1, 4, { type: "mountain" });
    set(3, 1, { type: "swamp", army: 0 });
    set(4, 1, { type: "swamp", army: 0 });
    set(1, 6, { type: "desert", army: 0 });
    set(2, 6, { type: "desert", army: 0 });
    set(3, 4, { type: "lookout" });
    set(5, 3, { type: "observatory" });
    set(4, 5, { type: "city", army: 42 });
    set(0, 7, { type: "city", army: 45, lit: true });
    set(5, 5, { type: "mountain" });
    set(6, 2, { type: "mountain" });
    set(6, 4, { type: "swamp" });

    // P2 (Bot — Crimson)
    set(7, 7, { type: "general", owner: 1, army: 44 });
    set(7, 6, { type: "plain", owner: 1, army: 14 });
    set(6, 7, { type: "plain", owner: 1, army: 8 });
    set(6, 6, { type: "city", owner: 1, army: 26 });
    set(5, 6, { type: "plain", owner: 1, army: 17 });
    set(5, 7, { type: "plain", owner: 1, army: 4 });
    set(7, 5, { type: "plain", owner: 1, army: 6 });

    const MODE_DESC = isZh
      ? {
          standard: "标准规则：己方每格提供 3×3 视野；邻接瞭望塔（Lookout）获得 5×5 视野；沼泽与沙漠在迷雾中始终显露地形。",
          watchtower: "Watchtower：己方王城与城市提供曼哈顿距离 4 格的菱形视野，大幅扩展战略侦察范围。",
          misty: "Misty Veil：己方领地不再照亮周围 8 格，仅能看见自己占据的格子，以及瞭望塔和永久照明格（Lit Tile）。",
          crystal: "Crystal Clear：完全移除战争迷雾，全局所有地形、城市与敌军兵力实时可见。",
          smog: "Fading Smog：与己方领地四连通的柔视野会保留记忆，且每 25 个半回合向外扩散 1 格（敌方领地可阻断）。"
        }
      : {
          standard: "Standard: Owned tiles grant 3×3 hard vision, sole Lookout adjacency expands to 5×5, and Swamps/Deserts stay visible in fog.",
          watchtower: "Watchtower: Owned Generals and Cities project a 4-step Manhattan diamond of vision across the board.",
          misty: "Misty Veil: Owned tiles stop revealing their 8 neighbors — rely on Lookouts, Watchtowers, and Lit Tiles.",
          crystal: "Crystal Clear: Removes fog of war completely so every tile, city, and enemy stack is visible at all times.",
          smog: "Fading Smog: Keeps 4-connected soft vision around your territory and expands outward by 1 step every 25 half-turns."
        };

    const TILE_INFO = (t, vis, mode) => {
      if (!vis) {
        if (t.type === "swamp") {
          return isZh ? "迷雾中的沼泽：地形始终可见；驻军每回合损失 1 兵力，降为 0 时变回中立。" : "Swamp in fog: Terrain type is always visible; drains -1 army per full turn.";
        }
        if (t.type === "desert") {
          return isZh ? "迷雾中的沙漠：v6 中沙漠地形在迷雾内始终可见，且不享受每 25 回合全图 +1 增兵。" : "Desert in fog: Terrain type is always visible in v6; receives no 25-turn army bonus.";
        }
        if (["mountain", "city", "lookout", "observatory"].includes(t.type)) {
          return isZh ? "迷雾中的障碍物：山脉、城市、瞭望塔与天文台在迷雾中统一伪装为障碍物。" : "Obstacle in fog: Mountains, Cities, Lookouts, and Observatories all appear as Obstacles.";
        }
        return isZh ? "战争迷雾：未探明区域（敌方王城在迷雾中伪装为空地）。" : "Fog of War: Unseen territory (enemy Generals disguise as Blank plains in fog).";
      }
      if (t.lit) {
        return isZh ? "永久照明格（Lit Tile）+ 中立城市：自定义地图中标记照明的格子对所有玩家永久可见。" : "Lit Tile + Neutral City: Lit tiles are permanently visible to every player.";
      }
      const labels = isZh
        ? {
            general: t.owner === 0 ? "己方王城（General）：每回合 +1 兵力，被攻陷则立即淘汰。" : "敌方王城（General）：攻陷即可淘汰对手并接管其全部减半领地。",
            city: t.owner === -1 ? `中立城市（${t.army} 兵力）：攻占后每回合 +1 兵力。` : `已占城市（${t.army} 兵力）：每回合与每 25 回合均 +1 兵力。`,
            mountain: "山脉（Mountain）：不可通行，阻挡移动路径。",
            swamp: "沼泽（Swamp）：驻军每完整回合 -1 兵力，归零即变为中立。",
            desert: "沙漠（Desert）：可通行，但不参与每 25 回合的全图 +1 增兵。",
            lookout: "瞭望塔（Lookout）：不可通行；相邻玩家获十字视野，独占或兵力占优时扩展为 5×5 视野。",
            observatory: "天文台（Observatory）：不可通行；占据其四邻格可沿反方向投射 7 格直线视野（含自身共 8 格）。",
            plain: t.owner === 0 ? `己方领地（${t.army} 兵力）：每 25 回合 +1 兵力。` : t.owner === 1 ? `敌方领地（${t.army} 兵力）：可通过优先移动攻占。` : "空地（Plain）：可自由通行占领。"
          }
        : {
            general: t.owner === 0 ? "Your General: Generates +1 army every full turn. Protect it at all costs." : "Enemy General: Capturing it eliminates that player and halves their remaining armies.",
            city: t.owner === -1 ? `Neutral City (${t.army} army): Capture to earn +1 army every full turn.` : `Owned City (${t.army} army): Produces +1 army every turn and every 25 turns.`,
            mountain: "Mountain: Impassable barrier that shapes choke points.",
            swamp: "Swamp: Drains -1 army every full turn; reverts to neutral at 0.",
            desert: "Desert: Passable, always visible in fog, but skips the 25-turn +1 bonus.",
            lookout: "Lookout: Impassable; grants + cross vision or a 5×5 square when uncontested / dominant.",
            observatory: "Observatory: Impassable; occupying an orthogonal neighbor projects a 7-tile vision ray (8 including itself).",
            plain: t.owner === 0 ? `Your Tile (${t.army} army): Gains +1 army every 25 turns.` : t.owner === 1 ? `Enemy Tile (${t.army} army): Contestable frontline.` : "Plain tile: Passable neutral ground."
          };
      const suffix = mode === "smog" && t._smog ? (isZh ? " [Fading Smog 柔视野]" : " [Fading Smog soft vision]") : "";
      return (labels[t.type] || "") + suffix;
    };

    const computeVision = (mode) => {
      const hard = Array.from({ length: N }, () => Array(N).fill(false));
      const soft = Array.from({ length: N }, () => Array(N).fill(false));

      if (mode === "crystal") {
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) hard[r][c] = true;
        return { hard, soft };
      }

      // Base owned tiles + 3x3 unless Misty Veil
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const t = board[r][c];
          if (t.lit) hard[r][c] = true;
          if (t.owner === 0) {
            hard[r][c] = true;
            if (mode !== "misty") {
              for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                  const nr = r + dr, nc = c + dc;
                  if (nr >= 0 && nr < N && nc >= 0 && nc < N) hard[nr][nc] = true;
                }
              }
            }
          }
        }
      }

      // Lookout at (3, 4): P1 owns (3, 3) -> sole adjacent player -> 5x5 square!
      if (board[3][3].owner === 0) {
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const nr = 3 + dr, nc = 4 + dc;
            if (nr >= 0 && nr < N && nc >= 0 && nc < N) hard[nr][nc] = true;
          }
        }
      }

      // Watchtower: 4-step Manhattan diamond around owned generals & cities
      if (mode === "watchtower") {
        for (let r = 0; r < N; r++) {
          for (let c = 0; c < N; c++) {
            const t = board[r][c];
            if (t.owner === 0 && (t.type === "general" || t.type === "city")) {
              for (let nr = 0; nr < N; nr++) {
                for (let nc = 0; nc < N; nc++) {
                  if (Math.abs(nr - r) + Math.abs(nc - c) <= 4) hard[nr][nc] = true;
                }
              }
            }
          }
        }
      }

      // Fading Smog: 2-step soft vision expansion around P1 hard vision (blocked by P2)
      if (mode === "smog") {
        let frontier = [];
        for (let r = 0; r < N; r++) {
          for (let c = 0; c < N; c++) {
            if (hard[r][c]) {
              soft[r][c] = true;
              frontier.push([r, c]);
            }
          }
        }
        const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        for (let step = 0; step < 2; step++) {
          const next = [];
          for (const [r, c] of frontier) {
            if (["mountain", "lookout", "observatory"].includes(board[r][c].type)) continue;
            for (const [dr, dc] of dirs) {
              const nr = r + dr, nc = c + dc;
              if (nr < 0 || nr >= N || nc < 0 || nc >= N) continue;
              if (soft[nr][nc] || board[nr][nc].owner === 1) continue;
              soft[nr][nc] = true;
              next.push([nr, nc]);
            }
          }
          frontier = next;
        }
      }

      return { hard, soft };
    };

    let currentMode = "standard";

    const renderBoard = (mode) => {
      currentMode = mode;
      const { hard, soft } = computeVision(mode);
      gridEl.innerHTML = "";
      let visibleCount = 0;

      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const t = board[r][c];
          const isHard = hard[r][c];
          const isSmog = mode === "smog" && !isHard && soft[r][c];
          const isVis = isHard || isSmog;
          t._smog = isSmog;
          if (isVis) visibleCount++;

          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "t-cell";
          btn.setAttribute("aria-label", `Row ${r + 1} Col ${c + 1}`);

          if (isHard) {
            if (t.owner === 0) btn.classList.add("is-p1");
            else if (t.owner === 1) btn.classList.add("is-p2");
            else btn.classList.add("is-" + (t.type === "general" ? "plain" : t.type));
          } else if (isSmog) {
            btn.classList.add("is-smog");
          } else {
            btn.classList.add("is-fog");
            if (t.type === "swamp" || t.type === "desert") btn.classList.add("is-" + t.type);
          }

          // Icon projection matching TileView::updateFrom
          let iconKey = "";
          if (isVis) {
            if (t.type === "general") iconKey = "crown";
            else if (ICONS[t.type]) iconKey = t.type;
          } else {
            if (["mountain", "city", "lookout", "observatory"].includes(t.type)) iconKey = "obstacle";
            else if (t.type === "swamp") iconKey = "swamp";
            else if (t.type === "desert") iconKey = "desert";
          }
          if (iconKey && ICONS[iconKey]) {
            btn.insertAdjacentHTML("beforeend", ICONS[iconKey]);
          }

          if (isVis && (t.army > 0 || t.type === "city")) {
            const val = document.createElement("span");
            val.className = "t-val";
            val.textContent = String(t.army);
            btn.appendChild(val);
          }

          if (t.lit) {
            const dot = document.createElement("span");
            dot.className = "t-lit";
            btn.appendChild(dot);
          }

          const showInfo = () => {
            if (hintEl) hintEl.textContent = TILE_INFO(t, isVis, mode);
          };
          btn.addEventListener("mouseenter", showInfo);
          btn.addEventListener("focus", showInfo);
          btn.addEventListener("click", showInfo);
          gridEl.appendChild(btn);
        }
      }

      if (countEl) countEl.textContent = `${visibleCount}/${N * N}`;
      if (hintEl) hintEl.textContent = MODE_DESC[mode] || "";
    };

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-board-mode");
        modeBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        renderBoard(mode);
      });
    });

    renderBoard("standard");
  }

  /* ------------------------------------------------------------------------
     7. Bots Roster Interactive Filter (/bots/)
     ------------------------------------------------------------------------ */
  const botsRoot = document.querySelector("[data-bots-filter-root]");
  if (botsRoot) {
    const rows = Array.from(botsRoot.querySelectorAll("[data-bot-row]"));
    const statusBtns = botsRoot.querySelectorAll("[data-filter-status]");
    const compBtns = botsRoot.querySelectorAll("[data-filter-complexity]");
    const searchBox = botsRoot.querySelector("[data-bot-search]");
    const countNum = botsRoot.querySelector("[data-bots-visible]");
    const emptyMsg = botsRoot.querySelector("[data-bots-empty]");

    let statusFilter = "all";
    let compFilter = "all";
    let textFilter = "";

    const applyFilters = () => {
      let visible = 0;
      const q = textFilter.trim().toLowerCase();
      rows.forEach((row) => {
        const st = row.getAttribute("data-status");
        const cp = row.getAttribute("data-complexity");
        const hay = (row.getAttribute("data-search") || "").toLowerCase();
        const okStatus = statusFilter === "all" || st === statusFilter;
        const okComp = compFilter === "all" || cp === compFilter;
        const okText = !q || hay.includes(q);
        const show = okStatus && okComp && okText;
        row.hidden = !show;
        if (show) visible++;
      });
      if (countNum) countNum.textContent = String(visible);
      if (emptyMsg) emptyMsg.hidden = visible > 0;
    };

    statusBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        statusFilter = btn.getAttribute("data-filter-status");
        statusBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        applyFilters();
      });
    });

    compBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        compFilter = btn.getAttribute("data-filter-complexity");
        compBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        applyFilters();
      });
    });

    if (searchBox) {
      searchBox.addEventListener("input", () => {
        textFilter = searchBox.value;
        applyFilters();
      });
    }
  }

  /* ------------------------------------------------------------------------
     8. Simulator CLI Interactive Command Builder (/simulator/)
     ------------------------------------------------------------------------ */
  const simBuilder = document.querySelector("[data-sim-builder]");
  if (simBuilder) {
    const botChips = Array.from(simBuilder.querySelectorAll("[data-sim-bot]"));
    const gamesIn = simBuilder.querySelector("[data-sim-games]");
    const stepsIn = simBuilder.querySelector("[data-sim-steps]");
    const widthIn = simBuilder.querySelector("[data-sim-width]");
    const heightIn = simBuilder.querySelector("[data-sim-height]");
    const mapIn = simBuilder.querySelector("[data-sim-map]");
    const threadsIn = simBuilder.querySelector("[data-sim-threads]");
    const shuffleIn = simBuilder.querySelector("[data-sim-shuffle]");
    const latencyIn = simBuilder.querySelector("[data-sim-latency]");
    const silentIn = simBuilder.querySelector("[data-sim-silent]");
    const outputEl = simBuilder.querySelector("[data-sim-output]");
    const copyBtn = simBuilder.querySelector("[data-sim-copy]");
    const warnMin = simBuilder.getAttribute("data-warn-min") || "Select at least 2 bots.";

    const quoteArg = (val) => (/[\s"]/.test(val) ? `"${val.replace(/"/g, '\\"')}"` : val);

    const rebuildCommand = () => {
      const selectedBots = botChips
        .filter((c) => c.getAttribute("aria-pressed") === "true")
        .map((c) => c.getAttribute("data-sim-bot"));

      const hasMap = mapIn && mapIn.value.trim().length > 0;
      if (widthIn) widthIn.disabled = hasMap;
      if (heightIn) heightIn.disabled = hasMap;

      if (selectedBots.length < 2) {
        if (outputEl) outputEl.textContent = `# ${warnMin}`;
        return;
      }

      const parts = ["./build/Release/LocalGen-bot-simulator"];
      const games = parseInt(gamesIn?.value || "8", 10);
      if (games > 0 && games !== 8) parts.push("--games", String(games));

      if (hasMap) {
        parts.push("--map", quoteArg(mapIn.value.trim()));
      } else {
        const w = parseInt(widthIn?.value || "20", 10);
        const h = parseInt(heightIn?.value || "20", 10);
        if (w > 0 && w !== 20) parts.push("--width", String(w));
        if (h > 0 && h !== 20) parts.push("--height", String(h));
      }

      const steps = parseInt(stepsIn?.value || "1000", 10);
      if (steps > 0 && steps !== 1000) parts.push("--steps", String(steps));

      const threads = parseInt(threadsIn?.value || "0", 10);
      if (threads > 0) parts.push("--threads", String(threads));

      if (shuffleIn?.checked) parts.push("--shuffle");
      if (latencyIn?.checked) parts.push("--latency");
      if (silentIn?.checked) parts.push("--silent");

      parts.push("--bots", ...selectedBots.map(quoteArg));
      if (outputEl) outputEl.textContent = parts.join(" ");
    };

    botChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const pressed = chip.getAttribute("aria-pressed") === "true";
        chip.setAttribute("aria-pressed", String(!pressed));
        rebuildCommand();
      });
    });

    [gamesIn, stepsIn, widthIn, heightIn, mapIn, threadsIn, shuffleIn, latencyIn, silentIn].forEach((el) => {
      if (el) el.addEventListener("input", rebuildCommand);
      if (el) el.addEventListener("change", rebuildCommand);
    });

    if (copyBtn && outputEl) {
      copyBtn.addEventListener("click", () => copyText(outputEl.textContent || "", copyBtn));
    }

    rebuildCommand();
  }
})();
