/* ============================================================================
   AgriAI Pro v4.6 — Dashboard Studio, Drag-and-Drop Builder & 6 Presets
   Module: js/dashboard-customization.js
   - Manages Named Dashboard Layouts (Save, Rename, Duplicate, Delete, Switch, Restore)
   - Implements Drag-and-Drop Widget Ordering & Column Span Resizing
   - Implements the 6 Ready-Made Presets switching BOTH Theme & Widgets
   - Persists to localStorage + IndexedDB + /api/user/preferences
   - Presentation-only: NEVER executes physical hardware/relay commands.
============================================================================ */

(function () {
  const STUDIO_STORAGE_KEY = "agriai_dashboard_studio_v2";
  const SPAN_STEPS = [3, 4, 6, 8, 12];

  const DEFAULT_LAYOUT_ITEMS = [
    { id: "widget-crop-target", visible: true, span: 4 },
    { id: "widget-moisture", visible: true, span: 4 },
    { id: "widget-temp-vpd", visible: true, span: 4 },
    { id: "widget-ph", visible: true, span: 4 },
    { id: "widget-npk", visible: true, span: 8 },
    { id: "widget-rain-lockout", visible: true, span: 4 },
    { id: "widget-tank-level", visible: true, span: 4 },
    { id: "widget-irrigation-actuators", visible: true, span: 4 },
    { id: "widget-weather-preview", visible: true, span: 6 },
    { id: "widget-alerts-summary", visible: true, span: 6 },
    { id: "widget-agribot-quick", visible: true, span: 6 },
    { id: "widget-twin-snapshot", visible: true, span: 6 },
  ];

  // Six Ready-Made Presets — each synchronizes BOTH Theme + Tailored Widgets
  const DASHBOARD_PRESETS = [
    {
      id: "smart-farmer",
      name: "Smart Farmer",
      themeId: "agri-emerald",
      badge: "Daily Field Operations",
      desc: "Balanced emerald glassmorphism with soil moisture, NPK, crop target, rain lockout, weather & AgriBot copilot.",
      items: [
        { id: "widget-crop-target", visible: true, span: 4 },
        { id: "widget-moisture", visible: true, span: 4 },
        { id: "widget-temp-vpd", visible: true, span: 4 },
        { id: "widget-npk", visible: true, span: 8 },
        { id: "widget-rain-lockout", visible: true, span: 4 },
        { id: "widget-tank-level", visible: true, span: 4 },
        { id: "widget-weather-preview", visible: true, span: 4 },
        { id: "widget-alerts-summary", visible: true, span: 4 },
        { id: "widget-agribot-quick", visible: true, span: 6 },
        { id: "widget-irrigation-actuators", visible: true, span: 6 },
      ],
    },
    {
      id: "scientific-research",
      name: "Scientific Research",
      themeId: "scientific-intelligence",
      badge: "Agronomy & Lab Analysis",
      desc: "High-density cyan GIS aesthetic highlighting soil NPK, pH, EC/OC assays, VPD microclimate, What-If simulator & Crop Doctor.",
      items: [
        { id: "widget-ph", visible: true, span: 4 },
        { id: "widget-npk", visible: true, span: 8 },
        { id: "widget-agrisoil-quick", visible: true, span: 4 },
        { id: "widget-temp-vpd", visible: true, span: 4 },
        { id: "widget-moisture", visible: true, span: 4 },
        { id: "widget-field-status", visible: true, span: 6 },
        { id: "widget-simulator-quick", visible: true, span: 6 },
        { id: "widget-crop-doctor-quick", visible: true, span: 6 },
        { id: "widget-weather-preview", visible: true, span: 6 },
      ],
    },
    {
      id: "automation-control",
      name: "Automation Control",
      themeId: "midnight-farm",
      badge: "Gateway & Relay Operations",
      desc: "Nocturnal high-contrast console spotlighting Raspberry Pi 4 Gateway, Arduino Mega pins, rain lockout, tank float & pump state.",
      items: [
        { id: "widget-pi-gateway", visible: true, span: 6 },
        { id: "widget-arduino-mega", visible: true, span: 6 },
        { id: "widget-irrigation-actuators", visible: true, span: 8 },
        { id: "widget-tank-level", visible: true, span: 4 },
        { id: "widget-rain-lockout", visible: true, span: 4 },
        { id: "widget-moisture", visible: true, span: 4 },
        { id: "widget-alerts-summary", visible: true, span: 4 },
      ],
    },
    {
      id: "premium-natural",
      name: "Premium Natural",
      themeId: "natural-earth",
      badge: "Organic Earth & Comfort",
      desc: "Warm sunlit beige & sage workspace combining crop health, phenology, weather outlook, reservoir monitoring & AgriBot.",
      items: [
        { id: "widget-crop-target", visible: true, span: 6 },
        { id: "widget-field-status", visible: true, span: 6 },
        { id: "widget-moisture", visible: true, span: 4 },
        { id: "widget-temp-vpd", visible: true, span: 4 },
        { id: "widget-weather-preview", visible: true, span: 4 },
        { id: "widget-agribot-quick", visible: true, span: 6 },
        { id: "widget-twin-snapshot", visible: true, span: 6 },
      ],
    },
    {
      id: "smart-village",
      name: "Smart Village",
      themeId: "premium-glass",
      badge: "Rural Ecosystem OS",
      desc: "Frosted canopy layout integrating Village Command Hub, Solar Microgrid, AgriHydro Kratky, Security/Animal & 3D Twin.",
      items: [
        { id: "widget-village-command", visible: true, span: 6 },
        { id: "widget-twin-snapshot", visible: true, span: 6 },
        { id: "widget-solar-microgrid", visible: true, span: 4 },
        { id: "widget-hydroponics-quick", visible: true, span: 4 },
        { id: "widget-security-animal", visible: true, span: 4 },
        { id: "widget-pi-gateway", visible: true, span: 6 },
        { id: "widget-alerts-summary", visible: true, span: 6 },
      ],
    },
    {
      id: "minimal-comfort",
      name: "Minimal Comfort",
      themeId: "minimal-comfort",
      badge: "Calm Essentials",
      desc: "Airy minimal light workspace with only 5 essential overview cards for fast, calm daily farm verification.",
      items: [
        { id: "widget-crop-target", visible: true, span: 6 },
        { id: "widget-moisture", visible: true, span: 6 },
        { id: "widget-weather-preview", visible: true, span: 4 },
        { id: "widget-alerts-summary", visible: true, span: 4 },
        { id: "widget-agribot-quick", visible: true, span: 4 },
      ],
    },
  ];

  let state = {
    activePresetId: "smart-farmer",
    activeLayoutId: "layout-default",
    layouts: [
      { id: "layout-default", name: "Default Smart Farmer Layout", items: JSON.parse(JSON.stringify(DEFAULT_LAYOUT_ITEMS)) },
    ],
  };

  let isEditMode = false;
  let draggedWidgetId = null;
  let activeLibraryCategory = "all";
  let dragEventsBound = false;

  function loadLocal() {
    try {
      const raw = localStorage.getItem(STUDIO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.layouts) && parsed.layouts.length > 0) {
          state = parsed;
        }
      }
    } catch (e) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
    if (window.AgriDB && typeof window.AgriDB.savePreference === "function") {
      try {
        window.AgriDB.savePreference("dashboardStudio", state);
      } catch (e) {}
    }
    if (window.AgriAuth && window.AgriAuth.isAuthenticated && window.AgriAuth.isAuthenticated()) {
      fetch("/api/user/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ key: "dashboardStudio", value: state }),
      }).catch(() => {});
    }
  }

  function getActiveLayout() {
    let layout = state.layouts.find((l) => l.id === state.activeLayoutId);
    if (!layout) {
      layout = state.layouts[0];
      state.activeLayoutId = layout.id;
    }
    return layout;
  }

  function bindDashboardGridDragEvents() {
    if (dragEventsBound) return;
    const container = document.getElementById("dashboard-widgets-container");
    if (!container) return;
    dragEventsBound = true;

    container.addEventListener("dragstart", (e) => {
      if (!isEditMode) return;
      const card = e.target.closest("[data-widget-id]");
      if (!card) return;
      draggedWidgetId = card.getAttribute("data-widget-id");
      card.classList.add("widget-dragging");
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", draggedWidgetId);
      }
    });

    container.addEventListener("dragover", (e) => {
      if (!isEditMode || !draggedWidgetId) return;
      const targetCard = e.target.closest("[data-widget-id]");
      if (!targetCard) return;
      e.preventDefault();
      container.querySelectorAll(".widget-drag-over").forEach((n) => n.classList.remove("widget-drag-over"));
      if (targetCard.getAttribute("data-widget-id") !== draggedWidgetId) {
        targetCard.classList.add("widget-drag-over");
      }
    });

    container.addEventListener("drop", (e) => {
      if (!isEditMode || !draggedWidgetId) return;
      e.preventDefault();
      const targetCard = e.target.closest("[data-widget-id]");
      container.querySelectorAll(".widget-drag-over").forEach((n) => n.classList.remove("widget-drag-over"));
      if (targetCard) {
        const targetId = targetCard.getAttribute("data-widget-id");
        if (targetId && targetId !== draggedWidgetId) {
          reorderWidgets(draggedWidgetId, targetId);
        }
      }
      draggedWidgetId = null;
    });

    container.addEventListener("dragend", () => {
      container.querySelectorAll(".widget-dragging, .widget-drag-over").forEach((n) => {
        n.classList.remove("widget-dragging", "widget-drag-over");
      });
      draggedWidgetId = null;
    });
  }

  function reorderWidgets(sourceId, targetId) {
    const layout = getActiveLayout();
    const srcIdx = layout.items.findIndex((i) => i.id === sourceId);
    const tgtIdx = layout.items.findIndex((i) => i.id === targetId);
    if (srcIdx === -1 || tgtIdx === -1) return;
    const [moved] = layout.items.splice(srcIdx, 1);
    layout.items.splice(tgtIdx, 0, moved);
    saveState();
    syncDashboardDOM();
    renderStudio();
  }

  function syncDashboardDOM() {
    const layout = getActiveLayout();
    if (window.AgriWidgets && typeof window.AgriWidgets.syncGrid === "function") {
      window.AgriWidgets.syncGrid(layout.items, isEditMode);
    }
    bindDashboardGridDragEvents();
    const editBtn = document.getElementById("btn-toggle-edit-dashboard");
    if (editBtn) {
      editBtn.textContent = isEditMode ? "✓ Done Customizing" : "✏️ Edit Layout";
      editBtn.classList.toggle("lime-pill-btn", isEditMode);
    }
    const presetLabel = document.getElementById("active-layout-name-pill");
    if (presetLabel) {
      presetLabel.textContent = layout.name;
    }
  }

  function renderStudio() {
    const root = document.getElementById("customization-studio-container");
    if (!root) return;

    const layout = getActiveLayout();
    const catalog = window.AgriWidgets ? window.AgriWidgets.getCatalog() : [];
    const categories = window.AgriWidgets ? window.AgriWidgets.CATEGORIES : [];
    const itemMap = new Map(layout.items.map((item, idx) => [item.id, { ...item, idx }]));

    const filteredLibrary = catalog.filter((w) => activeLibraryCategory === "all" || w.category === activeLibraryCategory);

    root.innerHTML = `
      <div class="space-y-6">
        <!-- 1. Six Ready-Made Dashboard Presets -->
        <div class="ds-card p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p class="text-xs font-bold uppercase tracking-wider text-[var(--ds-accent)]">One-Click Complete Environments</p>
              <h3 class="text-lg font-bold">Six Ready-Made Dashboard Presets</h3>
              <p class="text-xs text-[var(--ds-text-muted)]">Each preset coordinates both the Global Theme and an optimized Widget Layout. Hardware settings and relays remain untouched.</p>
            </div>
            <button type="button" onclick="showSection('dashboard'); AgriCustom.setEditMode(true);" class="px-4 py-2 rounded-xl text-xs font-bold lime-pill-btn">
              Drag &amp; Edit Directly on Dashboard →
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            ${DASHBOARD_PRESETS.map((p) => {
              const active = state.activePresetId === p.id;
              return `
                <div class="p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-all ${active ? "border-[var(--ds-accent)] ring-2 ring-[var(--ds-accent-soft)] bg-[var(--ds-bg-subtle)]" : "border-[var(--ds-border)] bg-[var(--ds-bg-card)]"}">
                  <div>
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-bold text-sm">${p.name}</span>
                      <span class="text-[10px] px-2 py-0.5 rounded-full border border-[var(--ds-border)] text-[var(--ds-accent)] font-semibold">${p.badge}</span>
                    </div>
                    <p class="text-xs text-[var(--ds-text-muted)] mt-1.5 leading-relaxed">${p.desc}</p>
                  </div>
                  <div class="flex items-center justify-between pt-2 border-t border-[var(--ds-border)] text-xs">
                    <span class="font-mono text-[11px] text-[var(--ds-text-muted)]">${p.items.length} widgets · ${p.themeId}</span>
                    <button type="button" onclick="AgriCustom.applyPreset('${p.id}')" class="px-3 py-1.5 rounded-lg font-bold ${active ? "bg-[var(--ds-accent)] text-white" : "bg-[var(--ds-accent-soft)] text-[var(--ds-accent)]"}">
                      ${active ? "Active Preset" : "Apply Preset"}
                    </button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <!-- 2. Named Layouts & Workspace Profile CRUD -->
        <div class="ds-card p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--ds-border)]">
            <div>
              <h3 class="text-base font-bold">Saved Workspace Layouts (${state.layouts.length})</h3>
              <p class="text-xs text-[var(--ds-text-muted)]">Save, rename, duplicate, delete, switch, or restore custom widget layouts.</p>
            </div>
            <div class="flex flex-wrap gap-2 text-xs">
              <button type="button" onclick="AgriCustom.createNewLayoutPrompt()" class="px-3 py-1.5 rounded-xl bg-[var(--ds-accent)] text-white font-semibold">+ Save Current As...</button>
              <button type="button" onclick="AgriCustom.renameActiveLayoutPrompt()" class="px-3 py-1.5 rounded-xl border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]">Rename</button>
              <button type="button" onclick="AgriCustom.duplicateActiveLayout()" class="px-3 py-1.5 rounded-xl border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]">Duplicate</button>
              <button type="button" onclick="AgriCustom.restoreDefaultLayout()" class="px-3 py-1.5 rounded-xl border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]">↺ Restore Default</button>
            </div>
          </div>

          <div class="flex flex-wrap gap-2">
            ${state.layouts.map((l) => {
              const isAct = l.id === layout.id;
              return `
                <div class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs ${isAct ? "border-[var(--ds-accent)] bg-[var(--ds-accent-soft)] font-bold" : "border-[var(--ds-border)] bg-[var(--ds-bg-card)]"}">
                  <button type="button" onclick="AgriCustom.switchLayout('${l.id}')">${l.name}</button>
                  ${state.layouts.length > 1 ? `
                    <button type="button" onclick="AgriCustom.deleteLayout('${l.id}')" title="Delete layout" class="ml-1 text-rose-400 hover:text-rose-300">✕</button>
                  ` : ""}
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <!-- 3. Active Widget Order & Size Manager -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-5 ds-card p-5 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-base font-bold">Active Layout Order</h3>
              <span class="text-[11px] font-mono text-[var(--ds-text-muted)]">${layout.items.filter((i) => i.visible !== false).length} visible</span>
            </div>
            <div class="space-y-2 max-h-[430px] overflow-y-auto pr-1">
              ${layout.items.map((item, idx) => {
                const def = window.AgriWidgets ? window.AgriWidgets.getWidgetDef(item.id) : null;
                if (!def) return "";
                const vis = item.visible !== false;
                return `
                  <div class="p-2.5 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] flex items-center justify-between gap-2 text-xs">
                    <div class="min-w-0">
                      <div class="font-semibold truncate ${vis ? "" : "opacity-50 line-through"}">${def.title}</div>
                      <div class="text-[10px] text-[var(--ds-text-muted)] font-mono">Width: ${item.span || def.defaultSpan}/12 cols · ${def.category}</div>
                    </div>
                    <div class="flex items-center gap-1 shrink-0">
                      <button type="button" onclick="AgriCustom.moveWidget('${item.id}', -1)" ${idx === 0 ? "disabled" : ""} class="px-2 py-1 rounded border border-[var(--ds-border)] disabled:opacity-30">↑</button>
                      <button type="button" onclick="AgriCustom.moveWidget('${item.id}', 1)" ${idx === layout.items.length - 1 ? "disabled" : ""} class="px-2 py-1 rounded border border-[var(--ds-border)] disabled:opacity-30">↓</button>
                      <button type="button" onclick="AgriCustom.cycleWidgetSpan('${item.id}')" class="px-2 py-1 rounded border border-[var(--ds-border)] font-mono">${item.span || def.defaultSpan}</button>
                      <button type="button" onclick="AgriCustom.toggleWidgetVisibility('${item.id}')" class="px-2 py-1 rounded border border-[var(--ds-border)] ${vis ? "text-emerald-400" : "text-[var(--ds-text-muted)]"}">${vis ? "Shown" : "Hidden"}</button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>

          <!-- 4. 7-Category Widget Library -->
          <div class="lg:col-span-7 ds-card p-5 space-y-4">
            <div>
              <h3 class="text-base font-bold">7-Category Widget Library</h3>
              <p class="text-xs text-[var(--ds-text-muted)]">Add or remove modules across Agriculture, Soil, Water, AI, Digital Twin, Smart Village &amp; Hardware.</p>
            </div>
            <div class="flex flex-wrap gap-1.5 text-xs">
              <button type="button" onclick="AgriCustom.filterLibraryCategory('all')" class="px-2.5 py-1 rounded-full border ${activeLibraryCategory === "all" ? "bg-[var(--ds-accent)] text-white border-[var(--ds-accent)]" : "border-[var(--ds-border)]"}">All (${catalog.length})</button>
              ${categories.map((c) => `
                <button type="button" onclick="AgriCustom.filterLibraryCategory('${c.id}')" class="px-2.5 py-1 rounded-full border ${activeLibraryCategory === c.id ? "bg-[var(--ds-accent)] text-white border-[var(--ds-accent)]" : "border-[var(--ds-border)]"}">
                  ${c.icon} ${c.label}
                </button>
              `).join("")}
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[370px] overflow-y-auto pr-1">
              ${filteredLibrary.map((def) => {
                const entry = itemMap.get(def.id);
                const enabled = Boolean(entry && entry.visible !== false);
                return `
                  <div class="p-3 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-bg-card)] flex flex-col justify-between gap-2 text-xs">
                    <div>
                      <div class="flex items-center justify-between gap-2">
                        <span class="font-bold">${def.title}</span>
                        <span class="text-[10px] uppercase font-mono text-[var(--ds-text-muted)]">${def.category}</span>
                      </div>
                      <p class="text-[11px] text-[var(--ds-text-muted)] mt-1">${def.desc}</p>
                    </div>
                    <button type="button" onclick="AgriCustom.toggleWidgetVisibility('${def.id}')"
                      class="w-full py-1.5 rounded-lg font-semibold ${enabled ? "border border-rose-500/40 text-rose-300 hover:bg-rose-500/15" : "bg-[var(--ds-accent-soft)] text-[var(--ds-accent)] hover:bg-[var(--ds-accent)] hover:text-white"}">
                      ${enabled ? "Remove from Dashboard" : "+ Add to Dashboard"}
                    </button>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  window.AgriCustom = {
    DASHBOARD_PRESETS,

    init() {
      loadLocal();
      syncDashboardDOM();
      renderStudio();
    },

    setEditMode(flag) {
      isEditMode = Boolean(flag);
      syncDashboardDOM();
      if (isEditMode && window.showToast) {
        window.showToast("Dashboard Edit Mode enabled — drag widgets to reorder or resize spans.", "info");
      }
    },

    toggleEditMode() {
      this.setEditMode(!isEditMode);
    },

    applyPreset(presetId) {
      const preset = DASHBOARD_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      state.activePresetId = preset.id;
      const layout = getActiveLayout();
      layout.items = JSON.parse(JSON.stringify(preset.items));
      if (window.AgriTheme && typeof window.AgriTheme.applyTheme === "function") {
        window.AgriTheme.applyTheme(preset.themeId, true);
      }
      saveState();
      syncDashboardDOM();
      renderStudio();
      if (window.showToast) window.showToast(`Applied "${preset.name}" preset (${preset.themeId} + tailored widgets)`, "success");
    },

    toggleWidgetVisibility(widgetId) {
      const layout = getActiveLayout();
      const idx = layout.items.findIndex((i) => i.id === widgetId);
      if (idx === -1) {
        const def = window.AgriWidgets ? window.AgriWidgets.getWidgetDef(widgetId) : null;
        layout.items.push({ id: widgetId, visible: true, span: def ? def.defaultSpan : 6 });
      } else {
        layout.items[idx].visible = layout.items[idx].visible === false;
      }
      saveState();
      syncDashboardDOM();
      renderStudio();
    },

    moveWidget(widgetId, delta) {
      const layout = getActiveLayout();
      const idx = layout.items.findIndex((i) => i.id === widgetId);
      if (idx === -1) return;
      const target = idx + delta;
      if (target < 0 || target >= layout.items.length) return;
      const [item] = layout.items.splice(idx, 1);
      layout.items.splice(target, 0, item);
      saveState();
      syncDashboardDOM();
      renderStudio();
    },

    cycleWidgetSpan(widgetId) {
      const layout = getActiveLayout();
      const item = layout.items.find((i) => i.id === widgetId);
      if (!item) return;
      const cur = item.span || 6;
      const nextIdx = (SPAN_STEPS.indexOf(cur) + 1) % SPAN_STEPS.length;
      item.span = SPAN_STEPS[nextIdx];
      saveState();
      syncDashboardDOM();
      renderStudio();
    },

    filterLibraryCategory(cat) {
      activeLibraryCategory = cat || "all";
      renderStudio();
    },

    switchLayout(layoutId) {
      if (!state.layouts.some((l) => l.id === layoutId)) return;
      state.activeLayoutId = layoutId;
      saveState();
      syncDashboardDOM();
      renderStudio();
    },

    createNewLayoutPrompt() {
      const name = prompt("Name your new dashboard layout:", `Custom Layout ${state.layouts.length + 1}`);
      if (!name || !name.trim()) return;
      const cur = getActiveLayout();
      const newId = "layout-" + Date.now();
      state.layouts.push({
        id: newId,
        name: name.trim(),
        items: JSON.parse(JSON.stringify(cur.items)),
      });
      state.activeLayoutId = newId;
      saveState();
      syncDashboardDOM();
      renderStudio();
    },

    renameActiveLayoutPrompt() {
      const cur = getActiveLayout();
      const name = prompt("Rename layout:", cur.name);
      if (!name || !name.trim()) return;
      cur.name = name.trim();
      saveState();
      syncDashboardDOM();
      renderStudio();
    },

    duplicateActiveLayout() {
      const cur = getActiveLayout();
      const newId = "layout-" + Date.now();
      state.layouts.push({
        id: newId,
        name: `${cur.name} (Copy)`,
        items: JSON.parse(JSON.stringify(cur.items)),
      });
      state.activeLayoutId = newId;
      saveState();
      syncDashboardDOM();
      renderStudio();
    },

    deleteLayout(layoutId) {
      if (state.layouts.length <= 1) return;
      state.layouts = state.layouts.filter((l) => l.id !== layoutId);
      if (state.activeLayoutId === layoutId) {
        state.activeLayoutId = state.layouts[0].id;
      }
      saveState();
      syncDashboardDOM();
      renderStudio();
    },

    restoreDefaultLayout() {
      const cur = getActiveLayout();
      cur.items = JSON.parse(JSON.stringify(DEFAULT_LAYOUT_ITEMS));
      state.activePresetId = "smart-farmer";
      saveState();
      syncDashboardDOM();
      renderStudio();
      if (window.showToast) window.showToast("Dashboard layout restored to default.", "info");
    },

    loadFromAccountPreferences(prefs) {
      if (!prefs || !prefs.dashboardStudio) return;
      const remote = prefs.dashboardStudio;
      if (remote && Array.isArray(remote.layouts) && remote.layouts.length > 0) {
        state = remote;
        try {
          localStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify(state));
        } catch (e) {}
        syncDashboardDOM();
        renderStudio();
      }
    },

    getState() {
      return JSON.parse(JSON.stringify(state));
    },

    renderStudio,
    syncDashboardDOM,
  };

  window.DashboardCustomizer = window.AgriCustom;
})();
