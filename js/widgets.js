/* ============================================================================
   AgriAI Pro v4.6 — Modular 7-Category Widget Registry & Renderer (js/widgets.js)
   Preserves all telemetry DOM IDs (#val-moisture, #val-ph, #val-n, etc.) while
   providing full Widget Library support across all 7 categories.
   Strictly read-only presentation: NEVER issues actuator/relay commands.
============================================================================ */

(function () {
  const WIDGET_CATEGORIES = [
    { id: "agriculture", label: "Agriculture", icon: "🌾" },
    { id: "soil", label: "Soil", icon: "🧪" },
    { id: "water", label: "Water & Weather", icon: "💧" },
    { id: "ai", label: "AI Intelligence", icon: "🤖" },
    { id: "twin", label: "Digital Twin", icon: "🗺️" },
    { id: "village", label: "Smart Village", icon: "🏘️" },
    { id: "hardware", label: "Hardware", icon: "🔌" },
  ];

  // Canonical catalog of all widgets (maps both core existing HTML widget IDs & add-on widgets)
  const WIDGET_CATALOG = [
    {
      id: "widget-crop-target",
      title: "Active Crop & Health Score",
      category: "agriculture",
      defaultSpan: 4,
      coreStatic: true,
      desc: "Target crop band, health ring/badge and optimal moisture threshold.",
    },
    {
      id: "widget-moisture",
      title: "Soil Moisture & Target Gauge",
      category: "soil",
      defaultSpan: 4,
      coreStatic: true,
      desc: "Live moisture telemetry percentage relative to active crop setpoint.",
    },
    {
      id: "widget-temp-vpd",
      title: "Microclimate Temp & VPD",
      category: "water",
      defaultSpan: 4,
      coreStatic: true,
      desc: "Ambient air temperature, relative humidity and calculated VPD kPa.",
    },
    {
      id: "widget-ph",
      title: "Soil pH & Alkalinity",
      category: "soil",
      defaultSpan: 4,
      coreStatic: true,
      desc: "Soil acidity/alkalinity sensor readout with buffer zone indicator.",
    },
    {
      id: "widget-npk",
      title: "Soil N-P-K Macronutrients",
      category: "soil",
      defaultSpan: 8,
      coreStatic: true,
      desc: "Nitrogen, Phosphorus and Potassium concentrations vs agronomic targets.",
    },
    {
      id: "widget-rain-lockout",
      title: "Precipitation & Rain Lockout",
      category: "water",
      defaultSpan: 4,
      coreStatic: true,
      desc: "Rain probability sensor and automatic >15% irrigation safety lockout.",
    },
    {
      id: "widget-tank-level",
      title: "Reservoir Tank & Float D2",
      category: "water",
      defaultSpan: 4,
      coreStatic: true,
      desc: "Overhead tank fill state and physical float switch safety status.",
    },
    {
      id: "widget-irrigation-actuators",
      title: "Relay & Irrigation Activity Monitor",
      category: "agriculture",
      defaultSpan: 8,
      coreStatic: true,
      desc: "Read-only pump/solenoid relay states (D4–D8) & safe Autopilot navigation.",
    },
    {
      id: "widget-weather-preview",
      title: "14-Day Weather Forecast Digest",
      category: "water",
      defaultSpan: 6,
      coreStatic: true,
      desc: "Live Open-Meteo precipitation & temperature outlook for field planning.",
    },
    {
      id: "widget-alerts-summary",
      title: "Agronomic Alerts & Advisories",
      category: "ai",
      defaultSpan: 6,
      coreStatic: true,
      desc: "Threshold alerts, stress notifications and sensor diagnostic flags.",
    },
    // --- Modular Dynamic Add-On Widgets across AI, Twin, Village, Hardware, Soil & Agriculture ---
    {
      id: "widget-agrisoil-quick",
      title: "Soil Carbon & EC Summary",
      category: "soil",
      defaultSpan: 4,
      coreStatic: false,
      desc: "Latest SQLite lab organic carbon, electrical conductivity & testing method.",
      renderBody: () => {
        const s = window.appState || {};
        return `
          <div class="space-y-3 text-xs">
            <div class="grid grid-cols-2 gap-2.5">
              <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)] border border-[var(--ds-border)]">
                <div class="text-[var(--ds-text-muted)]">Target Soil Profile</div>
                <div class="text-sm font-bold mt-0.5">${s.activeCrop ? s.activeCrop.soilType || "Loam" : "Alluvial Loam"}</div>
              </div>
              <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)] border border-[var(--ds-border)]">
                <div class="text-[var(--ds-text-muted)]">NPK Ratio Index</div>
                <div class="text-sm font-bold font-mono mt-0.5">${Math.round(s.telemetry?.n || 0)}-${Math.round(s.telemetry?.p || 0)}-${Math.round(s.telemetry?.k || 0)}</div>
              </div>
            </div>
            <button type="button" onclick="showSection('agrisoil')" class="w-full py-2 rounded-xl border border-[var(--ds-border-strong)] hover:bg-[var(--ds-accent-soft)] font-semibold">
              Open AgriSoil Lab &amp; Assays →
            </button>
          </div>
        `;
      },
    },
    {
      id: "widget-field-status",
      title: "Phenology & Sowing Window",
      category: "agriculture",
      defaultSpan: 4,
      coreStatic: false,
      desc: "Active farm plot area, planting date & days after sowing.",
      renderBody: () => {
        const farm = window.currentActiveFarm || { name: "Default Field", areaAcres: 2.5, plantingDate: "" };
        let daysText = "Not set";
        if (farm.plantingDate) {
          const diff = Math.max(0, Math.floor((Date.now() - new Date(farm.plantingDate).getTime()) / 86400000));
          daysText = `${diff} Days After Sowing`;
        }
        return `
          <div class="space-y-3 text-xs">
            <div class="flex items-center justify-between p-2.5 rounded-xl bg-[var(--ds-bg-subtle)]">
              <span class="text-[var(--ds-text-muted)]">Active Plot</span>
              <span class="font-bold">${farm.name || "Primary Plot"}</span>
            </div>
            <div class="flex items-center justify-between p-2.5 rounded-xl bg-[var(--ds-bg-subtle)]">
              <span class="text-[var(--ds-text-muted)]">Crop Stage Age</span>
              <span class="font-mono font-bold text-[var(--ds-accent)]">${daysText}</span>
            </div>
            <button type="button" onclick="showSection('growth')" class="w-full py-2 rounded-xl border border-[var(--ds-border-strong)] hover:bg-[var(--ds-accent-soft)] font-semibold">
              Open Growth Tracker →
            </button>
          </div>
        `;
      },
    },
    {
      id: "widget-agribot-quick",
      title: "AgriBot Grounded AI Copilot",
      category: "ai",
      defaultSpan: 6,
      coreStatic: false,
      desc: "Ask grounded agronomic questions using live telemetry context.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <p class="text-[var(--ds-text-secondary)] leading-relaxed">
            Inspect current nutrient balance, heat risk, or irrigation schedule with Gemini AI grounded in your verified telemetry.
          </p>
          <div class="flex flex-wrap gap-1.5">
            <button type="button" onclick="AgriWidgets.askAgriBotPreset('Summarize my current soil NPK and moisture status cleanly without inventing numbers.')" class="px-2.5 py-1.5 rounded-lg bg-[var(--ds-bg-subtle)] border border-[var(--ds-border)] hover:border-[var(--ds-accent)]">Soil Status Brief</button>
            <button type="button" onclick="AgriWidgets.askAgriBotPreset('What irrigation considerations apply given the current weather and moisture levels?')" class="px-2.5 py-1.5 rounded-lg bg-[var(--ds-bg-subtle)] border border-[var(--ds-border)] hover:border-[var(--ds-accent)]">Watering Advice</button>
          </div>
          <button type="button" onclick="showSection('agribot')" class="w-full py-2 rounded-xl lime-pill-btn text-xs">
            Open Full AgriBot Workspace →
          </button>
        </div>
      `,
    },
    {
      id: "widget-crop-doctor-quick",
      title: "Crop Doctor Visual Triage",
      category: "ai",
      defaultSpan: 6,
      coreStatic: false,
      desc: "Upload plant leaf imagery for structured pathological & stress analysis.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <p class="text-[var(--ds-text-secondary)]">Upload leaf or stem photos to identify stress indicators, differential diagnoses, and recommended scouting checks.</p>
          <button type="button" onclick="showSection('crop-doctor')" class="w-full py-2 rounded-xl border border-[var(--ds-border-strong)] hover:bg-[var(--ds-accent-soft)] font-semibold">
            Launch Crop Doctor Camera &amp; Upload →
          </button>
        </div>
      `,
    },
    {
      id: "widget-twin-snapshot",
      title: "3D Farm Studio Digital Twin",
      category: "twin",
      defaultSpan: 6,
      coreStatic: false,
      desc: "Interactive Three.js spatial field canopy, moisture contours & reservoir model.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)] border border-[var(--ds-border)] flex items-center justify-between">
            <div>
              <div class="font-bold">Volumetric Spatial Twin</div>
              <div class="text-[var(--ds-text-muted)]">Moisture map · Soil depth · Sprinkler vectors</div>
            </div>
            <span class="px-2 py-0.5 rounded-full bg-[var(--ds-accent-soft)] text-[var(--ds-accent)] font-mono">WebGL 3D</span>
          </div>
          <button type="button" onclick="showSection('farm-studio')" class="w-full py-2 rounded-xl border border-[var(--ds-border-strong)] hover:bg-[var(--ds-accent-soft)] font-semibold">
            Open 3D Farm Studio →
          </button>
        </div>
      `,
    },
    {
      id: "widget-simulator-quick",
      title: "What-If Agronomic Simulator",
      category: "twin",
      defaultSpan: 6,
      coreStatic: false,
      desc: "Test drought, heatwave & rain scenarios deterministically without touching hardware.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <p class="text-[var(--ds-text-secondary)]">Explore simulated moisture drops, high VPD stress, and controller lockouts safely in software sandbox mode.</p>
          <button type="button" onclick="showSection('simulator')" class="w-full py-2 rounded-xl border border-[var(--ds-border-strong)] hover:bg-[var(--ds-accent-soft)] font-semibold">
            Launch What-If Simulator →
          </button>
        </div>
      `,
    },
    {
      id: "widget-village-command",
      title: "Village Command Hub",
      category: "village",
      defaultSpan: 6,
      coreStatic: false,
      desc: "Cross-village watershed, energy, biosecurity & crop resilience digest.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <div class="grid grid-cols-2 gap-2">
            <div class="p-2.5 rounded-xl bg-[var(--ds-bg-subtle)]">
              <div class="text-[var(--ds-text-muted)]">Subsystems Linked</div>
              <div class="font-bold mt-0.5">5 Rural Nodes</div>
            </div>
            <div class="p-2.5 rounded-xl bg-[var(--ds-bg-subtle)]">
              <div class="text-[var(--ds-text-muted)]">Telemetry Stream</div>
              <div class="font-bold text-[var(--ds-accent)] mt-0.5">Pi 4 Aggregator</div>
            </div>
          </div>
          <button type="button" onclick="showSection('village-command')" class="w-full py-2 rounded-xl border border-[var(--ds-border-strong)] hover:bg-[var(--ds-accent-soft)] font-semibold">
            Open Village Command Hub →
          </button>
        </div>
      `,
    },
    {
      id: "widget-solar-microgrid",
      title: "Solar Microgrid OS",
      category: "village",
      defaultSpan: 4,
      coreStatic: false,
      desc: "DC bus generation, LiFePO4 storage state & priority pump load scheduling.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <p class="text-[var(--ds-text-muted)]">Monitor solar panel yield and autonomous irrigation inverter headroom.</p>
          <button type="button" onclick="showSection('solar-energy')" class="w-full py-2 rounded-xl border border-[var(--ds-border-strong)] hover:bg-[var(--ds-accent-soft)] font-semibold">
            Inspect Solar Microgrid →
          </button>
        </div>
      `,
    },
    {
      id: "widget-hydroponics-quick",
      title: "AgriHydro Kratky Station",
      category: "village",
      defaultSpan: 4,
      coreStatic: false,
      desc: "Passive reservoir EC, nutrient pH drift & Raspberry Pi sensor telemetry.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <p class="text-[var(--ds-text-muted)]">Track non-circulating hydroponic EC and solution level stability.</p>
          <button type="button" onclick="showSection('hydroponics')" class="w-full py-2 rounded-xl border border-[var(--ds-border-strong)] hover:bg-[var(--ds-accent-soft)] font-semibold">
            Open AgriHydro Kratky →
          </button>
        </div>
      `,
    },
    {
      id: "widget-security-animal",
      title: "Security & Wildlife Perimeter",
      category: "village",
      defaultSpan: 4,
      coreStatic: false,
      desc: "Motion perimeter zones & non-lethal ultrasonic animal deterrence.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <div class="flex gap-2">
            <button type="button" onclick="showSection('animal-safety')" class="flex-1 py-2 rounded-xl border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)] font-semibold">Animal Rescue</button>
            <button type="button" onclick="showSection('village-security')" class="flex-1 py-2 rounded-xl border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)] font-semibold">Security PIR</button>
          </div>
        </div>
      `,
    },
    {
      id: "widget-pi-gateway",
      title: "Raspberry Pi 4 Central Gateway",
      category: "hardware",
      defaultSpan: 6,
      coreStatic: false,
      desc: "Read-only heartbeat status for the Pi 4 USB gateway and SQLite historian.",
      renderBody: () => {
        const mode = window.AgriPiHub && window.AgriPiHub.online ? "ONLINE · Pi 4 Gateway" : "SIMULATION / Offline Hub";
        return `
          <div class="space-y-3 text-xs">
            <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)] border border-[var(--ds-border)] flex items-center justify-between">
              <span class="font-semibold">Gateway Status</span>
              <span class="font-mono font-bold text-[var(--ds-accent)]">${mode}</span>
            </div>
            <button type="button" onclick="showSection('hardware')" class="w-full py-2 rounded-xl border border-[var(--ds-border-strong)] hover:bg-[var(--ds-accent-soft)] font-semibold">
              Open Hardware Gateway Monitor →
            </button>
          </div>
        `;
      },
    },
    {
      id: "widget-arduino-mega",
      title: "Arduino Mega Safety Pinout",
      category: "hardware",
      defaultSpan: 6,
      coreStatic: false,
      desc: "Read-only pin assignments: D2 Float Interlock, D4–D8 Pumps/Valves, A0–A2 Sensors.",
      renderBody: () => `
        <div class="space-y-2.5 text-xs">
          <div class="p-2.5 rounded-xl bg-[var(--ds-bg-subtle)] border border-[var(--ds-border)] font-mono text-[11px]">
            D2 Float Interlock · D4 Water · D5 N · D6 P · D7 K · D8 Lime · A0–A2 Analog
          </div>
          <p class="text-[11px] text-[var(--ds-text-muted)]">Protected Hardware Rule: Dashboard themes and widget layouts cannot alter thresholds or fire relays.</p>
        </div>
      `,
    },
  ];

  function createDynamicWidgetElement(def) {
    const el = document.createElement("div");
    el.id = def.id;
    el.className = `widget-card ds-card widget-span-${def.defaultSpan || 6}`;
    el.setAttribute("data-widget-id", def.id);
    el.innerHTML = `
      <div class="widget-edit-controls items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[var(--ds-border)] text-[11px]">
        <span class="font-bold text-[var(--ds-accent)] truncate">⋮⋮ ${def.title}</span>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" onclick="AgriCustom.moveWidget('${def.id}', -1)" title="Move earlier" class="px-1.5 py-0.5 rounded border border-[var(--ds-border)]">↑</button>
          <button type="button" onclick="AgriCustom.moveWidget('${def.id}', 1)" title="Move later" class="px-1.5 py-0.5 rounded border border-[var(--ds-border)]">↓</button>
          <button type="button" onclick="AgriCustom.cycleWidgetSpan('${def.id}')" title="Resize width" class="px-1.5 py-0.5 rounded border border-[var(--ds-border)] font-mono">↔</button>
          <button type="button" onclick="AgriCustom.toggleWidgetVisibility('${def.id}')" title="Hide widget" class="px-1.5 py-0.5 rounded border border-[var(--ds-border)] text-rose-400">✕</button>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2 mb-3">
        <h4 class="font-bold text-sm">${def.title}</h4>
        <span class="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-[var(--ds-bg-subtle)] text-[var(--ds-text-muted)]">${def.category}</span>
      </div>
      <div class="widget-dynamic-body flex-1">${def.renderBody ? def.renderBody() : ""}</div>
    `;
    return el;
  }

  function ensureEditBarOnCoreWidget(el, def) {
    if (!el || el.querySelector(":scope > .widget-edit-controls")) return;
    const bar = document.createElement("div");
    bar.className = "widget-edit-controls items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[var(--ds-border)] text-[11px]";
    bar.innerHTML = `
      <span class="font-bold text-[var(--ds-accent)] truncate">⋮⋮ ${def.title}</span>
      <div class="flex items-center gap-1 shrink-0">
        <button type="button" onclick="AgriCustom.moveWidget('${def.id}', -1)" title="Move earlier" class="px-1.5 py-0.5 rounded border border-[var(--ds-border)]">↑</button>
        <button type="button" onclick="AgriCustom.moveWidget('${def.id}', 1)" title="Move later" class="px-1.5 py-0.5 rounded border border-[var(--ds-border)]">↓</button>
        <button type="button" onclick="AgriCustom.cycleWidgetSpan('${def.id}')" title="Resize column width" class="px-1.5 py-0.5 rounded border border-[var(--ds-border)] font-mono">↔</button>
        <button type="button" onclick="AgriCustom.toggleWidgetVisibility('${def.id}')" title="Hide widget" class="px-1.5 py-0.5 rounded border border-[var(--ds-border)] text-rose-400">✕</button>
      </div>
    `;
    el.insertBefore(bar, el.firstChild);
  }

  window.AgriWidgets = {
    CATEGORIES: WIDGET_CATEGORIES,
    CATALOG: WIDGET_CATALOG,

    getCatalog() {
      return WIDGET_CATALOG.slice();
    },

    getWidgetDef(widgetId) {
      return WIDGET_CATALOG.find((w) => w.id === widgetId) || null;
    },

    syncGrid(widgetItems, isEditing) {
      const container = document.getElementById("dashboard-widgets-container");
      if (!container) return;

      container.classList.add("widget-grid-12");
      container.classList.toggle("is-layout-editing", Boolean(isEditing));

      // Keep known widget elements updated in order, visibility, span, and drag handles
      const configuredMap = new Map();
      (widgetItems || []).forEach((w, idx) => configuredMap.set(w.id, { ...w, orderIdx: idx }));

      // Ensure edit handles exist on core HTML widgets & materialize missing add-on widgets if visible
      WIDGET_CATALOG.forEach((def) => {
        let el = document.getElementById(def.id);
        const cfg = configuredMap.get(def.id);
        const visible = cfg ? cfg.visible !== false : def.coreStatic;

        if (!el && !def.coreStatic && visible) {
          el = createDynamicWidgetElement(def);
          container.appendChild(el);
        } else if (el && !def.coreStatic && visible) {
          const body = el.querySelector(".widget-dynamic-body");
          if (body && def.renderBody) body.innerHTML = def.renderBody();
        }

        if (!el) return;
        el.classList.add("widget-card");
        el.classList.remove("widget-span-3", "widget-span-4", "widget-span-6", "widget-span-8", "widget-span-12");
        const span = (cfg && cfg.span) || def.defaultSpan || 6;
        el.classList.add(`widget-span-${span}`);
        el.style.order = cfg ? String(cfg.orderIdx + 1) : "99";
        el.classList.toggle("hidden", !visible);
        ensureEditBarOnCoreWidget(el, def);

        el.draggable = Boolean(isEditing);
        el.setAttribute("data-widget-id", def.id);
      });
    },

    refreshDynamicBodies() {
      WIDGET_CATALOG.forEach((def) => {
        if (def.coreStatic || !def.renderBody) return;
        const el = document.getElementById(def.id);
        if (!el || el.classList.contains("hidden")) return;
        const body = el.querySelector(".widget-dynamic-body");
        if (body) body.innerHTML = def.renderBody();
      });
    },

    askAgriBotPreset(promptText) {
      if (window.showSection) window.showSection("agribot");
      const input = document.getElementById("agribot-workspace-input") || document.getElementById("agribot-input");
      if (input) {
        input.value = promptText;
        input.focus();
      }
    },
  };
})();
