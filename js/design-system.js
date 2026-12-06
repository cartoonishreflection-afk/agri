/* ============================================================================
   AgriAI Pro — Personalise Appearance Studio, Glassmorphism & Background Engine
   (js/design-system.js)
   Combines Frosted Glassmorphism + UI UX Pro Max Design Intelligence:
   - 8 Coordinated Design Packs (AgriAI Signature, Enterprise, Research,
     Minimal, Nature, Midnight, Modern, Professional Light)
   - Appearance Modes: Light, Dark, System (OS prefers-color-scheme live sync)
   - Typography Presets: Simple, Modern, Classic
   - Density Presets: Comfortable, Compact
   - Independent IndexedDB Background Storage (JPG/JPEG/PNG/WebP, preview before
     apply, position, cover/contain/original sizing, fixed/scroll, blur, opacity,
     overlay, remove & restore default, built-in photo + vector backdrops)
   - Strictly presentation-only & isolated from Landing Page (#public-shell).
   ============================================================================ */

(function () {
  const STORAGE_KEY = "agriai_design_system_v2";
  const LEGACY_STORAGE_KEY = "agriai_design_system_v1";
  const BG_PREFS_KEY = "agriai_bg_prefs_v1";
  const MAX_BG_BYTES = 8 * 1024 * 1024;
  const ALLOWED_BG_MIMES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
  const ALLOWED_BG_EXT_RE = /\.(jpe?g|png|webp)$/i;

  const DESIGN_PACKS = [
    {
      id: "agri-emerald",
      alias: "agriai-signature",
      name: "AgriAI Signature",
      badge: "Default Reference",
      defaultMode: "dark",
      defaultFontPreset: "modern",
      defaultDensity: "comfortable",
      defaultStyleMode: "glass",
      tagline: "Deep olive-emerald frosted glass over sunlit agricultural terrain with lime action highlights.",
      swatches: ["#0a1b12", "#10b981", "#a3e635", "#f3f9f5"],
      defaultBg: "emerald-fields",
      accent: "#10b981",
      lime: "#a3e635",
      radius: 18,
      blur: 20,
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
      defaultStyleMode: "glass",
      tagline: "High-trust smoked slate frosted surfaces, structured hierarchy & executive clarity.",
      swatches: ["#0c121b", "#22c55e", "#3b82f6", "#f8fafc"],
      defaultBg: "scientific-grid",
      accent: "#22c55e",
      lime: "#84cc16",
      radius: 12,
      blur: 14,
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
      defaultStyleMode: "glass",
      tagline: "Precision cyan-slate analytical glass panels with tabular monospace telemetry.",
      swatches: ["#06121c", "#0ea5e9", "#34d399", "#eff8ff"],
      defaultBg: "scientific-grid",
      accent: "#0ea5e9",
      lime: "#34d399",
      radius: 12,
      blur: 16,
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
      defaultStyleMode: "minimal",
      tagline: "Airy translucent sage-ivory glass panes, crisp hairline borders & distraction-free legibility.",
      swatches: ["#f5f7f5", "#0f766e", "#65a30d", "#112018"],
      defaultBg: "greenhouse-canopy",
      accent: "#0f766e",
      lime: "#65a30d",
      radius: 12,
      blur: 14,
      glass: true,
    },
    {
      id: "natural-earth",
      alias: "nature",
      name: "Nature",
      badge: "Organic Warmth",
      defaultMode: "light",
      defaultFontPreset: "classic",
      defaultDensity: "comfortable",
      defaultStyleMode: "glass",
      tagline: "Warm sunlit loam glass panels, forest pine accents & editorial botanical typography.",
      swatches: ["#f3efe6", "#2f6b3f", "#65a30d", "#1d291f"],
      defaultBg: "himraksha-terraces",
      accent: "#2f6b3f",
      lime: "#65a30d",
      radius: 16,
      blur: 16,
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
      defaultStyleMode: "oled",
      tagline: "Low-glare OLED dark glass console engineered for late-night pump & perimeter watches.",
      swatches: ["#040911", "#22c55e", "#38bdf8", "#eef6fc"],
      defaultBg: "midnight-farm",
      accent: "#22c55e",
      lime: "#a3e635",
      radius: 14,
      blur: 18,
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
      defaultStyleMode: "glass",
      tagline: "Luminous multi-layered polyhouse acrylic panels over panoramic rural landscapes.",
      swatches: ["#071915", "#10b981", "#bef264", "#f7fcf9"],
      defaultBg: "rural-smart-village",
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
      defaultStyleMode: "minimal",
      tagline: "Crisp daylight enterprise ivory translucent surfaces with deep emerald controls.",
      swatches: ["#f0f4f1", "#15803d", "#0369a1", "#0f2417"],
      defaultBg: "emerald-fields",
      accent: "#15803d",
      lime: "#65a30d",
      radius: 12,
      blur: 12,
      glass: true,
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
    { id: "simple", name: "Simple", desc: "Clean neutral sans-serif for effortless readability" },
    { id: "modern", name: "Modern", desc: "Crisp geometric headings with tabular sensor numerals" },
    { id: "classic", name: "Classic", desc: "Warm editorial serif headings paired with readable body text" },
  ];

  const DENSITY_OPTIONS = [
    { id: "comfortable", name: "Comfortable", desc: "Balanced breathing room across glass panels" },
    { id: "compact", name: "Compact", desc: "Higher telemetry density for wide operational screens" },
  ];

  const STYLE_MODES = [
    { id: "auto", name: "Template Default" },
    { id: "glass", name: "Frosted Glass" },
    { id: "clay", name: "Soft Clay Glass" },
    { id: "neu", name: "Tactile Neumorphic" },
    { id: "brutalist", name: "Editorial Brutalist" },
    { id: "minimal", name: "Swiss Minimal" },
    { id: "oled", name: "OLED Night Glass" },
  ];

  const BACKGROUNDS = [
    { id: "himraksha-terraces", name: "Himraksha Mist Terraces", kind: "Photo", url: "assets/images/himraksha-terraces.jpg" },
    { id: "greenhouse-canopy-photo", name: "Sunlit Glasshouse Bay", kind: "Photo", url: "assets/images/greenhouse-canopy.jpg" },
    { id: "precision-irrigation", name: "Drip Irrigation Rows", kind: "Photo", url: "assets/images/precision-irrigation.jpg" },
    { id: "solar-microgrid-farm", name: "Agrivoltaic Solar Farm", kind: "Photo", url: "assets/images/solar-microgrid-farm.jpg" },
    { id: "rural-smart-village", name: "Smart Agricultural Village", kind: "Photo", url: "assets/images/rural-smart-village.jpg" },
    { id: "fertile-soil-crops", name: "Fertile Soil & Sprout", kind: "Photo", url: "assets/images/fertile-soil-crops.jpg" },
    { id: "emerald-fields", name: "Terraced Emerald Fields", kind: "Vector", url: "assets/backgrounds/emerald-fields.svg" },
    { id: "earth-terraces", name: "Sunlit Earth Terraces", kind: "Vector", url: "assets/backgrounds/earth-terraces.svg" },
    { id: "greenhouse-canopy", name: "Polyhouse Canopy", kind: "Vector", url: "assets/backgrounds/greenhouse-canopy.svg" },
    { id: "midnight-farm", name: "Nocturnal Field Skyline", kind: "Vector", url: "assets/backgrounds/midnight-farm.svg" },
    { id: "scientific-grid", name: "Precision Topography Grid", kind: "Vector", url: "assets/backgrounds/scientific-grid.svg" },
    { id: "village-landscape", name: "Smart Village Valley", kind: "Vector", url: "assets/backgrounds/village-landscape.svg" },
    { id: "none", name: "Clean Solid Surface", kind: "Solid", url: "" },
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
      version: 3,
      themeId: "agri-emerald",
      colorMode: "theme-default", // 'theme-default' | 'light' | 'dark' | 'auto'
      accentColor: "",
      limeColor: "",
      fontPreset: "modern", // 'simple' | 'modern' | 'classic'
      density: "", // '' -> pack default | 'comfortable' | 'compact'
      styleMode: "auto", // 'auto' | 'glass' | 'clay' | 'neu' | 'brutalist' | 'minimal' | 'oled'
      glass: null,
      radius: null,
      blur: null,
      fontScale: 1.0,
      galleryBgColor: "",
      galleryCardBg: "",
    };
  }

  function defaultBgPrefs() {
    return {
      version: 1,
      mode: "built-in", // 'built-in' | 'custom' | 'none'
      builtInId: "emerald-fields",
      position: "center center",
      size: "cover", // 'cover' | 'contain' | 'auto'
      attachment: "fixed", // 'fixed' | 'scroll'
      opacity: 0.78,
      overlay: 0.44,
      blur: 0,
      customMeta: { fileName: "", mimeType: "", fileSize: 0 },
    };
  }

  let committed = defaultState();
  let draft = null;
  let bgPrefs = defaultBgPrefs();
  let loadedCustomBgDataUrl = "";
  let stagedUpload = null; // { dataUrl, fileName, mimeType, fileSize }
  let uploadErrorMsg = "";
  let templateStyleOverride = "";
  let templateDefaultBg = "";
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

  function resolveActiveBackgroundUrl() {
    if (stagedUpload && stagedUpload.dataUrl) {
      return stagedUpload.dataUrl;
    }
    if (bgPrefs.mode === "custom" && loadedCustomBgDataUrl) {
      return loadedCustomBgDataUrl;
    }
    if (bgPrefs.mode === "none") {
      return "";
    }
    const chosenId = bgPrefs.builtInId || templateDefaultBg || getPackMeta(getActiveOrDraft().themeId).defaultBg;
    const found = BACKGROUNDS.find((b) => b.id === chosenId);
    return found ? found.url : "assets/backgrounds/emerald-fields.svg";
  }

  function applyStateToDOM(stateObj) {
    const s = stateObj || committed;
    const meta = getPackMeta(s.themeId);
    const root = document.documentElement;
    const effectiveMode = resolveEffectiveColorMode(s);
    const effectiveDensity = s.density || meta.defaultDensity || "comfortable";
    const effectiveFont = s.fontPreset || meta.defaultFontPreset || "modern";
    const effectiveGlass = s.glass !== null && s.glass !== undefined ? s.glass : meta.glass;
    const effectiveStyle =
      s.styleMode && s.styleMode !== "auto"
        ? s.styleMode
        : templateStyleOverride || meta.defaultStyleMode || "glass";

    root.setAttribute("data-ds-theme", meta.id);
    root.setAttribute("data-color-mode", effectiveMode);
    root.setAttribute("data-density", effectiveDensity);
    root.setAttribute("data-font-preset", effectiveFont);
    root.setAttribute("data-glass", effectiveGlass === false ? "off" : "on");
    root.setAttribute("data-style-mode", effectiveStyle);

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
    setOrClear("--ds-font-scale", s.fontScale && s.fontScale !== 1 ? String(s.fontScale) : "");
    setOrClear("--ds-bg-page", s.galleryBgColor || "");
    setOrClear("--ds-bg-card", s.galleryCardBg || "");
    root.setAttribute("data-gallery-active", s.galleryBgColor ? "on" : "off");

    // Independent Background Layer Variables (leading slash prevents /css/ relative 404 inside stylesheets)
    const bgUrl = resolveActiveBackgroundUrl();
    const cssBgUrl =
      bgUrl && !bgUrl.startsWith("data:") && !bgUrl.startsWith("blob:") && !bgUrl.startsWith("http") && !bgUrl.startsWith("/")
        ? `/${bgUrl}`
        : bgUrl;
    root.style.setProperty("--ds-bg-image", cssBgUrl ? `url('${cssBgUrl}')` : "none");
    root.style.setProperty("--ds-bg-position", bgPrefs.position || "center center");
    root.style.setProperty("--ds-bg-size", bgPrefs.size || "cover");
    root.style.setProperty("--ds-bg-attachment", bgPrefs.attachment || "fixed");
    root.style.setProperty("--ds-bg-opacity", String(bgPrefs.opacity ?? 0.78));
    root.style.setProperty("--ds-bg-overlay", String(bgPrefs.overlay ?? 0.44));
    root.style.setProperty("--ds-bg-blur", `${Number(bgPrefs.blur || 0)}px`);

    if (document.body) {
      document.body.classList.remove("theme-light", "template-light-mode");
      document.body.style.removeProperty("background-color");
      document.body.style.removeProperty("background");
    }

    updateThemeToggleIcons(effectiveMode);
    syncChartJsTheme(effectiveMode, s.accentColor || meta.accent);
    window.dispatchEvent(
      new CustomEvent("agriai:theme-changed", {
        detail: {
          themeId: meta.id,
          colorMode: effectiveMode,
          fontPreset: effectiveFont,
          density: effectiveDensity,
          styleMode: effectiveStyle,
        },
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

  function syncChartJsTheme(mode) {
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
      // Strip any accidental huge image blobs so localStorage stays lean
      const sanitized = { ...committed };
      delete sanitized.customBgDataUrl;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
    } catch (e) {}
  }

  function persistBgPrefsLocal() {
    try {
      localStorage.setItem(BG_PREFS_KEY, JSON.stringify(bgPrefs));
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

  async function persistBgPrefsBackend() {
    if (window.AgriAuth && window.AgriAuth.isAuthenticated && window.AgriAuth.isAuthenticated()) {
      try {
        await fetch("/api/user/preferences", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ key: "backgroundPrefs", value: bgPrefs }),
        });
      } catch (e) {}
    }
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.customBgDataUrl && parsed.customBgDataUrl.length > 0 && window.AgriDB && window.AgriDB.Backgrounds) {
          // One-time migration of legacy base64 out of localStorage into IndexedDB
          const legacyData = parsed.customBgDataUrl;
          delete parsed.customBgDataUrl;
          window.AgriDB.Backgrounds.saveCustomImage(legacyData, { fileName: "Migrated Wallpaper" }).catch(() => {});
          bgPrefs.mode = "custom";
          persistBgPrefsLocal();
        }
        committed = { ...defaultState(), ...parsed };
        committed.themeId = resolvePackId(committed.themeId);
      }
    } catch (e) {
      committed = defaultState();
    }

    try {
      const rawBg = localStorage.getItem(BG_PREFS_KEY);
      if (rawBg) {
        bgPrefs = { ...defaultBgPrefs(), ...JSON.parse(rawBg) };
      }
    } catch (e) {
      bgPrefs = defaultBgPrefs();
    }
  }

  async function hydrateCustomBackgroundFromIDB() {
    if (!window.AgriDB || !window.AgriDB.Backgrounds) return;
    const rec = await window.AgriDB.Backgrounds.getCustomImage();
    if (rec && rec.dataUrl) {
      loadedCustomBgDataUrl = rec.dataUrl;
      bgPrefs.customMeta = {
        fileName: rec.fileName || "Custom Wallpaper",
        mimeType: rec.mimeType || "image/jpeg",
        fileSize: rec.fileSize || 0,
      };
      if (bgPrefs.mode === "custom") {
        applyStateToDOM(getActiveOrDraft());
      }
      renderStudioPanel();
    }
  }

  function getActiveOrDraft() {
    return draft || committed;
  }

  function formatBytes(bytes) {
    if (!bytes) return "";
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function renderStudioPanel() {
    const mount = document.getElementById("ds-theme-studio-root");
    if (!mount) return;
    const s = getActiveOrDraft();
    const meta = getPackMeta(s.themeId);
    const hasDraft = Boolean(draft);
    const effectiveAccent = s.accentColor || meta.accent;
    const effectiveFont = s.fontPreset || meta.defaultFontPreset || "modern";
    const effectiveDensity = s.density || meta.defaultDensity || "comfortable";
    const effectiveGlass = s.glass !== null && s.glass !== undefined ? s.glass : meta.glass;
    const effectiveStyle = s.styleMode || "auto";

    const icon = (name, cls = "w-4 h-4") => (window.AgriIcons ? window.AgriIcons.svg(name, cls) : "");
    const activeBgThumbUrl = resolveActiveBackgroundUrl();

    mount.innerHTML = `
      <section class="os-panel p-5 sm:p-6 space-y-6" aria-labelledby="personalise-heading">
        <!-- Studio Header & Live Draft Toolbar -->
        <div class="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--ds-border)]">
          <div class="space-y-1">
            <div class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--ds-accent)]">
              ${icon("palette", "w-4 h-4")}
              <span>Personalise Appearance &amp; Background Studio</span>
            </div>
            <h2 id="personalise-heading" class="text-xl sm:text-2xl font-bold">Make AgriAI Pro Feel Like Your Own Workspace</h2>
            <p class="text-xs text-[var(--ds-text-muted)] max-w-2xl">
              Select a Glassmorphism Design Pack, accent swatches, Light/Dark/System mode, typography, spacing, and a persisted personal field background.
              Appearance changes never modify your saved custom dashboards, agricultural records, or hardware settings.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${hasDraft ? `
              <span class="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40">Previewing Changes</span>
              <button type="button" onclick="AgriTheme.cancelDraft()" class="os-btn-secondary text-xs">Cancel</button>
              <button type="button" onclick="AgriTheme.commitDraft()" class="lime-pill-btn px-4 py-2 text-xs">Apply Changes</button>
            ` : `
              <button type="button" onclick="AgriTheme.resetToDefaults()" class="os-btn-secondary text-xs">Reset Appearance</button>
            `}
          </div>
        </div>

        <!-- 1. Quick Controls Strip: Appearance Mode, Typography, Density -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div class="os-subcard p-4 space-y-2.5">
            <div class="text-xs font-bold uppercase tracking-wider text-[var(--ds-text-muted)]">Appearance Mode</div>
            <div class="grid grid-cols-3 gap-1.5" role="group" aria-label="Appearance mode">
              ${[
                { id: "light", label: "Light", icon: "sun" },
                { id: "dark", label: "Dark", icon: "moon" },
                { id: "auto", label: "System", icon: "settings" },
              ].map((m) => `
                <button type="button" aria-pressed="${s.colorMode === m.id}" onclick="AgriTheme.updateDraft({colorMode: '${m.id}'})"
                  class="py-2 px-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${s.colorMode === m.id ? "bg-[var(--ds-accent)] text-white border-[var(--ds-accent)]" : "border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]"}">
                  ${icon(m.icon, "w-3.5 h-3.5")}
                  <span>${m.label}</span>
                </button>
              `).join("")}
            </div>
            <button type="button" onclick="AgriTheme.updateDraft({colorMode: 'theme-default'})"
              class="text-[11px] font-medium ${s.colorMode === "theme-default" ? "text-[var(--ds-accent)] font-bold" : "text-[var(--ds-text-muted)] hover:underline"}">
              Use Pack Recommended Mode (${meta.defaultMode})
            </button>
          </div>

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
              <p class="text-xs text-[var(--ds-text-muted)]">Each pack coordinates glass translucency, colours, typography, spacing &amp; atmosphere without erasing uploaded backgrounds.</p>
            </div>
            <span class="text-xs text-[var(--ds-text-muted)]">Active: <strong class="text-[var(--ds-accent)]">${meta.name}</strong></span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            ${DESIGN_PACKS.map((p) => {
              const active = meta.id === p.id;
              return `
                <article class="rounded-2xl border p-3.5 flex flex-col justify-between gap-3 transition-all ${active ? "border-[var(--ds-accent)] ring-2 ring-[var(--ds-accent-soft)] bg-[var(--ds-bg-subtle)]" : "border-[var(--ds-border)] bg-[var(--ds-bg-subcard)]"}">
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

        <!-- 4. Dedicated Background Customisation & IndexedDB Upload Studio -->
        <div id="background-customisation-panel" class="os-subcard p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--ds-border)]">
            <div class="space-y-1">
              <div class="flex items-center gap-2">
                ${icon("image", "w-4 h-4 text-[var(--ds-accent)]")}
                <h3 class="text-sm font-bold">Background Customisation &amp; Personal Wallpaper</h3>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[var(--ds-accent-soft)] text-[var(--ds-accent)]">IndexedDB Persisted</span>
              </div>
              <p class="text-[11px] text-[var(--ds-text-muted)]">
                Upload your own farm photograph (JPG, JPEG, PNG, WebP up to 8 MB) with live preview before applying, or select built-in landscapes. Stored locally in IndexedDB and preserved across theme &amp; template changes.
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-2 text-xs">
              ${loadedCustomBgDataUrl ? `
                <button type="button" onclick="AgriTheme.removeCustomBackground()" class="px-3 py-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 text-rose-300 font-semibold hover:bg-rose-500/25">Remove Uploaded Image</button>
              ` : ""}
              <button type="button" onclick="AgriTheme.restoreDefaultBackground()" class="os-btn-secondary text-xs">Restore Default Background</button>
            </div>
          </div>

          ${uploadErrorMsg ? `
            <div role="alert" class="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300 font-medium flex items-center justify-between">
              <span>${uploadErrorMsg}</span>
              <button type="button" onclick="AgriTheme.clearUploadError()" class="underline text-[11px]">Dismiss</button>
            </div>
          ` : ""}

          ${stagedUpload ? `
            <div class="p-4 rounded-2xl border-2 border-[var(--ds-lime)] bg-[var(--ds-bg-subtle)] space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="text-xs">
                  <strong class="text-[var(--ds-lime)]">Staged Background Preview:</strong>
                  <span class="font-mono ml-1">${stagedUpload.fileName} (${formatBytes(stagedUpload.fileSize)})</span>
                </div>
                <div class="flex items-center gap-2">
                  <button type="button" onclick="AgriTheme.cancelStagedUpload()" class="os-btn-secondary text-xs">Cancel Preview</button>
                  <button type="button" id="btn-apply-staged-bg" onclick="AgriTheme.applyStagedUpload()" class="lime-pill-btn px-4 py-1.5 text-xs">Apply Background</button>
                </div>
              </div>
              <div class="h-32 rounded-xl overflow-hidden border border-[var(--ds-border)]">
                <img src="${stagedUpload.dataUrl}" alt="Staged wallpaper preview" class="w-full h-full object-cover"/>
              </div>
            </div>
          ` : ""}

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <!-- Left: Upload Control + Active Preview Tile -->
            <div class="lg:col-span-4 space-y-3">
              <label for="custom-bg-file-input" class="block p-4 rounded-2xl border-2 border-dashed border-[var(--ds-border-strong)] hover:border-[var(--ds-accent)] cursor-pointer text-center space-y-1.5 bg-[var(--ds-bg-subtle)]">
                <span class="block text-xs font-bold">Upload Personal Background</span>
                <span class="block text-[11px] text-[var(--ds-text-muted)]">JPG, JPEG, PNG or WebP · Max 8 MB</span>
                <input id="custom-bg-file-input" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onchange="AgriTheme.handleBackgroundUpload(this.files && this.files[0]); this.value='';" class="sr-only"/>
              </label>

              <div class="rounded-xl overflow-hidden border border-[var(--ds-border)] h-28 relative bg-[var(--ds-bg-page)]">
                ${activeBgThumbUrl ? `<img src="${activeBgThumbUrl}" alt="Current workspace background preview" class="w-full h-full" style="object-fit:${bgPrefs.size === 'contain' ? 'contain' : 'cover'};opacity:${bgPrefs.opacity};"/>` : `<div class="w-full h-full flex items-center justify-center text-[11px] text-[var(--ds-text-muted)]">Clean Solid Surface</div>`}
                <div class="absolute bottom-2 left-2 right-2 px-2.5 py-1 rounded-lg bg-black/55 backdrop-blur-md text-[10px] text-white flex items-center justify-between">
                  <span class="truncate font-semibold">${bgPrefs.mode === "custom" && loadedCustomBgDataUrl ? (bgPrefs.customMeta.fileName || "Custom Upload") : bgPrefs.mode === "none" ? "Solid Surface" : (BACKGROUNDS.find((b) => b.id === bgPrefs.builtInId)?.name || "Default Field")}</span>
                  <span class="font-mono uppercase">${bgPrefs.size}</span>
                </div>
              </div>
            </div>

            <!-- Right: Fine Positioning, Sizing, Scroll Behaviour, Opacity, Overlay & Blur -->
            <div class="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              <label class="block space-y-1">
                <span class="font-semibold text-[var(--ds-text-muted)]">Position</span>
                <select id="bg-pos-select" onchange="AgriTheme.updateBgPrefs({position: this.value})" class="ds-input w-full px-2.5 py-1.5 text-xs">
                  ${[
                    ["center center", "Center"],
                    ["top center", "Top"],
                    ["bottom center", "Bottom"],
                    ["left center", "Left"],
                    ["right center", "Right"],
                  ].map(([val, lbl]) => `<option value="${val}" ${bgPrefs.position === val ? "selected" : ""}>${lbl}</option>`).join("")}
                </select>
              </label>

              <label class="block space-y-1">
                <span class="font-semibold text-[var(--ds-text-muted)]">Image Sizing</span>
                <select id="bg-size-select" onchange="AgriTheme.updateBgPrefs({size: this.value})" class="ds-input w-full px-2.5 py-1.5 text-xs">
                  <option value="cover" ${bgPrefs.size === "cover" ? "selected" : ""}>Cover (Fill Screen)</option>
                  <option value="contain" ${bgPrefs.size === "contain" ? "selected" : ""}>Contain (Fit Full Photo)</option>
                  <option value="auto" ${bgPrefs.size === "auto" ? "selected" : ""}>Original Size</option>
                </select>
              </label>

              <label class="block space-y-1">
                <span class="font-semibold text-[var(--ds-text-muted)]">Scroll Behaviour</span>
                <select id="bg-attach-select" onchange="AgriTheme.updateBgPrefs({attachment: this.value})" class="ds-input w-full px-2.5 py-1.5 text-xs">
                  <option value="fixed" ${bgPrefs.attachment === "fixed" ? "selected" : ""}>Fixed Parallax Layer</option>
                  <option value="scroll" ${bgPrefs.attachment === "scroll" ? "selected" : ""}>Scroll With View</option>
                </select>
              </label>

              <label class="block space-y-1">
                <span class="font-semibold text-[var(--ds-text-muted)]">Opacity (${Math.round((bgPrefs.opacity ?? 0.78) * 100)}%)</span>
                <input id="bg-opacity-range" type="range" min="0" max="1" step="0.05" value="${bgPrefs.opacity ?? 0.78}" oninput="AgriTheme.updateBgPrefs({opacity: Number(this.value)})" class="w-full accent-emerald-500"/>
              </label>

              <label class="block space-y-1">
                <span class="font-semibold text-[var(--ds-text-muted)]">Contrast Overlay (${Math.round((bgPrefs.overlay ?? 0.44) * 100)}%)</span>
                <input id="bg-overlay-range" type="range" min="0" max="0.85" step="0.05" value="${bgPrefs.overlay ?? 0.44}" oninput="AgriTheme.updateBgPrefs({overlay: Number(this.value)})" class="w-full accent-emerald-500"/>
              </label>

              <label class="block space-y-1">
                <span class="font-semibold text-[var(--ds-text-muted)]">Backdrop Blur (${bgPrefs.blur || 0}px)</span>
                <input id="bg-blur-range" type="range" min="0" max="24" step="1" value="${bgPrefs.blur || 0}" oninput="AgriTheme.updateBgPrefs({blur: Number(this.value)})" class="w-full accent-emerald-500"/>
              </label>
            </div>
          </div>

          <!-- Built-In Curated Photographs & Vector Terrains -->
          <div class="space-y-2 pt-2">
            <div class="text-xs font-bold text-[var(--ds-text-muted)]">Built-In Field Landscapes &amp; Vectors</div>
            <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
              ${BACKGROUNDS.map((b) => {
                const isSelected = (bgPrefs.mode === "built-in" && bgPrefs.builtInId === b.id) || (bgPrefs.mode === "none" && b.id === "none");
                return `
                  <button type="button" onclick="AgriTheme.selectBuiltInBackground('${b.id}')"
                    class="rounded-xl overflow-hidden border text-left transition-all ${isSelected ? "border-[var(--ds-accent)] ring-2 ring-[var(--ds-accent-soft)]" : "border-[var(--ds-border)] hover:border-[var(--ds-border-strong)]"}">
                    <div class="h-14 relative bg-[var(--ds-bg-page)]">
                      ${b.url ? `<img src="${b.url}" alt="" class="w-full h-full object-cover" loading="lazy"/>` : `<div class="w-full h-full flex items-center justify-center text-[10px] text-[var(--ds-text-muted)]">Solid</div>`}
                      <span class="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-black/60 text-[9px] font-mono text-white">${b.kind}</span>
                    </div>
                    <div class="px-2 py-1.5 text-[10px] font-semibold truncate">${b.name}</div>
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        </div>

        <!-- 5. Advanced Glass, Style & Typography Controls (Collapsed by default) -->
        <details class="os-subcard p-4">
          <summary class="text-xs font-bold cursor-pointer select-none flex items-center justify-between">
            <span>Advanced Surface &amp; UI Style Controls</span>
            <span class="text-[11px] font-normal text-[var(--ds-text-muted)]">Frosted blur, UI UX Pro Max style override &amp; scale</span>
          </summary>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 mt-3 border-t border-[var(--ds-border)] text-xs">
            <div class="space-y-2">
              <label class="flex items-center justify-between cursor-pointer">
                <span>Frosted Glass Blur</span>
                <input type="checkbox" ${effectiveGlass !== false ? "checked" : ""} onchange="AgriTheme.updateDraft({glass: this.checked})"/>
              </label>
              <label class="block space-y-1">
                <span>UI Surface Style Variation</span>
                <select onchange="AgriTheme.updateDraft({styleMode: this.value})" class="ds-input w-full px-2.5 py-1.5 text-xs">
                  ${STYLE_MODES.map((sm) => `<option value="${sm.id}" ${effectiveStyle === sm.id ? "selected" : ""}>${sm.name}</option>`).join("")}
                </select>
              </label>
            </div>
            <div class="space-y-2">
              <label class="block space-y-1">
                <span>Card Frosted Blur (${s.blur ?? meta.blur}px)</span>
                <input type="range" min="4" max="32" step="2" value="${s.blur ?? meta.blur}" oninput="AgriTheme.updateDraft({blur: Number(this.value)})" class="w-full accent-emerald-500"/>
              </label>
              <label class="block space-y-1">
                <span>Text Size Scale (${Math.round((s.fontScale || 1) * 100)}%)</span>
                <input type="range" min="0.9" max="1.15" step="0.05" value="${s.fontScale || 1}" oninput="AgriTheme.updateDraft({fontScale: Number(this.value)})" class="w-full accent-emerald-500"/>
              </label>
            </div>
            <div class="space-y-2 flex flex-col justify-between">
              <p class="text-[11px] text-[var(--ds-text-muted)]">Note: Overlays keep >= 4.5:1 contrast across Light, Dark, and image-rich templates.</p>
              <button type="button" onclick="AgriTheme.updateDraft({accentColor: '', limeColor: '', radius: null, blur: null, fontScale: 1, styleMode: 'auto', glass: null, galleryBgColor: '', galleryCardBg: ''})"
                class="text-left text-[11px] font-semibold text-[var(--ds-accent)] hover:underline">Clear surface overrides</button>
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
    STYLE_MODES,
    BACKGROUNDS,

    init() {
      loadLocal();
      const syncShellClass = () => {
        const pub = document.getElementById("public-shell");
        const app = document.getElementById("app-workspace");
        if (app && pub) {
          const isPost = !app.classList.contains("hidden") && pub.classList.contains("hidden");
          document.body.classList.toggle("post-login-active", isPost);
        }
      };
      syncShellClass();
      if (typeof MutationObserver === "function") {
        const pub = document.getElementById("public-shell");
        const app = document.getElementById("app-workspace");
        const obs = new MutationObserver(syncShellClass);
        if (pub) obs.observe(pub, { attributes: true, attributeFilter: ["class"] });
        if (app) obs.observe(app, { attributes: true, attributeFilter: ["class"] });
      }
      applyStateToDOM(committed);
      hydrateCustomBackgroundFromIDB();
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

    getBgPrefs() {
      return { ...bgPrefs };
    },

    hasStagedUpload() {
      return Boolean(stagedUpload);
    },

    getCommittedState() {
      return { ...committed };
    },

    getCoreThemes() {
      return DESIGN_PACKS.slice();
    },

    setTemplateVisualHints({ styleMode = "", defaultBg = "" } = {}) {
      templateStyleOverride = styleMode || "";
      templateDefaultBg = defaultBg || "";
      applyStateToDOM(getActiveOrDraft());
    },

    previewTheme(themeId) {
      const meta = getPackMeta(themeId);
      draft = {
        ...(draft || committed),
        themeId: meta.id,
        colorMode: "theme-default",
        fontPreset: meta.defaultFontPreset,
        density: meta.defaultDensity,
        styleMode: "auto",
        glass: null,
        galleryBgColor: "",
        galleryCardBg: "",
        accentColor: "",
        limeColor: "",
        radius: null,
        blur: null,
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
        styleMode: "auto",
        glass: null,
        galleryBgColor: "",
        galleryCardBg: "",
        accentColor: "",
        limeColor: "",
        radius: null,
        blur: null,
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
      if (window.showToast) window.showToast("Restored default AgriAI Signature appearance (uploaded background preserved).", "info");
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
      uploadErrorMsg = "";
      if (!file) return;
      const mimeOk = file.type ? ALLOWED_BG_MIMES.has(file.type.toLowerCase()) : false;
      const extOk = ALLOWED_BG_EXT_RE.test(file.name || "");
      if (!mimeOk && !extOk) {
        uploadErrorMsg = "Unsupported format. Please upload a JPG, JPEG, PNG, or WebP image.";
        renderStudioPanel();
        if (window.showToast) window.showToast(uploadErrorMsg, "error");
        return;
      }
      if (file.size > MAX_BG_BYTES) {
        uploadErrorMsg = `File too large (${formatBytes(file.size)}). Maximum allowed image size is 8 MB.`;
        renderStudioPanel();
        if (window.showToast) window.showToast(uploadErrorMsg, "error");
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target && typeof ev.target.result === "string") {
          stagedUpload = {
            dataUrl: ev.target.result,
            fileName: file.name || "custom-background.jpg",
            mimeType: file.type || "image/jpeg",
            fileSize: file.size || 0,
          };
          applyStateToDOM(getActiveOrDraft());
          renderStudioPanel();
          if (window.showToast) window.showToast("Previewing uploaded wallpaper — click 'Apply Background' to save.", "info");
        }
      };
      reader.onerror = () => {
        uploadErrorMsg = "Could not read selected image file.";
        renderStudioPanel();
      };
      reader.readAsDataURL(file);
    },

    async applyStagedUpload() {
      if (!stagedUpload || !stagedUpload.dataUrl) return;
      const toSave = stagedUpload;
      try {
        if (window.AgriDB && window.AgriDB.Backgrounds) {
          await window.AgriDB.Backgrounds.saveCustomImage(toSave.dataUrl, {
            fileName: toSave.fileName,
            mimeType: toSave.mimeType,
            fileSize: toSave.fileSize,
          });
        }
        loadedCustomBgDataUrl = toSave.dataUrl;
        bgPrefs = {
          ...bgPrefs,
          mode: "custom",
          customMeta: {
            fileName: toSave.fileName,
            mimeType: toSave.mimeType,
            fileSize: toSave.fileSize,
          },
        };
        stagedUpload = null;
        uploadErrorMsg = "";
        persistBgPrefsLocal();
        persistBgPrefsBackend();
        applyStateToDOM(getActiveOrDraft());
        renderStudioPanel();
        if (window.showToast) window.showToast("Custom background saved cleanly to IndexedDB.", "success");
      } catch (e) {
        uploadErrorMsg = "Storage error saving custom background. Try a smaller image.";
        renderStudioPanel();
      }
    },

    cancelStagedUpload() {
      stagedUpload = null;
      applyStateToDOM(getActiveOrDraft());
      renderStudioPanel();
    },

    clearUploadError() {
      uploadErrorMsg = "";
      renderStudioPanel();
    },

    async removeCustomBackground() {
      if (window.AgriDB && window.AgriDB.Backgrounds) {
        await window.AgriDB.Backgrounds.deleteCustomImage();
      }
      loadedCustomBgDataUrl = "";
      stagedUpload = null;
      bgPrefs = {
        ...bgPrefs,
        mode: "built-in",
        customMeta: { fileName: "", mimeType: "", fileSize: 0 },
      };
      persistBgPrefsLocal();
      persistBgPrefsBackend();
      applyStateToDOM(getActiveOrDraft());
      renderStudioPanel();
      if (window.showToast) window.showToast("Removed custom background image.", "info");
    },

    restoreDefaultBackground() {
      stagedUpload = null;
      bgPrefs = {
        ...defaultBgPrefs(),
        mode: "built-in",
        builtInId: getPackMeta(getActiveOrDraft().themeId).defaultBg || "emerald-fields",
      };
      persistBgPrefsLocal();
      persistBgPrefsBackend();
      applyStateToDOM(getActiveOrDraft());
      renderStudioPanel();
      if (window.showToast) window.showToast("Restored default agricultural background.", "info");
    },

    selectBuiltInBackground(bgId) {
      stagedUpload = null;
      bgPrefs = {
        ...bgPrefs,
        mode: bgId === "none" ? "none" : "built-in",
        builtInId: bgId,
      };
      persistBgPrefsLocal();
      persistBgPrefsBackend();
      applyStateToDOM(getActiveOrDraft());
      renderStudioPanel();
    },

    updateBgPrefs(patch) {
      bgPrefs = { ...bgPrefs, ...(patch || {}) };
      persistBgPrefsLocal();
      persistBgPrefsBackend();
      applyStateToDOM(getActiveOrDraft());
      // Avoid recreating slider DOM mid-drag if only slider moved; update label values only or full render for select controls
      if (patch && (patch.position || patch.size || patch.attachment)) {
        renderStudioPanel();
      } else {
        const panel = document.getElementById("background-customisation-panel");
        if (panel && patch && patch.opacity !== undefined) {
          const lbl = document.querySelector("label[for='bg-opacity-range'], #bg-opacity-range")?.previousElementSibling;
          if (lbl) lbl.textContent = `Opacity (${Math.round(bgPrefs.opacity * 100)}%)`;
        }
        if (panel && patch && patch.overlay !== undefined) {
          const lbl = document.getElementById("bg-overlay-range")?.previousElementSibling;
          if (lbl) lbl.textContent = `Contrast Overlay (${Math.round(bgPrefs.overlay * 100)}%)`;
        }
        if (panel && patch && patch.blur !== undefined) {
          const lbl = document.getElementById("bg-blur-range")?.previousElementSibling;
          if (lbl) lbl.textContent = `Backdrop Blur (${bgPrefs.blur}px)`;
        }
      }
    },

    loadFromAccountPreferences(prefs) {
      if (!prefs) return;
      if (prefs.designSystem) {
        committed = { ...defaultState(), ...prefs.designSystem };
        committed.themeId = resolvePackId(committed.themeId);
        delete committed.customBgDataUrl;
        draft = null;
        persistLocal();
      }
      if (prefs.backgroundPrefs) {
        bgPrefs = { ...defaultBgPrefs(), ...prefs.backgroundPrefs };
        persistBgPrefsLocal();
      }
      applyStateToDOM(committed);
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
