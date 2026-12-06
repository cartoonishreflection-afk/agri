/* ============================================================================
   AgriAI Pro — Personalise Appearance Studio & Global Design Engine (js/design-system.js)
   Combines AgrixAI Visual Reference Default ("AgriAI Signature") with
   UI UX Pro Max Color, Typography, Contrast & UX Intelligence:
   - 8 Coordinated Design Packs: AgriAI Signature, Enterprise, Research,
     Minimal, Nature, Midnight, Modern, Professional Light
   - Appearance Modes: Light, Dark, System (follows OS preference live)
   - Typography Presets: Simple, Modern, Classic
   - Density Presets: Comfortable, Compact
   - Curated Colour Swatches + Optional Custom Accent + Live Preview & Reset
   - Strictly presentation-only: NEVER resets dashboard layouts, agricultural
     data, or triggers any hardware/irrigation commands.
   ============================================================================ */

(function () {
  const STORAGE_KEY = "agriai_design_system_v2";
  const LEGACY_STORAGE_KEY = "agriai_design_system_v1";

  const DESIGN_PACKS = [
    {
      id: "agri-emerald",
      alias: "agriai-signature",
      name: "AgriAI Signature",
      badge: "Default Reference",
      defaultMode: "dark",
      defaultFontPreset: "modern",
      defaultDensity: "comfortable",
      tagline: "Inspired by AgrixAI: deep olive-emerald frosted glass over sunlit agricultural fields with lime highlights.",
      swatches: ["#0a1b12", "#10b981", "#a3e635", "#f3f9f5"],
      defaultBg: "emerald-fields",
      accent: "#10b981",
      lime: "#a3e635",
      radius: 18,
      blur: 18,
      glass: true,
    },
    {
      id: "enterprise",
      alias: "enterprise",
      name: "Enterprise",
      badge: "Operations Suite",
      defaultMode: "dark",
      defaultFontPreset: "simple",
      defaultDensity: "comfortable",
      tagline: "High-trust structured slate elevation, crisp border hierarchy & executive operational clarity.",
      swatches: ["#0c121b", "#22c55e", "#3b82f6", "#f8fafc"],
      defaultBg: "scientific-grid",
      accent: "#22c55e",
      lime: "#84cc16",
      radius: 12,
      blur: 10,
      glass: true,
    },
    {
      id: "scientific-intelligence",
      alias: "research",
      name: "Research",
      badge: "Agronomy Lab",
      defaultMode: "dark",
      defaultFontPreset: "modern",
      defaultDensity: "compact",
      tagline: "Precision cyan-slate analytical surfaces, tabular monospace readouts & dense chart telemetry.",
      swatches: ["#06121c", "#0ea5e9", "#34d399", "#eff8ff"],
      defaultBg: "scientific-grid",
      accent: "#0ea5e9",
      lime: "#34d399",
      radius: 12,
      blur: 14,
      glass: true,
    },
    {
      id: "minimal-comfort",
      alias: "minimal",
      name: "Minimal",
      badge: "Calm Workspace",
      defaultMode: "light",
      defaultFontPreset: "simple",
      defaultDensity: "comfortable",
      tagline: "Clean soft sage-white surfaces, restrained hairline borders & ultra-legible dark botanical ink.",
      swatches: ["#f5f7f5", "#0f766e", "#65a30d", "#112018"],
      defaultBg: "greenhouse-canopy",
      accent: "#0f766e",
      lime: "#65a30d",
      radius: 14,
      blur: 8,
      glass: false,
    },
    {
      id: "natural-earth",
      alias: "nature",
      name: "Nature",
      badge: "Organic Warmth",
      defaultMode: "light",
      defaultFontPreset: "classic",
      defaultDensity: "comfortable",
      tagline: "Warm sunlit loam beige, deep forest pine accents & editorial agronomic display typography.",
      swatches: ["#f3efe6", "#2f6b3f", "#65a30d", "#1d291f"],
      defaultBg: "earth-terraces",
      accent: "#2f6b3f",
      lime: "#65a30d",
      radius: 16,
      blur: 12,
      glass: true,
    },
    {
      id: "midnight-farm",
      alias: "midnight",
      name: "Midnight",
      badge: "Nocturnal Ops",
      defaultMode: "dark",
      defaultFontPreset: "modern",
      defaultDensity: "compact",
      tagline: "Low-glare OLED dark console engineered for late-night pump, security & greenhouse watches.",
      swatches: ["#040911", "#22c55e", "#38bdf8", "#eef6fc"],
      defaultBg: "midnight-farm",
      accent: "#22c55e",
      lime: "#a3e635",
      radius: 14,
      blur: 16,
      glass: true,
    },
    {
      id: "premium-glass",
      alias: "modern",
      name: "Modern",
      badge: "Frosted Depth",
      defaultMode: "dark",
      defaultFontPreset: "modern",
      defaultDensity: "comfortable",
      tagline: "Luminous frosted polyhouse panels layered cleanly over atmospheric rural topography.",
      swatches: ["#071915", "#10b981", "#bef264", "#f7fcf9"],
      defaultBg: "village-landscape",
      accent: "#10b981",
      lime: "#bef264",
      radius: 20,
      blur: 24,
      glass: true,
    },
    {
      id: "professional-light",
      alias: "professional-light",
      name: "Professional Light",
      badge: "Daylight Enterprise",
      defaultMode: "light",
      defaultFontPreset: "simple",
      defaultDensity: "comfortable",
      tagline: "Crisp daylight enterprise ivory surfaces with deep emerald controls & WCAG AA+ legibility.",
      swatches: ["#f0f4f1", "#15803d", "#0369a1", "#0f2417"],
      defaultBg: "emerald-fields",
      accent: "#15803d",
      lime: "#65a30d",
      radius: 12,
      blur: 6,
      glass: false,
    },
  ];

  const CURATED_PALETTES = [
    { name: "Forest Emerald", accent: "#10b981", lime: "#a3e635" },
    { name: "Harvest Pine", accent: "#15803d", lime: "#65a30d" },
    { name: "Irrigation Cyan", accent: "#0ea5e9", lime: "#34d399" },
    { name: "Deep Teal", accent: "#0f766e", lime: "#84cc16" },
    { name: "Solar Amber", accent: "#d97706", lime: "#22c55e" },
    { name: "Agronomy Indigo", accent: "#4f46e5", lime: "#10b981" },
  ];

  const TYPOGRAPHY_PRESETS = [
    { id: "simple", name: "Simple", desc: "Clean neutral sans-serif for fast scanning" },
    { id: "modern", name: "Modern", desc: "Crisp technical headings with tabular numbers" },
    { id: "classic", name: "Classic", desc: "Warm editorial serif headings with humanist body" },
  ];

  const DENSITY_OPTIONS = [
    { id: "comfortable", name: "Comfortable", desc: "Balanced breathing room across panels" },
    { id: "compact", name: "Compact", desc: "Higher information density for wide screens" },
  ];

  const BACKGROUNDS = [
    { id: "emerald-fields", name: "Terraced Emerald Fields", url: "assets/backgrounds/emerald-fields.svg" },
    { id: "earth-terraces", name: "Sunlit Earth Terraces", url: "assets/backgrounds/earth-terraces.svg" },
    { id: "greenhouse-canopy", name: "Polyhouse Canopy", url: "assets/backgrounds/greenhouse-canopy.svg" },
    { id: "midnight-farm", name: "Nocturnal Field Skyline", url: "assets/backgrounds/midnight-farm.svg" },
    { id: "scientific-grid", name: "Precision Topography Grid", url: "assets/backgrounds/scientific-grid.svg" },
    { id: "village-landscape", name: "Smart Village Valley", url: "assets/backgrounds/village-landscape.svg" },
    { id: "none", name: "Clean Solid Surface", url: "" },
  ];

  const PACK_ALIASES = {};
  DESIGN_PACKS.forEach((p) => {
    PACK_ALIASES[p.id] = p.id;
    if (p.alias) PACK_ALIASES[p.alias] = p.id;
  });

  function resolvePackId(themeId) {
    return PACK_ALIASES[themeId] || "agri-emerald";
  }

  function defaultState() {
    return {
      version: 2,
      themeId: "agri-emerald",
      colorMode: "theme-default", // 'theme-default' | 'light' | 'dark' | 'auto' (System)
      accentColor: "",
      limeColor: "",
      fontPreset: "modern", // 'simple' | 'modern' | 'classic'
      density: "", // '' (uses pack default) | 'comfortable' | 'compact'
      glass: null, // null -> pack default
      radius: null,
      blur: null,
      backgroundId: "",
      customBgDataUrl: "",
      bgOpacity: null,
      bgOverlay: null,
    };
  }

  let committed = defaultState();
  let draft = null;
  let mediaWatcher = null;

  function getPackMeta(themeId) {
    const id = resolvePackId(themeId);
    return DESIGN_PACKS.find((p) => p.id === id) || DESIGN_PACKS[0];
  }

  function resolveEffectiveColorMode(stateObj) {
    const meta = getPackMeta(stateObj.themeId);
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
    const meta = getPackMeta(s.themeId);
    const root = document.documentElement;
    const effectiveMode = resolveEffectiveColorMode(s);
    const effectiveDensity = s.density || meta.defaultDensity || "comfortable";
    const effectiveFont = s.fontPreset || meta.defaultFontPreset || "modern";
    const effectiveGlass = s.glass !== null && s.glass !== undefined ? s.glass : meta.glass;

    root.setAttribute("data-ds-theme", meta.id);
    root.setAttribute("data-color-mode", effectiveMode);
    root.setAttribute("data-density", effectiveDensity);
    root.setAttribute("data-font-preset", effectiveFont);
    root.setAttribute("data-glass", effectiveGlass === false ? "off" : "on");

    const setOrClear = (prop, val) => {
      if (val !== null && val !== undefined && val !== "") {
        root.style.setProperty(prop, String(val));
      } else {
        root.style.removeProperty(prop);
      }
    };

    setOrClear("--ds-accent", s.accentColor);
    setOrClear("--ds-lime", s.limeColor);
    setOrClear("--ds-radius", s.radius != null ? `${s.radius}px` : "");
    setOrClear("--ds-blur", s.blur != null ? `${s.blur}px` : "");
    setOrClear("--ds-bg-page", s.galleryBgColor || "");
    setOrClear("--ds-bg-card", s.galleryCardBg || "");
    root.setAttribute("data-gallery-active", s.galleryBgColor ? "on" : "off");

    if (s.customBgDataUrl) {
      root.style.setProperty("--ds-bg-image", `url('${s.customBgDataUrl}')`);
    } else if (s.backgroundId) {
      const bg = BACKGROUNDS.find((b) => b.id === s.backgroundId);
      root.style.setProperty("--ds-bg-image", bg && bg.url ? `url('${bg.url}')` : "none");
    } else {
      root.style.removeProperty("--ds-bg-image");
    }

    if (s.bgOpacity != null) {
      root.style.setProperty("--ds-bg-opacity", String(s.bgOpacity));
    } else {
      root.style.removeProperty("--ds-bg-opacity");
    }
    if (s.bgOverlay != null) {
      root.style.setProperty("--ds-bg-overlay", String(s.bgOverlay));
    } else {
      root.style.removeProperty("--ds-bg-overlay");
    }

    if (document.body) {
      document.body.classList.remove("theme-light", "template-light-mode");
      document.body.style.removeProperty("background-color");
      document.body.style.removeProperty("background");
    }

    updateThemeToggleIcons(effectiveMode);
    syncChartJsTheme(effectiveMode, s.accentColor || meta.accent);
    window.dispatchEvent(
      new CustomEvent("agriai:theme-changed", {
        detail: { themeId: meta.id, colorMode: effectiveMode, fontPreset: effectiveFont, density: effectiveDensity },
      })
    );
  }

  function updateThemeToggleIcons(mode) {
    const label = mode === "light" ? "Switch to Dark Mode" : "Switch to Light Mode";
    const btn = document.getElementById("btn-theme-toggle");
    if (btn) {
      btn.title = label;
      btn.setAttribute("aria-label", label);
      if (window.AgriIcons) {
        btn.innerHTML = `${window.AgriIcons.svg(mode === "light" ? "moon" : "sun", "w-4 h-4")}<span class="hidden sm:inline">${mode === "light" ? "Dark" : "Light"}</span>`;
      } else {
        btn.textContent = mode === "light" ? "Dark" : "Light";
      }
    }
    const pubBtn = document.getElementById("public-theme-toggle");
    if (pubBtn) {
      pubBtn.textContent = mode === "light" ? "🌙" : "☀️";
      pubBtn.title = label;
    }
  }

  function syncChartJsTheme(mode, accentHex) {
    if (typeof window.Chart === "undefined") return;
    const isLight = mode === "light";
    const textCol = isLight ? "#2d4636" : "#cfe3d7";
    const gridCol = isLight ? "rgba(15, 23, 42, 0.08)" : "rgba(226, 245, 232, 0.10)";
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
    } catch (e) {}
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
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        committed = { ...defaultState(), ...parsed };
        committed.themeId = resolvePackId(committed.themeId);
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
    const meta = getPackMeta(s.themeId);
    const hasDraft = Boolean(draft);
    const effectiveAccent = s.accentColor || meta.accent;
    const effectiveLime = s.limeColor || meta.lime;
    const effectiveFont = s.fontPreset || meta.defaultFontPreset || "modern";
    const effectiveDensity = s.density || meta.defaultDensity || "comfortable";
    const effectiveGlass = s.glass !== null && s.glass !== undefined ? s.glass : meta.glass;
    const effectiveBg = s.backgroundId || meta.defaultBg;

    const icon = (name, cls = "w-4 h-4") => (window.AgriIcons ? window.AgriIcons.svg(name, cls) : "");

    mount.innerHTML = `
      <section class="os-panel p-5 sm:p-6 space-y-6" aria-labelledby="personalise-heading">
        <!-- Studio Header & Live Draft Toolbar -->
        <div class="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--ds-border)]">
          <div class="space-y-1">
            <div class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--ds-accent)]">
              ${icon("palette", "w-4 h-4")}
              <span>Personalise Appearance</span>
            </div>
            <h2 id="personalise-heading" class="text-xl sm:text-2xl font-bold">Make AgriAI Pro Feel Like Your Own Workspace</h2>
            <p class="text-xs text-[var(--ds-text-muted)] max-w-2xl">
              Choose a coordinated Design Pack, colour accent, light/dark/system mode, typography style, and spacing.
              Appearance changes never modify your saved custom dashboards, agricultural records, or hardware settings.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${hasDraft ? `
              <span class="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40">Previewing Changes</span>
              <button type="button" onclick="AgriTheme.cancelDraft()" class="os-btn-secondary text-xs">Cancel</button>
              <button type="button" onclick="AgriTheme.commitDraft()" class="lime-pill-btn px-4 py-2 text-xs">Apply Changes</button>
            ` : `
              <button type="button" onclick="AgriTheme.resetToDefaults()" class="os-btn-secondary text-xs">Reset to Default AgriAI</button>
            `}
          </div>
        </div>

        <!-- 1. Quick Controls Strip: Appearance Mode, Typography, Density -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <!-- Appearance Mode -->
          <div class="os-subcard p-4 space-y-2.5">
            <div class="text-xs font-bold uppercase tracking-wider text-[var(--ds-text-muted)]">Appearance Mode</div>
            <div class="grid grid-cols-3 gap-1.5" role="group" aria-label="Appearance mode">
              ${[
                { id: "light", label: "Light", icon: "sun" },
                { id: "dark", label: "Dark", icon: "moon" },
                { id: "auto", label: "System", icon: "settings" },
              ].map((m) => {
                const active = s.colorMode === m.id || (m.id === resolveEffectiveColorMode(s) && s.colorMode === "theme-default");
                return `
                  <button type="button" aria-pressed="${s.colorMode === m.id}" onclick="AgriTheme.updateDraft({colorMode: '${m.id}'})"
                    class="py-2 px-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${s.colorMode === m.id ? "bg-[var(--ds-accent)] text-white border-[var(--ds-accent)]" : "border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]"}">
                    ${icon(m.icon, "w-3.5 h-3.5")}
                    <span>${m.label}</span>
                  </button>
                `;
              }).join("")}
            </div>
            <button type="button" onclick="AgriTheme.updateDraft({colorMode: 'theme-default'})"
              class="text-[11px] font-medium ${s.colorMode === "theme-default" ? "text-[var(--ds-accent)] font-bold" : "text-[var(--ds-text-muted)] hover:underline"}">
              Use Pack Recommended Mode (${meta.defaultMode})
            </button>
          </div>

          <!-- Typography Preset -->
          <div class="os-subcard p-4 space-y-2.5">
            <div class="text-xs font-bold uppercase tracking-wider text-[var(--ds-text-muted)]">Typography</div>
            <div class="grid grid-cols-3 gap-1.5" role="group" aria-label="Typography style">
              ${TYPOGRAPHY_PRESETS.map((tp) => {
                const active = effectiveFont === tp.id;
                return `
                  <button type="button" aria-pressed="${active}" onclick="AgriTheme.updateDraft({fontPreset: '${tp.id}'})"
                    class="py-2 px-2 rounded-xl border text-xs font-semibold transition-all ${active ? "bg-[var(--ds-accent)] text-white border-[var(--ds-accent)]" : "border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]"}"
                    title="${tp.desc}">
                    ${tp.name}
                  </button>
                `;
              }).join("")}
            </div>
            <p class="text-[11px] text-[var(--ds-text-muted)]">${(TYPOGRAPHY_PRESETS.find((t) => t.id === effectiveFont) || TYPOGRAPHY_PRESETS[1]).desc}</p>
          </div>

          <!-- Interface Density -->
          <div class="os-subcard p-4 space-y-2.5">
            <div class="text-xs font-bold uppercase tracking-wider text-[var(--ds-text-muted)]">Layout Density</div>
            <div class="grid grid-cols-2 gap-1.5" role="group" aria-label="Layout density">
              ${DENSITY_OPTIONS.map((d) => {
                const active = effectiveDensity === d.id;
                return `
                  <button type="button" aria-pressed="${active}" onclick="AgriTheme.updateDraft({density: '${d.id}'})"
                    class="py-2 px-3 rounded-xl border text-xs font-semibold transition-all ${active ? "bg-[var(--ds-accent)] text-white border-[var(--ds-accent)]" : "border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]"}">
                    ${d.name}
                  </button>
                `;
              }).join("")}
            </div>
            <p class="text-[11px] text-[var(--ds-text-muted)]">${(DENSITY_OPTIONS.find((d) => d.id === effectiveDensity) || DENSITY_OPTIONS[0]).desc}</p>
          </div>
        </div>

        <!-- 2. Eight Coordinated Design Packs -->
        <div class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold">8 Coordinated Design Packs</h3>
              <p class="text-xs text-[var(--ds-text-muted)]">Each pack coordinates colours, typography, surface elevation, spacing &amp; field backdrop.</p>
            </div>
            <span class="text-xs text-[var(--ds-text-muted)]">Active: <strong class="text-[var(--ds-accent)]">${meta.name}</strong></span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            ${DESIGN_PACKS.map((p) => {
              const active = meta.id === p.id;
              return `
                <article class="rounded-2xl border p-3.5 flex flex-col justify-between gap-3 transition-all ${active ? "border-[var(--ds-accent)] ring-2 ring-[var(--ds-accent-soft)] bg-[var(--ds-bg-subtle)]" : "border-[var(--ds-border)] bg-[var(--ds-bg-subcard)]"}">
                  <!-- Mini Coordinated Preview Banner -->
                  <div class="space-y-2.5">
                    <div class="rounded-xl p-2.5 border border-white/10 space-y-1.5" style="background:${p.swatches[0]};color:${p.swatches[3]};">
                      <div class="flex items-center justify-between">
                        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full" style="background:${p.swatches[1]};color:#ffffff;">${p.badge}</span>
                        <span class="w-2.5 h-2.5 rounded-full" style="background:${p.swatches[2]}"></span>
                      </div>
                      <div class="grid grid-cols-3 gap-1 pt-1 opacity-90">
                        <div class="h-3 rounded" style="background:${p.swatches[1]}33;"></div>
                        <div class="h-3 rounded" style="background:${p.swatches[2]}33;"></div>
                        <div class="h-3 rounded" style="background:${p.swatches[3]}22;"></div>
                      </div>
                    </div>

                    <div class="flex items-center justify-between gap-2">
                      <span class="font-bold text-sm">${p.name}</span>
                      <span class="text-[10px] uppercase tracking-wide text-[var(--ds-text-muted)]">${p.defaultMode}</span>
                    </div>
                    <p class="text-[11px] text-[var(--ds-text-muted)] leading-relaxed">${p.tagline}</p>
                  </div>

                  <div class="flex items-center justify-between gap-2 pt-2 border-t border-[var(--ds-border)]">
                    <div class="flex items-center gap-1" aria-hidden="true">
                      ${p.swatches.map((c) => `<span class="w-3.5 h-3.5 rounded-full border border-white/25" style="background:${c}"></span>`).join("")}
                    </div>
                    <div class="flex items-center gap-1.5">
                      <button type="button" onclick="AgriTheme.previewTheme('${p.id}')" class="px-2.5 py-1 rounded-lg border border-[var(--ds-border)] text-[11px] font-medium hover:bg-[var(--ds-bg-subtle)]">Preview</button>
                      <button type="button" onclick="AgriTheme.applyTheme('${p.id}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${active && !hasDraft ? "bg-[var(--ds-accent)] text-white" : "bg-[var(--ds-accent-soft)] text-[var(--ds-accent)] hover:bg-[var(--ds-accent)] hover:text-white"}">${active && !hasDraft ? "Active" : "Apply"}</button>
                    </div>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        </div>

        <!-- 3. Curated Colour Swatches + Custom Accent -->
        <div class="os-subcard p-4 flex flex-wrap items-center justify-between gap-4">
          <div class="space-y-1">
            <div class="text-xs font-bold">Colour Accent Palette</div>
            <div class="text-[11px] text-[var(--ds-text-muted)]">Select a tested agronomic palette or pick a custom accent highlight.</div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${CURATED_PALETTES.map((pal) => {
              const selected = effectiveAccent.toLowerCase() === pal.accent.toLowerCase();
              return `
                <button type="button" onclick="AgriTheme.updateDraft({accentColor: '${pal.accent}', limeColor: '${pal.lime}'})"
                  class="px-3 py-1.5 rounded-full border text-xs font-medium flex items-center gap-2 transition-all ${selected ? "border-[var(--ds-accent)] bg-[var(--ds-accent-soft)] font-bold" : "border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]"}">
                  <span class="w-3.5 h-3.5 rounded-full" style="background:${pal.accent}"></span>
                  <span>${pal.name}</span>
                </button>
              `;
            }).join("")}
            <label class="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--ds-border)] text-xs">
              <span>Custom:</span>
              <input type="color" aria-label="Custom accent colour" value="${effectiveAccent}" onchange="AgriTheme.updateDraft({accentColor: this.value})" class="w-6 h-6 rounded border-0 bg-transparent"/>
            </label>
          </div>
        </div>

        <!-- 4. Advanced Visual Options (Collapsed by default for ordinary users) -->
        <details class="os-subcard p-4">
          <summary class="text-xs font-bold cursor-pointer select-none flex items-center justify-between">
            <span>Advanced Surface &amp; Field Backdrop Controls</span>
            <span class="text-[11px] font-normal text-[var(--ds-text-muted)]">Optional fine-tuning</span>
          </summary>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 mt-3 border-t border-[var(--ds-border)] text-xs">
            <div class="space-y-2">
              <label class="flex items-center justify-between cursor-pointer">
                <span>Frosted Glass Blur</span>
                <input type="checkbox" ${effectiveGlass !== false ? "checked" : ""} onchange="AgriTheme.updateDraft({glass: this.checked})"/>
              </label>
              <label class="block space-y-1">
                <span>Backdrop Scenery</span>
                <select onchange="AgriTheme.updateDraft({backgroundId: this.value, customBgDataUrl: ''})" class="ds-input w-full px-2.5 py-1.5 text-xs">
                  ${BACKGROUNDS.map((b) => `<option value="${b.id}" ${effectiveBg === b.id && !s.customBgDataUrl ? "selected" : ""}>${b.name}</option>`).join("")}
                </select>
              </label>
            </div>
            <div class="space-y-2">
              <label class="block space-y-1">
                <span>Backdrop Brightness (${Math.round((s.bgOpacity ?? 0.78) * 100)}%)</span>
                <input type="range" min="0" max="1" step="0.05" value="${s.bgOpacity ?? 0.78}" oninput="AgriTheme.updateDraft({bgOpacity: Number(this.value)})" class="w-full accent-emerald-500"/>
              </label>
              <label class="block space-y-1">
                <span>Text Size Scale (${Math.round((s.fontScale || 1) * 100)}%)</span>
                <input type="range" min="0.9" max="1.15" step="0.05" value="${s.fontScale || 1}" oninput="AgriTheme.updateDraft({fontScale: Number(this.value)})" class="w-full accent-emerald-500"/>
              </label>
            </div>
            <div class="space-y-2">
              <label class="block space-y-1">
                <span>Upload Custom Field Wallpaper (max 4 MB)</span>
                <input type="file" accept="image/*" onchange="AgriTheme.handleBackgroundUpload(this.files && this.files[0])" class="text-xs w-full"/>
              </label>
              <button type="button" onclick="AgriTheme.updateDraft({accentColor: '', limeColor: '', radius: null, blur: null, backgroundId: '', customBgDataUrl: '', bgOpacity: null, bgOverlay: null, glass: null, galleryBgColor: '', galleryCardBg: ''})"
                class="text-[11px] font-semibold text-[var(--ds-accent)] hover:underline">Clear custom overrides</button>
            </div>
          </div>
        </details>
      </section>
    `;
  }

  window.AgriTheme = {
    DESIGN_PACKS,
    CORE_THEMES: DESIGN_PACKS,
    CURATED_PALETTES,
    TYPOGRAPHY_PRESETS,
    DENSITY_OPTIONS,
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
      return DESIGN_PACKS.slice();
    },

    previewTheme(themeId) {
      const meta = getPackMeta(themeId);
      draft = {
        ...(draft || committed),
        themeId: meta.id,
        colorMode: "theme-default",
        fontPreset: meta.defaultFontPreset,
        density: meta.defaultDensity,
        glass: null,
        galleryBgColor: "",
        galleryCardBg: "",
        accentColor: "",
        limeColor: "",
        radius: null,
        blur: null,
        backgroundId: "",
        customBgDataUrl: "",
        bgOpacity: null,
        bgOverlay: null,
      };
      applyStateToDOM(draft);
      renderStudioPanel();
    },

    applyTheme(themeId, persistRemote = true) {
      const meta = getPackMeta(themeId);
      draft = null;
      committed = {
        ...committed,
        themeId: meta.id,
        colorMode: "theme-default",
        fontPreset: meta.defaultFontPreset || committed.fontPreset,
        density: meta.defaultDensity || committed.density,
        glass: null,
        galleryBgColor: "",
        galleryCardBg: "",
        accentColor: "",
        limeColor: "",
        radius: null,
        blur: null,
        backgroundId: "",
        customBgDataUrl: "",
        bgOpacity: null,
        bgOverlay: null,
      };
      applyStateToDOM(committed);
      persistLocal();
      if (persistRemote) persistBackend();
      renderStudioPanel();
      if (window.showToast) window.showToast(`Design pack applied: ${meta.name}`, "success");
    },

    updateDraft(patch) {
      draft = { ...(draft || committed), ...(patch || {}) };
      if (patch && patch.themeId) {
        draft.themeId = resolvePackId(patch.themeId);
      }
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
      if (window.showToast) window.showToast("Appearance preferences saved.", "success");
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
      if (window.showToast) window.showToast("Restored default AgriAI Signature appearance.", "info");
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
      committed.themeId = resolvePackId(committed.themeId);
      draft = null;
      applyStateToDOM(committed);
      persistLocal();
      renderStudioPanel();
    },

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

  window.toggleAppTheme = function () {
    window.AgriTheme.toggleColorMode();
  };
})();
