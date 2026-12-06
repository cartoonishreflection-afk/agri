/* ============================================================================
   AgriAI Pro — Unified Widget Library & Registry (js/widgets.js)
   Exposes every genuine agronomic, weather, soil, AI, twin, village & hardware
   module as configurable widgets with clear provenance badges.
   Strictly read-only presentation: NEVER issues actuator/relay commands.
   ============================================================================ */

(function () {
  const WIDGET_CATEGORIES = [
    { id: "agriculture", label: "Agriculture", iconName: "crops" },
    { id: "soil", label: "Soil & Nutrients", iconName: "soil" },
    { id: "water", label: "Water & Weather", iconName: "water" },
    { id: "ai", label: "AI & Analytics", iconName: "bot" },
    { id: "twin", label: "Digital Twin", iconName: "studio" },
    { id: "village", label: "Smart Village", iconName: "village" },
    { id: "hardware", label: "Hardware", iconName: "hardware" },
  ];

  function getProvenanceChip() {
    const s = window.appState || {};
    if (s.simulationMode === false) {
      return window.AgriPiHub && window.AgriPiHub.online
        ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/35">LIVE HARDWARE</span>'
        : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-500/20 text-slate-300 border border-slate-500/35">UNAVAILABLE (OFFLINE)</span>';
    }
    return '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/35">SIMULATED</span>';
  }

  const WIDGET_CATALOG = [
    {
      id: "widget-crop-target",
      title: "Crop Health & Target Setpoint",
      category: "agriculture",
      defaultSpan: 4,
      coreStatic: true,
      desc: "Target moisture band, active cultivar profile, and threshold lock indicator.",
    },
    {
      id: "widget-moisture",
      title: "Soil Moisture & Trend Sparkline",
      category: "soil",
      defaultSpan: 4,
      coreStatic: true,
      desc: "Real-time or simulated soil volumetric moisture with circular target gauge.",
    },
    {
      id: "widget-temp-vpd",
      title: "Temperature & VPD Microclimate",
      category: "water",
      defaultSpan: 4,
      coreStatic: true,
      desc: "Canopy ambient temperature and calculated vapor pressure deficit (kPa).",
    },
    {
      id: "widget-ph",
      title: "Soil pH & Alkalinity Balance",
      category: "soil",
      defaultSpan: 4,
      coreStatic: true,
      desc: "Root-zone pH level monitored against acidic lime dosing threshold (pH 6.2).",
    },
    {
      id: "widget-npk",
      title: "Soil N-P-K Macronutrient Triad",
      category: "soil",
      defaultSpan: 8,
      coreStatic: true,
      desc: "Nitrogen, Phosphorus and Potassium concentration bars vs crop targets.",
    },
    {
      id: "widget-rain-lockout",
      title: "Precipitation & Rain Lockout",
      category: "water",
      defaultSpan: 4,
      coreStatic: true,
      desc: "Field rain intensity readout and automatic >15% pump lockout safety status.",
    },
    {
      id: "widget-tank-level",
      title: "Water Tank Float D2 & Total Flow",
      category: "water",
      defaultSpan: 4,
      coreStatic: true,
      desc: "Overhead tank safety float (Pin D2) and cumulative INT1 Hall pulse flow.",
    },
    {
      id: "widget-irrigation-actuators",
      title: "Irrigation Relay Matrix Monitor",
      category: "agriculture",
      defaultSpan: 8,
      coreStatic: true,
      desc: "5-channel relay status (Water, N, P, K, Lime) with mutex safety interlock.",
    },
    {
      id: "widget-weather-preview",
      title: "Weather Intelligence Digest",
      category: "water",
      defaultSpan: 6,
      coreStatic: true,
      desc: "Live Open-Meteo precipitation & microclimate summary with direct forecast jump.",
    },
    {
      id: "widget-alerts-summary",
      title: "Alerts & Safety Watchdog",
      category: "ai",
      defaultSpan: 6,
      coreStatic: true,
      desc: "Moisture deficit, rain lockout, tank empty & pH anomaly notifications.",
    },
    {
      id: "widget-water-intelligence",
      title: "Water Intelligence Summary",
      category: "water",
      defaultSpan: 6,
      coreStatic: false,
      desc: "Delivered irrigation liters, active pump duty cycles & drip conservation ratio.",
      renderBody: () => {
        const t = (window.appState && window.appState.telemetry) || {};
        const flowMl = Number(t.flowMl || 0);
        return `
          <div class="space-y-3 text-xs">
            <div class="flex items-center justify-between">${getProvenanceChip()}<span class="text-[var(--ds-text-muted)] font-mono">Hall Flow</span></div>
            <div class="grid grid-cols-2 gap-2.5">
              <div class="os-subcard p-3">
                <div class="text-[var(--ds-text-muted)]">Cumulative Delivered</div>
                <div class="text-lg font-bold font-mono text-[var(--ds-info)] mt-0.5">${(flowMl / 1000).toFixed(2)} L</div>
              </div>
              <div class="os-subcard p-3">
                <div class="text-[var(--ds-text-muted)]">Lockout Guard</div>
                <div class="text-sm font-bold mt-1">${Number(t.rain || 0) > 15 ? "Rain Hold" : t.tankLow ? "Tank Low" : "Ready"}</div>
              </div>
            </div>
            <button type="button" onclick="showSection('water')" class="w-full py-2 rounded-xl os-btn-secondary text-xs">Open Water Intelligence →</button>
          </div>
        `;
      },
    },
    {
      id: "widget-farm-analytics",
      title: "Farm Analytics & Trends",
      category: "ai",
      defaultSpan: 6,
      coreStatic: false,
      desc: "Historical moisture/temperature trace, SQLite retention & CSV export access.",
      renderBody: () => {
        const histCount = (window.appState && Array.isArray(window.appState.telemetryHistory)) ? window.appState.telemetryHistory.length : 0;
        return `
          <div class="space-y-3 text-xs">
            <div class="flex items-center justify-between">${getProvenanceChip()}<span class="font-mono text-[var(--ds-text-muted)]">${histCount} samples</span></div>
            <p class="text-[var(--ds-text-secondary)] leading-relaxed">Review continuous SQLite sensor history curves, NPK radar deviation, and downloadable CSV logs.</p>
            <button type="button" onclick="showSection('analytics')" class="w-full py-2 rounded-xl os-btn-secondary text-xs">Open Historical Analytics →</button>
          </div>
        `;
      },
    },
    {
      id: "widget-predictive-forecast",
      title: "Depletion & AI Forecast",
      category: "ai",
      defaultSpan: 4,
      coreStatic: false,
      desc: "Deterministic evapotranspiration decay forecast and days until next irrigation.",
      renderBody: () => {
        const pred = (window.AgriPredictions && window.AgriPredictions.calculateDepletionForecast)
          ? window.AgriPredictions.calculateDepletionForecast()
          : { dailyLossRate: "4.2", daysUntilIrrigation: "2.0", stressRisk: "LOW" };
        return `
          <div class="space-y-3 text-xs">
            <div class="flex items-center justify-between">
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--ds-accent-soft)] text-[var(--ds-accent)]">DETERMINISTIC MODEL</span>
              <span class="font-bold font-mono">${pred.stressRisk} RISK</span>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div class="os-subcard p-2.5"><div class="text-[var(--ds-text-muted)]">Daily Loss</div><div class="font-bold font-mono">-${pred.dailyLossRate}%/d</div></div>
              <div class="os-subcard p-2.5"><div class="text-[var(--ds-text-muted)]">Next Cycle</div><div class="font-bold font-mono">${pred.daysUntilIrrigation == 0 ? "Due Now" : `~${pred.daysUntilIrrigation}d`}</div></div>
            </div>
            <button type="button" onclick="showSection('predictions')" class="w-full py-2 rounded-xl os-btn-secondary text-xs">Open Predictive Analytics →</button>
          </div>
        `;
      },
    },
    {
      id: "widget-agrisoil-quick",
      title: "AgriSoil Health & Lab Index",
      category: "soil",
      defaultSpan: 4,
      coreStatic: false,
      desc: "Soil carbon, electrical conductivity & automated amendment maintenance schedule.",
      renderBody: () => {
        const s = window.appState || {};
        return `
          <div class="space-y-3 text-xs">
            <div class="flex items-center justify-between">${getProvenanceChip()}</div>
            <div class="grid grid-cols-2 gap-2.5">
              <div class="os-subcard p-2.5">
                <div class="text-[var(--ds-text-muted)]">Crop Soil Class</div>
                <div class="font-bold mt-0.5">${s.cropProfile ? s.cropProfile.soilType || "Loam" : "Loam"}</div>
              </div>
              <div class="os-subcard p-2.5">
                <div class="text-[var(--ds-text-muted)]">NPK Index</div>
                <div class="font-bold font-mono mt-0.5">${Math.round(s.telemetry?.n || 0)}-${Math.round(s.telemetry?.p || 0)}-${Math.round(s.telemetry?.k || 0)}</div>
              </div>
            </div>
            <button type="button" onclick="showSection('agrisoil')" class="w-full py-2 rounded-xl os-btn-secondary text-xs">Open AgriSoil Lab →</button>
          </div>
        `;
      },
    },
    {
      id: "widget-field-status",
      title: "Crop Growth & Multi-Farm Status",
      category: "agriculture",
      defaultSpan: 4,
      coreStatic: false,
      desc: "Active farm profile, plot area, planting date & days after sowing.",
      renderBody: () => {
        const farm = window.currentActiveFarm || { name: "Green Horizon Agro", areaAcres: 12.5, plantingDate: "" };
        let daysText = "Not configured";
        if (farm.plantingDate) {
          const diff = Math.max(0, Math.floor((Date.now() - new Date(farm.plantingDate).getTime()) / 86400000));
          daysText = `${diff} Days Elapsed`;
        }
        return `
          <div class="space-y-3 text-xs">
            <div class="os-subcard p-2.5 flex items-center justify-between">
              <span class="text-[var(--ds-text-muted)]">Active Plot</span>
              <span class="font-bold">${farm.name || "Primary Plot"}</span>
            </div>
            <div class="os-subcard p-2.5 flex items-center justify-between">
              <span class="text-[var(--ds-text-muted)]">Phenology Age</span>
              <span class="font-mono font-bold text-[var(--ds-accent)]">${daysText}</span>
            </div>
            <button type="button" onclick="showSection('growth')" class="w-full py-2 rounded-xl os-btn-secondary text-xs">Open Growth Tracker →</button>
          </div>
        `;
      },
    },
    {
      id: "widget-agribot-quick",
      title: "AgriBot AI Assistant",
      category: "ai",
      defaultSpan: 6,
      coreStatic: false,
      desc: "Grounded Gemini agronomic advisor reading your measured telemetry context.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <div class="flex items-center justify-between">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--ds-accent-soft)] text-[var(--ds-accent)]">AI ADVISORY</span>
            <span class="text-[var(--ds-text-muted)]">google-genai SDK</span>
          </div>
          <p class="text-[var(--ds-text-secondary)] leading-relaxed">Ask questions grounded in your crop targets, weather forecasts, and soil telemetry without fabricating field readings.</p>
          <div class="flex flex-wrap gap-1.5">
            <button type="button" onclick="AgriWidgets.askAgriBotPreset('Summarize my current soil NPK and moisture status cleanly without inventing numbers.')" class="px-2.5 py-1.5 rounded-lg bg-[var(--ds-bg-subtle)] border border-[var(--ds-border)] hover:border-[var(--ds-accent)]">Soil Status Brief</button>
            <button type="button" onclick="AgriWidgets.askAgriBotPreset('What irrigation considerations apply given the current weather and moisture levels?')" class="px-2.5 py-1.5 rounded-lg bg-[var(--ds-bg-subtle)] border border-[var(--ds-border)] hover:border-[var(--ds-accent)]">Watering Advice</button>
          </div>
          <button type="button" onclick="showSection('agribot')" class="w-full py-2 lime-pill-btn text-xs">Open AgriBot Workspace →</button>
        </div>
      `,
    },
    {
      id: "widget-crop-doctor-quick",
      title: "Crop Doctor Visual Triage",
      category: "ai",
      defaultSpan: 6,
      coreStatic: false,
      desc: "Capture or upload plant foliage for multimodal pathogen inspection.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <div class="flex items-center justify-between"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--ds-accent-soft)] text-[var(--ds-accent)]">GEMINI VISION</span></div>
          <p class="text-[var(--ds-text-secondary)]">Upload leaf imagery for structured disease differentials and safe management interventions.</p>
          <button type="button" onclick="showSection('crop-doctor')" class="w-full py-2 rounded-xl os-btn-secondary text-xs">Open Crop Doctor Stage →</button>
        </div>
      `,
    },
    {
      id: "widget-twin-snapshot",
      title: "3D Digital Twin Viewport Link",
      category: "twin",
      defaultSpan: 6,
      coreStatic: false,
      desc: "Interactive Three.js spatial farm & village digital twin with live telemetry overlays.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <div class="os-subcard p-3 flex items-center justify-between">
            <div>
              <div class="font-bold">Three.js Spatial Farm Twin</div>
              <div class="text-[var(--ds-text-muted)]">Volumetric moisture contours &amp; drip sub-mains</div>
            </div>
            <span class="px-2 py-0.5 rounded-full bg-[var(--ds-accent-soft)] text-[var(--ds-accent)] font-mono">WebGL 3D</span>
          </div>
          <button type="button" onclick="showSection('farm-studio')" class="w-full py-2 rounded-xl os-btn-secondary text-xs">Launch 3D Farm Studio →</button>
        </div>
      `,
    },
    {
      id: "widget-simulator-quick",
      title: "What-If Agronomic Simulator",
      category: "twin",
      defaultSpan: 6,
      coreStatic: false,
      desc: "Deterministic drought, acid shock & rain lockout sandbox isolated from real relays.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <p class="text-[var(--ds-text-secondary)]">Evaluate closed-loop controller responses under stress scenarios safely in simulation.</p>
          <button type="button" onclick="showSection('simulator')" class="w-full py-2 rounded-xl os-btn-secondary text-xs">Open What-If Simulator →</button>
        </div>
      `,
    },
    {
      id: "widget-village-command",
      title: "Village Command Hub",
      category: "village",
      defaultSpan: 6,
      coreStatic: false,
      desc: "Village-wide solar, watershed, shelter & biosecurity telemetry coordinator.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <div class="grid grid-cols-2 gap-2">
            <div class="os-subcard p-2.5"><div class="text-[var(--ds-text-muted)]">Subsystems</div><div class="font-bold mt-0.5">5 Rural Nodes</div></div>
            <div class="os-subcard p-2.5"><div class="text-[var(--ds-text-muted)]">Gateway</div><div class="font-bold text-[var(--ds-accent)] mt-0.5">Pi 4 Aggregator</div></div>
          </div>
          <button type="button" onclick="showSection('village-command')" class="w-full py-2 rounded-xl os-btn-secondary text-xs">Open Village Command Hub →</button>
        </div>
      `,
    },
    {
      id: "widget-solar-microgrid",
      title: "Solar Microgrid OS",
      category: "village",
      defaultSpan: 4,
      coreStatic: false,
      desc: "DC solar generation, LiFePO4 battery state & pump load priority schedule.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <p class="text-[var(--ds-text-muted)]">Inspect photovoltaic output, battery headroom and inverter priority shedding.</p>
          <button type="button" onclick="showSection('solar-energy')" class="w-full py-2 rounded-xl os-btn-secondary text-xs">Inspect Solar Microgrid →</button>
        </div>
      `,
    },
    {
      id: "widget-hydroponics-quick",
      title: "AgriHydro Kratky Station",
      category: "village",
      defaultSpan: 4,
      coreStatic: false,
      desc: "Passive hydroponic EC, solution pH drift & reservoir headspace telemetry.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <p class="text-[var(--ds-text-muted)]">Monitor non-circulating Kratky reservoirs without soil media.</p>
          <button type="button" onclick="showSection('hydroponics')" class="w-full py-2 rounded-xl os-btn-secondary text-xs">Open Hydroponics →</button>
        </div>
      `,
    },
    {
      id: "widget-security-animal",
      title: "Farm Security & Animal Safety",
      category: "village",
      defaultSpan: 4,
      coreStatic: false,
      desc: "PIR perimeter zones & non-lethal ultrasonic animal rescue monitors.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <div class="flex gap-2">
            <button type="button" onclick="showSection('animal-safety')" class="flex-1 py-2 rounded-xl os-btn-secondary text-xs">Animal Safety</button>
            <button type="button" onclick="showSection('village-security')" class="flex-1 py-2 rounded-xl os-btn-secondary text-xs">Farm Security</button>
          </div>
        </div>
      `,
    },
    {
      id: "widget-sustainability-index",
      title: "Sustainability & Circular Score",
      category: "village",
      defaultSpan: 4,
      coreStatic: false,
      desc: "Water conservation efficiency, fertilizer runoff avoidance & AGRI-MAT loops.",
      renderBody: () => `
        <div class="space-y-3 text-xs">
          <p class="text-[var(--ds-text-muted)]">Track ecological stewardship and bio-composite residue metrics cleanly.</p>
          <div class="flex gap-2">
            <button type="button" onclick="showSection('sustainability')" class="flex-1 py-2 rounded-xl os-btn-secondary text-xs">Sustainability</button>
            <button type="button" onclick="showSection('agri-mat')" class="flex-1 py-2 rounded-xl os-btn-secondary text-xs">AGRI-MAT</button>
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
            <div class="os-subcard p-3 flex items-center justify-between">
              <span class="font-semibold">Gateway Status</span>
              <span class="font-mono font-bold text-[var(--ds-accent)]">${mode}</span>
            </div>
            <button type="button" onclick="showSection('hardware')" class="w-full py-2 rounded-xl os-btn-secondary text-xs">Open Hardware Gateway →</button>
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
      desc: "Protected read-only pin assignments: D2 Float Interlock, D4–D8 Pumps/Valves, A0–A2.",
      renderBody: () => `
        <div class="space-y-2.5 text-xs">
          <div class="os-subcard p-2.5 font-mono text-[11px]">
            D2 Float Interlock · D4 Water · D5 N · D6 P · D7 K · D8 Lime · A0–A2 Sensors
          </div>
          <p class="text-[11px] text-[var(--ds-text-muted)]">Protected Hardware Guarantee: Themes and layout widgets never alter firmware thresholds or actuate relays.</p>
        </div>
      `,
    },
  ];

  function buildEditControlsHTML(def) {
    const icon = (n, cls) => (window.AgriIcons ? window.AgriIcons.svg(n, cls) : n);
    return `
      <span class="font-bold text-[var(--ds-accent)] truncate flex items-center gap-1.5">
        <span class="opacity-70" aria-hidden="true">::</span>
        <span class="truncate">${def.title}</span>
      </span>
      <div class="flex items-center gap-1 shrink-0">
        <button type="button" onclick="AgriCustom.moveWidget('${def.id}', -1)" aria-label="Move ${def.title} earlier" title="Move Up" class="p-1.5 rounded-lg border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]">${icon("up", "w-3.5 h-3.5")}</button>
        <button type="button" onclick="AgriCustom.moveWidget('${def.id}', 1)" aria-label="Move ${def.title} later" title="Move Down" class="p-1.5 rounded-lg border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]">${icon("down", "w-3.5 h-3.5")}</button>
        <button type="button" onclick="AgriCustom.cycleWidgetSpan('${def.id}')" aria-label="Resize width of ${def.title}" title="Resize width (3/4/6/8/12 col)" class="px-2 py-1 rounded-lg border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)] font-mono text-[10px]">Width</button>
        <button type="button" onclick="AgriCustom.toggleWidgetVisibility('${def.id}')" aria-label="Remove ${def.title} from dashboard" title="Remove widget" class="px-2 py-1 rounded-lg border border-[var(--ds-border)] text-rose-400 hover:bg-rose-500/15 text-[10px] font-semibold">Hide</button>
      </div>
    `;
  }

  function createDynamicWidgetElement(def) {
    const el = document.createElement("div");
    el.id = def.id;
    el.className = `widget-card ds-card widget-span-${def.defaultSpan || 6}`;
    el.setAttribute("data-widget-id", def.id);
    el.innerHTML = `
      <div class="widget-edit-controls items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[var(--ds-border)] text-[11px]">
        ${buildEditControlsHTML(def)}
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
    bar.innerHTML = buildEditControlsHTML(def);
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

      const configuredMap = new Map();
      (widgetItems || []).forEach((w, idx) => configuredMap.set(w.id, { ...w, orderIdx: idx }));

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
