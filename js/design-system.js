/* ============================================================================
   AgriAI Pro v4.6 — Unified Global Design System Engine (js/design-system.js)
   Manages the 6 Core Visual Themes, Color Modes (Light/Dark/Auto), Live Preview,
   Background Gallery & Custom Upload, Typography/Density Tokens & Persistence.
   Strictly presentation-only: NEVER issues any hardware/irrigation commands.
============================================================================ */

(function () {
  const STORAGE_KEY = "agriai_design_system_v1";

  const CORE_THEMES = [
    {
      id: "agri-emerald",
      name: "Agri Emerald",
      defaultMode: "dark",
      tagline: "Deep forest green, frosted glassmorphism & lime highlights",
      swatches: ["#06140e", "#10b981", "#a3e635", "#c3ddd0"],
      defaultBg: "emerald-fields",
      accent: "#10b981",
      lime: "#a3e635",
      radius: 16,
      blur: 18,
      glass: true,
      density: "comfortable",
    },
    {
      id: "natural-earth",
      name: "Natural Earth",
      defaultMode: "light",
      tagline: "Warm sunlit loam beige, olive & sage agricultural comfort",
      swatches: ["#f3efe6", "#2f6b3f", "#65a30d", "#3f4f41"],
      defaultBg: "earth-terraces",
      accent: "#2f6b3f",
      lime: "#65a30d",
      radius: 16,
      blur: 14,
      glass: true,
      density: "comfortable",
    },
    {
      id: "minimal-comfort",
      name: "Minimal Comfort",
      defaultMode: "light",
      tagline: "Clean botanical white, soft sage surfaces & calm contrast",
      swatches: ["#f6f8f6", "#0f766e", "#65a30d", "#14221a"],
      defaultBg: "greenhouse-canopy",
      accent: "#0f766e",
      lime: "#65a30d",
      radius: 14,
      blur: 10,
      glass: true,
      density: "spacious",
    },
    {
      id: "midnight-farm",
      name: "Midnight Farm OS",
      defaultMode: "dark",
      tagline: "Low-glare nocturnal control center for round-the-clock monitoring",
      swatches: ["#040911", "#22c55e", "#38bdf8", "#eef6fc"],
      defaultBg: "midnight-farm",
      accent: "#22c55e",
      lime: "#a3e635",
      radius: 14,
      blur: 16,
      glass: true,
      density: "comfortable",
    },
    {
      id: "premium-glass",
      name: "Premium Glass",
      defaultMode: "dark",
      tagline: "Luminous frosted panels over layered agricultural landscapes",
      swatches: ["#071915", "#10b981", "#bef264", "#f7fcf9"],
      defaultBg: "village-landscape",
      accent: "#10b981",
      lime: "#bef264",
      radius: 20,
      blur: 24,
      glass: true,
      density: "comfortable",
    },
    {
      id: "scientific-intelligence",
      name: "Scientific Intelligence",
      defaultMode: "dark",
      tagline: "Precision GIS cyan-teal grid, crisp tabular telemetry & charts",
      swatches: ["#07131d", "#0ea5e9", "#34d399", "#eff8ff"],
      defaultBg: "scientific-grid",
      accent: "#0ea5e9",
      lime: "#34d399",
      radius: 12,
      blur: 14,
      glass: true,
      density: "compact",
    },
  ];

  const BACKGROUNDS = [
    { id: "emerald-fields", name: "Agri Emerald Mist", url: "assets/backgrounds/emerald-fields.svg" },
    { id: "earth-terraces", name: "Golden Terraces", url: "assets/backgrounds/earth-terraces.svg" },
    { id: "greenhouse-canopy", name: "Polyhouse Canopy", url: "assets/backgrounds/greenhouse-canopy.svg" },
    { id: "midnight-farm", name: "Nocturnal Bio-Dome", url: "assets/backgrounds/midnight-farm.svg" },
    { id: "scientific-grid", name: "Precision GIS Grid", url: "assets/backgrounds/scientific-grid.svg" },
    { id: "village-landscape", name: "Smart Village Valley", url: "assets/backgrounds/village-landscape.svg" },
    { id: "none", name: "Solid Surface (No Photo)", url: "" },
  ];

  const FONT_STACKS = {
    "plus-jakarta": "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
    inter: "'Inter', 'Plus Jakarta Sans', system-ui, sans-serif",
    manrope: "'Manrope', 'Plus Jakarta Sans', system-ui, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, monospace",
  };

  function defaultState() {
    return {
      themeId: "agri-emerald",
      colorMode: "theme-default", // 'theme-default' | 'dark' | 'light' | 'auto'
      accentColor: "",
      limeColor: "",
      radius: null,
      blur: null,
      glass: true,
      fontKey: "plus-jakarta",
      fontScale: 1.0,
      density: "",
      backgroundId: "",
      customBgDataUrl: "",
      bgOpacity: 0.72,
      bgOverlay: 0.56,
      bgPosition: "center center",
    };
  }

  let committed = defaultState();
  let draft = null; // non-null while previewing changes in Theme Studio
  let mediaWatcher = null;

  function getThemeMeta(themeId) {
    return CORE_THEMES.find((t) => t.id === themeId) || CORE_THEMES[0];
  }

  function resolveEffectiveColorMode(stateObj) {
    const meta = getThemeMeta(stateObj.themeId);
    if (stateObj.colorMode === "light" || stateObj.colorMode === "dark") {
      return stateObj.colorMode;
    }
    if (stateObj.colorMode === "auto" && window.matchMedia) {
      return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    }
    return meta.defaultMode;
  }

  function applyStateToDOM(stateObj) {
    const s = stateObj || committed;
    const meta = getThemeMeta(s.themeId);
    const root = document.documentElement;
    const effectiveMode = resolveEffectiveColorMode(s);

    root.setAttribute("data-ds-theme", meta.id);
    root.setAttribute("data-color-mode", effectiveMode);
    root.setAttribute("data-density", s.density || meta.density || "comfortable");
    root.setAttribute("data-glass", s.glass === false ? "off" : "on");

    // Inline token overrides (only set when customized, remove otherwise so CSS theme rules shine)
    const setOrClear = (prop, val) => {
      if (val !== null && val !== undefined && val !== "") {
        root.style.setProperty(prop, String(val));
      } else {
        root.style.removeProperty(prop);
      }
    };

    setOrClear("--ds-bg-page", s.galleryBgColor || "");
    setOrClear("--ds-bg-card", s.galleryCardBg || "");
    setOrClear("--ds-accent", s.accentColor);
    setOrClear("--ds-lime", s.limeColor);
    setOrClear("--ds-radius", s.radius != null ? `${s.radius}px` : "");
    setOrClear("--ds-blur", s.blur != null ? `${s.blur}px` : "");
    setOrClear("--ds-font-sans", FONT_STACKS[s.fontKey] || "");
    setOrClear("--ds-font-scale", s.fontScale && s.fontScale !== 1 ? s.fontScale : "");
    root.setAttribute("data-gallery-active", s.galleryBgColor ? "on" : "off");

    if (s.customBgDataUrl) {
      root.style.setProperty("--ds-bg-image", `url('${s.customBgDataUrl}')`);
    } else if (s.backgroundId) {
      const bg = BACKGROUNDS.find((b) => b.id === s.backgroundId);
      root.style.setProperty("--ds-bg-image", bg && bg.url ? `url('${bg.url}')` : "none");
    } else {
      root.style.removeProperty("--ds-bg-image");
    }

    root.style.setProperty("--ds-bg-opacity", String(s.bgOpacity ?? 0.72));
    root.style.setProperty("--ds-bg-overlay", String(s.bgOverlay ?? 0.56));
    root.style.setProperty("--ds-bg-position", s.bgPosition || "center center");

    // Keep legacy body classes coherent without triggering hardware callbacks
    if (document.body) {
      // Legacy .theme-light / .template-light-mode rules fight semantic tokens; let design-system.css lead cleanly
      document.body.classList.remove("theme-light", "template-light-mode");
      document.body.style.removeProperty("background-color");
      document.body.style.removeProperty("background");
      root.style.removeProperty("--theme-bg-color");
      root.style.removeProperty("--theme-text-main");
      root.style.removeProperty("--theme-card-bg");
      root.style.removeProperty("--theme-overlay-color");
      root.style.removeProperty("--theme-bg-image");
    }

    updateThemeToggleIcons(effectiveMode);
    syncChartJsTheme(effectiveMode, s.accentColor || meta.accent);
    window.dispatchEvent(new CustomEvent("agriai:theme-changed", { detail: { themeId: meta.id, colorMode: effectiveMode } }));
  }

  function updateThemeToggleIcons(mode) {
    const btn = document.getElementById("btn-theme-toggle");
    if (btn) {
      btn.title = mode === "light" ? "Switch to Dark Mode" : "Switch to Light Mode";
      btn.setAttribute("aria-label", btn.title);
      btn.textContent = mode === "light" ? "🌙 Dark" : "☀️ Light";
    }
    const pubBtn = document.getElementById("public-theme-toggle");
    if (pubBtn) {
      pubBtn.textContent = mode === "light" ? "🌙" : "☀️";
    }
  }

  function syncChartJsTheme(mode, accentHex) {
    if (typeof window.Chart === "undefined") return;
    const isLight = mode === "light";
    const textCol = isLight ? "#33483c" : "#b8d4c5";
    const gridCol = isLight ? "rgba(15, 23, 42, 0.08)" : "rgba(167, 243, 208, 0.10)";
    try {
      Chart.defaults.color = textCol;
      Chart.defaults.borderColor = gridCol;
      if (Chart.defaults.scale && Chart.defaults.scale.grid) {
        Chart.defaults.scale.grid.color = gridCol;
      }
      if (Chart.instances) {
        Object.values(Chart.instances).forEach((inst) => {
          if (inst && inst.options && inst.options.scales) {
            Object.values(inst.options.scales).forEach((sc) => {
              if (sc.ticks) sc.ticks.color = textCol;
              if (sc.grid) sc.grid.color = gridCol;
            });
          }
          if (inst && typeof inst.update === "function") inst.update("none");
        });
      }
    } catch (e) {
      // Ignore Chart.js instance update quirks cleanly
    }
  }

  function persistLocal() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(committed));
    } catch (e) {}
  }

  async function persistBackend() {
    if (window.AgriAuth && window.AgriAuth.isAuthenticated && window.AgriAuth.isAuthenticated()) {
      try {
        await fetch("/api/user/preferences", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ key: "designSystem", value: committed }),
        });
      } catch (e) {}
    }
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        committed = { ...defaultState(), ...parsed };
      }
    } catch (e) {
      committed = defaultState();
    }
  }

  function getActiveOrDraft() {
    return draft || committed;
  }

  function renderStudioPanel() {
    const mount = document.getElementById("ds-theme-studio-root");
    if (!mount) return;
    const s = getActiveOrDraft();
    const meta = getThemeMeta(s.themeId);
    const hasDraft = Boolean(draft);
    const effectiveAccent = s.accentColor || meta.accent;
    const effectiveLime = s.limeColor || meta.lime;
    const effectiveRadius = s.radius ?? meta.radius;
    const effectiveBlur = s.blur ?? meta.blur;
    const effectiveBg = s.backgroundId || meta.defaultBg;
    const effectiveDensity = s.density || meta.density;

    mount.innerHTML = `
      <div class="ds-card p-5 space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--ds-border)]">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wider text-[var(--ds-accent)]">Unified Global Design System</p>
            <h3 class="text-lg font-bold mt-0.5">Global Theme &amp; Surface Studio</h3>
            <p class="text-xs text-[var(--ds-text-muted)]">Applies across Landing, Dashboard, Crop Lab, Soil, Irrigation, Weather, AgriBot, 3D Twin, Smart Village &amp; Settings. Never sends hardware commands.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${hasDraft ? `
              <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40">Previewing Draft</span>
              <button type="button" onclick="AgriTheme.cancelDraft()" class="px-3 py-1.5 rounded-xl text-xs font-semibold border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]">Cancel</button>
              <button type="button" onclick="AgriTheme.commitDraft()" class="px-4 py-1.5 rounded-xl text-xs font-bold lime-pill-btn">Apply Changes</button>
            ` : `
              <button type="button" onclick="AgriTheme.resetToDefaults()" class="px-3 py-1.5 rounded-xl text-xs font-semibold border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]">Reset Default</button>
            `}
          </div>
        </div>

        <!-- 6 Core Themes Grid -->
        <div>
          <div class="flex items-center justify-between mb-3">
            <h4 class="text-sm font-bold">Six Master Visual Themes</h4>
            <div class="flex items-center gap-1.5 text-xs">
              <span class="text-[var(--ds-text-muted)] mr-1">Color Mode:</span>
              ${["theme-default", "dark", "light", "auto"].map((m) => `
                <button type="button" onclick="AgriTheme.updateDraft({colorMode: '${m}'})"
                  class="px-2.5 py-1 rounded-lg border text-xs font-medium ${s.colorMode === m ? "bg-[var(--ds-accent)] text-white border-[var(--ds-accent)]" : "border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]"}">
                  ${m === "theme-default" ? "Theme Default" : m.charAt(0).toUpperCase() + m.slice(1)}
                </button>
              `).join("")}
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            ${CORE_THEMES.map((t) => {
              const active = s.themeId === t.id;
              return `
                <div class="p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${active ? "border-[var(--ds-accent)] ring-2 ring-[var(--ds-accent-soft)] bg-[var(--ds-bg-subtle)]" : "border-[var(--ds-border)] bg-[var(--ds-bg-card)]"}">
                  <div>
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-bold text-sm">${t.name}</span>
                      <span class="text-[10px] px-2 py-0.5 rounded-full border border-[var(--ds-border)] uppercase">${t.defaultMode}</span>
                    </div>
                    <p class="text-xs text-[var(--ds-text-muted)] mt-1 leading-relaxed">${t.tagline}</p>
                  </div>
                  <div class="flex items-center justify-between gap-2 pt-2 border-t border-[var(--ds-border)]">
                    <div class="flex items-center gap-1.5">
                      ${t.swatches.map((c) => `<span class="w-4 h-4 rounded-full border border-white/20" style="background:${c}"></span>`).join("")}
                    </div>
                    <div class="flex items-center gap-1.5">
                      <button type="button" onclick="AgriTheme.previewTheme('${t.id}')" class="px-2.5 py-1 rounded-lg border border-[var(--ds-border)] text-xs font-medium hover:bg-[var(--ds-bg-subtle)]">Preview</button>
                      <button type="button" onclick="AgriTheme.applyTheme('${t.id}')" class="px-2.5 py-1 rounded-lg text-xs font-semibold ${active && !hasDraft ? "bg-[var(--ds-accent)] text-white" : "bg-[var(--ds-accent-soft)] text-[var(--ds-accent)]"}">${active && !hasDraft ? "Active" : "Apply"}</button>
                    </div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <!-- Granular Token Controls -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[var(--ds-border)]">
          <div class="p-3.5 rounded-2xl border border-[var(--ds-border)] space-y-3">
            <h5 class="text-xs font-bold uppercase tracking-wider text-[var(--ds-text-muted)]">Colors &amp; Glassmorphism</h5>
            <div class="flex items-center justify-between text-xs">
              <span>Primary Accent</span>
              <input type="color" value="${effectiveAccent}" onchange="AgriTheme.updateDraft({accentColor: this.value})" class="w-8 h-7 rounded cursor-pointer border-0 bg-transparent"/>
            </div>
            <div class="flex items-center justify-between text-xs">
              <span>Soft Lime / Secondary</span>
              <input type="color" value="${effectiveLime}" onchange="AgriTheme.updateDraft({limeColor: this.value})" class="w-8 h-7 rounded cursor-pointer border-0 bg-transparent"/>
            </div>
            <label class="flex items-center justify-between text-xs cursor-pointer">
              <span>Glassmorphism Blur</span>
              <input type="checkbox" ${s.glass !== false ? "checked" : ""} onchange="AgriTheme.updateDraft({glass: this.checked})"/>
            </label>
            <div class="space-y-1 text-xs">
              <div class="flex justify-between"><span>Blur Intensity</span><span class="font-mono">${effectiveBlur}px</span></div>
              <input type="range" min="0" max="32" step="2" value="${effectiveBlur}" oninput="AgriTheme.updateDraft({blur: Number(this.value)})" class="w-full accent-emerald-500"/>
            </div>
            <div class="space-y-1 text-xs">
              <div class="flex justify-between"><span>Corner Radius</span><span class="font-mono">${effectiveRadius}px</span></div>
              <input type="range" min="6" max="24" step="2" value="${effectiveRadius}" oninput="AgriTheme.updateDraft({radius: Number(this.value)})" class="w-full accent-emerald-500"/>
            </div>
          </div>

          <div class="p-3.5 rounded-2xl border border-[var(--ds-border)] space-y-3">
            <h5 class="text-xs font-bold uppercase tracking-wider text-[var(--ds-text-muted)]">Typography &amp; Density</h5>
            <div class="space-y-1 text-xs">
              <label class="block text-[var(--ds-text-muted)]">Font Family</label>
              <select onchange="AgriTheme.updateDraft({fontKey: this.value})" class="ds-input w-full px-2.5 py-1.5 text-xs">
                <option value="plus-jakarta" ${s.fontKey === "plus-jakarta" ? "selected" : ""}>Plus Jakarta Sans</option>
                <option value="inter" ${s.fontKey === "inter" ? "selected" : ""}>Inter</option>
                <option value="manrope" ${s.fontKey === "manrope" ? "selected" : ""}>Manrope</option>
              </select>
            </div>
            <div class="space-y-1 text-xs">
              <div class="flex justify-between"><span>Text Scale</span><span class="font-mono">${Math.round((s.fontScale || 1) * 100)}%</span></div>
              <input type="range" min="0.9" max="1.15" step="0.05" value="${s.fontScale || 1}" oninput="AgriTheme.updateDraft({fontScale: Number(this.value)})" class="w-full accent-emerald-500"/>
            </div>
            <div class="space-y-1 text-xs">
              <span class="block text-[var(--ds-text-muted)]">Interface Density</span>
              <div class="grid grid-cols-3 gap-1.5">
                ${["compact", "comfortable", "spacious"].map((d) => `
                  <button type="button" onclick="AgriTheme.updateDraft({density: '${d}'})"
                    class="py-1 rounded-lg border text-xs ${effectiveDensity === d ? "bg-[var(--ds-accent)] text-white border-[var(--ds-accent)]" : "border-[var(--ds-border)]"}">
                    ${d.charAt(0).toUpperCase() + d.slice(1)}
                  </button>
                `).join("")}
              </div>
            </div>
          </div>

          <div class="p-3.5 rounded-2xl border border-[var(--ds-border)] space-y-3">
            <h5 class="text-xs font-bold uppercase tracking-wider text-[var(--ds-text-muted)]">Background Landscape</h5>
            <select onchange="AgriTheme.updateDraft({backgroundId: this.value, customBgDataUrl: ''})" class="ds-input w-full px-2.5 py-1.5 text-xs">
              ${BACKGROUNDS.map((b) => `<option value="${b.id}" ${effectiveBg === b.id && !s.customBgDataUrl ? "selected" : ""}>${b.name}</option>`).join("")}
            </select>
            <div class="space-y-1 text-xs">
              <div class="flex justify-between"><span>Backdrop Opacity</span><span class="font-mono">${Math.round((s.bgOpacity ?? 0.72) * 100)}%</span></div>
              <input type="range" min="0" max="1" step="0.05" value="${s.bgOpacity ?? 0.72}" oninput="AgriTheme.updateDraft({bgOpacity: Number(this.value)})" class="w-full accent-emerald-500"/>
            </div>
            <div class="space-y-1 text-xs">
              <div class="flex justify-between"><span>Contrast Scrim Overlay</span><span class="font-mono">${Math.round((s.bgOverlay ?? 0.56) * 100)}%</span></div>
              <input type="range" min="0" max="0.9" step="0.05" value="${s.bgOverlay ?? 0.56}" oninput="AgriTheme.updateDraft({bgOverlay: Number(this.value)})" class="w-full accent-emerald-500"/>
            </div>
            <label class="block text-xs">
              <span class="block text-[var(--ds-text-muted)] mb-1">Upload Custom Field Backdrop</span>
              <input type="file" accept="image/*" onchange="AgriTheme.handleBackgroundUpload(this.files && this.files[0])" class="text-xs w-full"/>
            </label>
          </div>
        </div>
      </div>
    `;
  }

  window.AgriTheme = {
    CORE_THEMES,
    BACKGROUNDS,

    init() {
      loadLocal();
      applyStateToDOM(committed);
      if (window.matchMedia && !mediaWatcher) {
        mediaWatcher = window.matchMedia("(prefers-color-scheme: light)");
        mediaWatcher.addEventListener("change", () => {
          const active = getActiveOrDraft();
          if (active.colorMode === "auto") applyStateToDOM(active);
        });
      }
      renderStudioPanel();
    },

    getState() {
      return { ...getActiveOrDraft() };
    },

    getCommittedState() {
      return { ...committed };
    },

    getCoreThemes() {
      return CORE_THEMES.slice();
    },

    previewTheme(themeId) {
      const meta = getThemeMeta(themeId);
      draft = {
        ...(draft || committed),
        themeId: meta.id,
        galleryBgColor: "",
        galleryCardBg: "",
        accentColor: "",
        limeColor: "",
        radius: null,
        blur: null,
        density: "",
        backgroundId: "",
        customBgDataUrl: "",
      };
      applyStateToDOM(draft);
      renderStudioPanel();
    },

    applyTheme(themeId, persistRemote = true) {
      const meta = getThemeMeta(themeId);
      draft = null;
      committed = {
        ...committed,
        themeId: meta.id,
        colorMode: "theme-default",
        galleryBgColor: "",
        galleryCardBg: "",
        accentColor: "",
        limeColor: "",
        radius: null,
        blur: null,
        density: "",
        backgroundId: "",
        customBgDataUrl: "",
        bgOpacity: meta.defaultMode === "light" ? 0.42 : 0.72,
        bgOverlay: meta.defaultMode === "light" ? 0.10 : 0.54,
      };
      applyStateToDOM(committed);
      persistLocal();
      if (persistRemote) persistBackend();
      renderStudioPanel();
      if (window.showToast) window.showToast(`Theme applied: ${meta.name}`, "success");
    },

    updateDraft(patch) {
      draft = { ...(draft || committed), ...(patch || {}) };
      applyStateToDOM(draft);
      renderStudioPanel();
    },

    commitDraft() {
      if (!draft) return;
      committed = { ...draft };
      draft = null;
      applyStateToDOM(committed);
      persistLocal();
      persistBackend();
      renderStudioPanel();
      if (window.showToast) window.showToast("Visual preferences saved.", "success");
    },

    cancelDraft() {
      draft = null;
      applyStateToDOM(committed);
      renderStudioPanel();
    },

    resetToDefaults() {
      draft = null;
      committed = defaultState();
      applyStateToDOM(committed);
      persistLocal();
      persistBackend();
      renderStudioPanel();
      if (window.showToast) window.showToast("Restored Agri Emerald defaults.", "info");
    },

    toggleColorMode() {
      const currentEffective = resolveEffectiveColorMode(committed);
      const nextMode = currentEffective === "light" ? "dark" : "light";
      committed = { ...committed, colorMode: nextMode };
      draft = null;
      applyStateToDOM(committed);
      persistLocal();
      persistBackend();
      renderStudioPanel();
    },

    handleBackgroundUpload(file) {
      if (!file) return;
      if (file.size > 4 * 1024 * 1024) {
        if (window.showToast) window.showToast("Image must be under 4 MB.", "error");
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target && typeof ev.target.result === "string") {
          this.updateDraft({ customBgDataUrl: ev.target.result });
        }
      };
      reader.readAsDataURL(file);
    },

    loadFromAccountPreferences(prefs) {
      if (!prefs || !prefs.designSystem) return;
      committed = { ...defaultState(), ...prefs.designSystem };
      draft = null;
      applyStateToDOM(committed);
      persistLocal();
      renderStudioPanel();
    },

    // Bridges selections made in the 19-template gallery (js/theme-gallery.js) cleanly into global tokens
    syncFromGalleryTemplate(tpl, tokens) {
      if (!tpl || !tokens) return;
      committed = {
        ...committed,
        colorMode: tpl.isLight ? "light" : "dark",
        galleryBgColor: tokens.bgColor || "",
        galleryCardBg: tokens.cardBg || "",
        accentColor: tokens.primary || "",
        limeColor: tokens.accent || tokens.secondary || "",
        radius: parseInt(tokens.radius, 10) || null,
        blur: parseInt(tokens.blur, 10) || null,
      };
      draft = null;
      applyStateToDOM(committed);
      persistLocal();
      persistBackend();
      renderStudioPanel();
    },

    renderStudioPanel,
  };

  // Global callback wired by top-nav light/dark toggle (strictly UI, zero hardware calls)
  window.toggleAppTheme = function () {
    window.AgriTheme.toggleColorMode();
  };
})();
