/* ============================================================================
   AgriAI Pro — 24-Template Gallery & Create-Your-Own-Dashboard Builder
   Module: js/dashboard-customization.js
   - 24 structurally distinct Ready-Made Dashboard Templates across 6 domains
   - Full visual Create Your Own Dashboard Builder (Blank or Starter, Widget Library,
     Drag & Drop + Keyboard/Button reorder, 3/4/6/8/12-col resize, Preview, Save,
     Rename, Duplicate, Delete with confirmation, Default dashboard pinning)
   - Strictly separated persistence from Personalise Appearance & Hardware configs
   ============================================================================ */

(function () {
  const STUDIO_STORAGE_KEY = "agriai_dashboard_studio_v3";
  const LEGACY_STUDIO_KEY = "agriai_dashboard_studio_v2";
  const SPAN_STEPS = [3, 4, 6, 8, 12];
  const SPAN_LABELS = { 3: "Quarter (3)", 4: "Third (4)", 6: "Half (6)", 8: "Wide (8)", 12: "Full (12)" };

  const DEFAULT_LAYOUT_ITEMS = [
    { id: "widget-crop-target", visible: true, span: 4 },
    { id: "widget-moisture", visible: true, span: 4 },
    { id: "widget-temp-vpd", visible: true, span: 4 },
    { id: "widget-npk", visible: true, span: 8 },
    { id: "widget-ph", visible: true, span: 4 },
    { id: "widget-rain-lockout", visible: true, span: 4 },
    { id: "widget-tank-level", visible: true, span: 4 },
    { id: "widget-weather-preview", visible: true, span: 4 },
    { id: "widget-irrigation-actuators", visible: true, span: 8 },
    { id: "widget-alerts-summary", visible: true, span: 4 },
    { id: "widget-agribot-quick", visible: true, span: 6 },
    { id: "widget-twin-snapshot", visible: true, span: 6 },
  ];

  // 24 Structurally & Visually Distinct Dashboard Templates across 6 Categories
  const DASHBOARD_TEMPLATES = [
    // --- A. Agricultural Operations (1-6) ---
    {
      id: "smart-farmer",
      name: "AgriAI Signature",
      category: "Agricultural Operations",
      layoutMode: "signature-spatial",
      styleMode: "glass",
      themeId: "agri-emerald",
      badge: "Emerald Glass",
      desc: "Default reference layout pairing translucent olive-emerald frosted cards with live crop targets, NPK, weather & AgriBot.",
      items: JSON.parse(JSON.stringify(DEFAULT_LAYOUT_ITEMS)),
    },
    {
      id: "precision-agriculture",
      name: "Precision Agriculture",
      category: "Agricultural Operations",
      layoutMode: "precision-bento",
      styleMode: "glass",
      themeId: "agri-emerald",
      badge: "Bento Grid",
      desc: "Asymmetric Bento layout anchoring a double-height Soil N-P-K spotlight beside moisture curves & predictive depletion.",
      items: [
        { id: "widget-npk", visible: true, span: 4 },
        { id: "widget-crop-target", visible: true, span: 8 },
        { id: "widget-moisture", visible: true, span: 4 },
        { id: "widget-predictive-forecast", visible: true, span: 4 },
        { id: "widget-ph", visible: true, span: 4 },
        { id: "widget-agrisoil-quick", visible: true, span: 6 },
        { id: "widget-weather-preview", visible: true, span: 6 },
      ],
    },
    {
      id: "farm-operations",
      name: "Farm Operations",
      category: "Agricultural Operations",
      layoutMode: "ops-command",
      styleMode: "glass",
      themeId: "enterprise",
      badge: "Command Center",
      desc: "Operational dispatch console anchoring full-width irrigation relays above tank float, rain guard & daily alerts.",
      items: [
        { id: "widget-irrigation-actuators", visible: true, span: 12 },
        { id: "widget-tank-level", visible: true, span: 3 },
        { id: "widget-rain-lockout", visible: true, span: 3 },
        { id: "widget-field-status", visible: true, span: 3 },
        { id: "widget-alerts-summary", visible: true, span: 3 },
        { id: "widget-moisture", visible: true, span: 6 },
        { id: "widget-water-intelligence", visible: true, span: 6 },
      ],
    },
    {
      id: "crop-intelligence",
      name: "Crop Intelligence",
      category: "Agricultural Operations",
      layoutMode: "signature-spatial",
      styleMode: "glass",
      heroImg: "assets/images/greenhouse-canopy.jpg",
      themeId: "natural-earth",
      badge: "Botanical Visual",
      desc: "Crop-centric visual workspace framing sunlit glasshouse imagery over cultivar targets, growth phase & Crop Doctor triage.",
      items: [
        { id: "widget-crop-target", visible: true, span: 6 },
        { id: "widget-field-status", visible: true, span: 6 },
        { id: "widget-crop-doctor-quick", visible: true, span: 4 },
        { id: "widget-temp-vpd", visible: true, span: 4 },
        { id: "widget-moisture", visible: true, span: 4 },
        { id: "widget-npk", visible: true, span: 8 },
        { id: "widget-agribot-quick", visible: true, span: 4 },
      ],
    },
    {
      id: "irrigation-control",
      name: "Irrigation Control",
      category: "Agricultural Operations",
      layoutMode: "ops-command",
      styleMode: "neu",
      themeId: "enterprise",
      badge: "Hydro Industrial",
      desc: "Industrial embossed control desk front-loading 5-relay manifolds, tank D2 safety float & precipitation interlocks.",
      items: [
        { id: "widget-irrigation-actuators", visible: true, span: 12 },
        { id: "widget-water-intelligence", visible: true, span: 6 },
        { id: "widget-tank-level", visible: true, span: 3 },
        { id: "widget-rain-lockout", visible: true, span: 3 },
        { id: "widget-moisture", visible: true, span: 6 },
        { id: "widget-predictive-forecast", visible: true, span: 6 },
      ],
    },
    {
      id: "soil-intelligence",
      name: "Soil Intelligence Lab",
      category: "Agricultural Operations",
      layoutMode: "lab-scientific",
      styleMode: "minimal",
      heroImg: "assets/images/fertile-soil-crops.jpg",
      themeId: "scientific-intelligence",
      badge: "Root-Zone Lab",
      desc: "Scientific chemistry workbench pairing organic soil imaging with N-P-K quantification, pH neutrality & AgriSoil assays.",
      items: [
        { id: "widget-npk", visible: true, span: 12 },
        { id: "widget-ph", visible: true, span: 4 },
        { id: "widget-agrisoil-quick", visible: true, span: 4 },
        { id: "widget-moisture", visible: true, span: 4 },
        { id: "widget-farm-analytics", visible: true, span: 6 },
        { id: "widget-sustainability-index", visible: true, span: 6 },
      ],
    },

    // --- B. Enterprise Operations (7-10) ---
    {
      id: "enterprise-command-center",
      name: "Enterprise Agriculture",
      category: "Enterprise Operations",
      layoutMode: "enterprise-kpi",
      styleMode: "minimal",
      themeId: "professional-light",
      badge: "Minimal Executive",
      desc: "Clean 4-tile KPI scorecard header over structured farm analytics, village hub & gateway telemetry.",
      items: [
        { id: "widget-crop-target", visible: true, span: 3 },
        { id: "widget-moisture", visible: true, span: 3 },
        { id: "widget-alerts-summary", visible: true, span: 3 },
        { id: "widget-sustainability-index", visible: true, span: 3 },
        { id: "widget-farm-analytics", visible: true, span: 6 },
        { id: "widget-village-command", visible: true, span: 6 },
        { id: "widget-pi-gateway", visible: true, span: 6 },
        { id: "widget-water-intelligence", visible: true, span: 6 },
      ],
    },
    {
      id: "executive-overview",
      name: "Executive Overview",
      category: "Enterprise Operations",
      layoutMode: "enterprise-kpi",
      styleMode: "glass",
      themeId: "enterprise",
      badge: "Portfolio Brief",
      desc: "High-level leadership overview balancing readiness scorecards, water stewardship, weather & AI insights.",
      items: [
        { id: "widget-crop-target", visible: true, span: 3 },
        { id: "widget-sustainability-index", visible: true, span: 3 },
        { id: "widget-water-intelligence", visible: true, span: 3 },
        { id: "widget-alerts-summary", visible: true, span: 3 },
        { id: "widget-weather-preview", visible: true, span: 6 },
        { id: "widget-farm-analytics", visible: true, span: 6 },
        { id: "widget-agribot-quick", visible: true, span: 12 },
      ],
    },
    {
      id: "smart-farming-overview",
      name: "Smart Farming Overview",
      category: "Enterprise Operations",
      layoutMode: "precision-bento",
      styleMode: "glass",
      themeId: "agri-emerald",
      badge: "Balanced Intelligence",
      desc: "Balanced agronomic operations cockpit uniting live sensor telemetry, AI triage & autonomous irrigation.",
      items: [
        { id: "widget-moisture", visible: true, span: 4 },
        { id: "widget-npk", visible: true, span: 8 },
        { id: "widget-crop-target", visible: true, span: 4 },
        { id: "widget-temp-vpd", visible: true, span: 4 },
        { id: "widget-weather-preview", visible: true, span: 4 },
        { id: "widget-irrigation-actuators", visible: true, span: 6 },
        { id: "widget-agribot-quick", visible: true, span: 6 },
      ],
    },
    {
      id: "resource-management",
      name: "Resource Intelligence",
      category: "Enterprise Operations",
      layoutMode: "split-focus",
      styleMode: "glass",
      themeId: "professional-light",
      badge: "Circular Balance",
      desc: "Balances water delivery, overhead reservoir, solar microgrid headroom & circular nutrient efficiency.",
      items: [
        { id: "widget-water-intelligence", visible: true, span: 6 },
        { id: "widget-solar-microgrid", visible: true, span: 6 },
        { id: "widget-tank-level", visible: true, span: 4 },
        { id: "widget-sustainability-index", visible: true, span: 4 },
        { id: "widget-npk", visible: true, span: 4 },
        { id: "widget-farm-analytics", visible: true, span: 12 },
      ],
    },

    // --- C. Research & Analytics (11-13) ---
    {
      id: "scientific-research",
      name: "Research & Analytics",
      category: "Research & Analytics",
      layoutMode: "research-wide",
      styleMode: "glass",
      themeId: "scientific-intelligence",
      badge: "Scientific Lab",
      desc: "Tabular analytical layout pairing N-P-K quantification, pH neutrality, What-If simulation & Crop Doctor.",
      items: [
        { id: "widget-farm-analytics", visible: true, span: 12 },
        { id: "widget-npk", visible: true, span: 8 },
        { id: "widget-ph", visible: true, span: 4 },
        { id: "widget-agrisoil-quick", visible: true, span: 4 },
        { id: "widget-temp-vpd", visible: true, span: 4 },
        { id: "widget-simulator-quick", visible: true, span: 4 },
      ],
    },
    {
      id: "data-analytics",
      name: "Mobile Operations",
      category: "Specialised Dashboards",
      layoutMode: "mobile-first",
      styleMode: "clay",
      themeId: "agri-emerald",
      badge: "Field Ergonomic",
      desc: "Single-column thumb-first field workflow designed cleanly for field walks on phones & tablets.",
      items: [
        { id: "widget-moisture", visible: true, span: 12 },
        { id: "widget-irrigation-actuators", visible: true, span: 12 },
        { id: "widget-crop-doctor-quick", visible: true, span: 12 },
        { id: "widget-agribot-quick", visible: true, span: 12 },
        { id: "widget-alerts-summary", visible: true, span: 12 },
      ],
    },
    // --- D. Smart Village (13-14) ---
    {
      id: "smart-village",
      name: "Smart Village",
      category: "Smart Village",
      layoutMode: "village-orbital",
      styleMode: "glass",
      heroImg: "assets/images/rural-smart-village.jpg",
      themeId: "premium-glass",
      badge: "Village Command",
      desc: "Panoramic rural command hub integrating 3D Digital Twin, Solar Microgrid, Kratky Hydroponics & Perimeter Safety.",
      items: [
        { id: "widget-village-command", visible: true, span: 12 },
        { id: "widget-twin-snapshot", visible: true, span: 6 },
        { id: "widget-solar-microgrid", visible: true, span: 6 },
        { id: "widget-hydroponics-quick", visible: true, span: 4 },
        { id: "widget-security-animal", visible: true, span: 4 },
        { id: "widget-pi-gateway", visible: true, span: 4 },
      ],
    },
    {
      id: "solar-energy-management",
      name: "Solar Microgrid",
      category: "Smart Village",
      layoutMode: "energy-grid",
      styleMode: "oled",
      heroImg: "assets/images/solar-microgrid-farm.jpg",
      themeId: "midnight-farm",
      badge: "15 kWp Energy OS",
      desc: "Clean energy cockpit spotlighting solar PV arrays, 48V LiFePO4 battery headroom & pump load scheduling.",
      items: [
        { id: "widget-solar-microgrid", visible: true, span: 12 },
        { id: "widget-irrigation-actuators", visible: true, span: 8 },
        { id: "widget-tank-level", visible: true, span: 4 },
        { id: "widget-security-animal", visible: true, span: 6 },
        { id: "widget-pi-gateway", visible: true, span: 6 },
      ],
    },
    // --- E. Specialised & Image-Rich (15-18) ---
    {
      id: "premium-natural",
      name: "Nature Immersive (Himraksha)",
      category: "Specialised Dashboards",
      layoutMode: "himraksha-immersive",
      styleMode: "glass",
      heroImg: "assets/images/himraksha-terraces.jpg",
      isHimraksha: true,
      themeId: "natural-earth",
      badge: "Himraksha Photography",
      desc: "Cinematic Himraksha-inspired image-rich experience pairing lush mountain terraces & farm photography with layered frosted telemetry.",
      items: [
        { id: "widget-crop-target", visible: true, span: 4 },
        { id: "widget-moisture", visible: true, span: 4 },
        { id: "widget-weather-preview", visible: true, span: 4 },
        { id: "widget-npk", visible: true, span: 8 },
        { id: "widget-agribot-quick", visible: true, span: 4 },
        { id: "widget-sustainability-index", visible: true, span: 6 },
        { id: "widget-alerts-summary", visible: true, span: 6 },
      ],
    },
    {
      id: "digital-twin-control",
      name: "Digital Twin",
      category: "Specialised Dashboards",
      layoutMode: "twin-hero",
      styleMode: "glass",
      themeId: "premium-glass",
      badge: "Spatial 3D Twin",
      desc: "Full-width interactive Three.js spatial centerpiece anchored cleanly above What-If Simulator & plot telemetry.",
      items: [
        { id: "widget-twin-snapshot", visible: true, span: 12 },
        { id: "widget-simulator-quick", visible: true, span: 6 },
        { id: "widget-moisture", visible: true, span: 3 },
        { id: "widget-crop-target", visible: true, span: 3 },
        { id: "widget-village-command", visible: true, span: 6 },
        { id: "widget-agribot-quick", visible: true, span: 6 },
      ],
    },
    {
      id: "environmental-monitoring",
      name: "Environmental Intelligence",
      category: "Specialised Dashboards",
      layoutMode: "eco-horizon",
      styleMode: "glass",
      themeId: "natural-earth",
      badge: "VPD & Atmosphere",
      desc: "Full-horizon climate monitor pairing 14-day forecasting, VPD stress, precipitation lockout & soil moisture.",
      items: [
        { id: "widget-weather-preview", visible: true, span: 12 },
        { id: "widget-temp-vpd", visible: true, span: 4 },
        { id: "widget-rain-lockout", visible: true, span: 4 },
        { id: "widget-moisture", visible: true, span: 4 },
        { id: "widget-predictive-forecast", visible: true, span: 6 },
        { id: "widget-alerts-summary", visible: true, span: 6 },
      ],
    },
    {
      id: "water-intelligence-ops",
      name: "Water Intelligence",
      category: "Specialised Dashboards",
      layoutMode: "water-cascade",
      styleMode: "glass",
      heroImg: "assets/images/precision-irrigation.jpg",
      themeId: "agri-emerald",
      badge: "Hydro Cascade",
      desc: "Dedicated hydraulic resource workspace uniting drip irrigation photos, D2 tank float, ET0 decay & flow logs.",
      items: [
        { id: "widget-water-intelligence", visible: true, span: 12 },
        { id: "widget-tank-level", visible: true, span: 4 },
        { id: "widget-rain-lockout", visible: true, span: 4 },
        { id: "widget-moisture", visible: true, span: 4 },
        { id: "widget-irrigation-actuators", visible: true, span: 6 },
        { id: "widget-predictive-forecast", visible: true, span: 6 },
      ],
    },

    // --- F. Alternative Style Experiences (21-24) ---
    {
      id: "minimal-comfort",
      name: "Minimal Farm",
      category: "Alternative Experiences",
      layoutMode: "minimal-zen",
      styleMode: "minimal",
      themeId: "minimal-comfort",
      badge: "Distraction-Free",
      desc: "Calm centered single-column-friendly morning checklist keeping only essential field signals.",
      items: [
        { id: "widget-crop-target", visible: true, span: 6 },
        { id: "widget-moisture", visible: true, span: 6 },
        { id: "widget-weather-preview", visible: true, span: 4 },
        { id: "widget-alerts-summary", visible: true, span: 4 },
        { id: "widget-agribot-quick", visible: true, span: 4 },
      ],
    },
    {
      id: "experimental-brutalist",
      name: "Experimental Brutalist",
      category: "Alternative Experiences",
      layoutMode: "editorial-brutalist",
      styleMode: "brutalist",
      themeId: "enterprise",
      badge: "Bold Editorial",
      desc: "High-contrast smoked glass with sharp geometric edges, bold editorial headlines & stark structural framing.",
      items: [
        { id: "widget-alerts-summary", visible: true, span: 4 },
        { id: "widget-moisture", visible: true, span: 4 },
        { id: "widget-crop-target", visible: true, span: 4 },
        { id: "widget-npk", visible: true, span: 12 },
        { id: "widget-irrigation-actuators", visible: true, span: 6 },
        { id: "widget-agribot-quick", visible: true, span: 6 },
      ],
    },
    {
      id: "clay-agriculture",
      name: "Clay Agriculture",
      category: "Alternative Experiences",
      layoutMode: "clay-tactile",
      styleMode: "clay",
      themeId: "natural-earth",
      badge: "Claymorphic Glass",
      desc: "Tactile pillowed translucent glass cards with multi-layered rim highlights & warm approachable field hierarchy.",
      items: [
        { id: "widget-crop-target", visible: true, span: 6 },
        { id: "widget-moisture", visible: true, span: 6 },
        { id: "widget-weather-preview", visible: true, span: 4 },
        { id: "widget-crop-doctor-quick", visible: true, span: 4 },
        { id: "widget-field-status", visible: true, span: 4 },
        { id: "widget-agribot-quick", visible: true, span: 12 },
      ],
    },
    {
      id: "future-agriculture",
      name: "Future Agriculture",
      category: "Alternative Experiences",
      layoutMode: "future-ai",
      styleMode: "glass",
      themeId: "premium-glass",
      badge: "AI-Native HUD",
      desc: "Next-generation AI-first cockpit pairing AgriBot copilot & predictive crop vision beside autonomous hardware controls.",
      items: [
        { id: "widget-agribot-quick", visible: true, span: 8 },
        { id: "widget-crop-doctor-quick", visible: true, span: 4 },
        { id: "widget-twin-snapshot", visible: true, span: 6 },
        { id: "widget-predictive-forecast", visible: true, span: 6 },
        { id: "widget-irrigation-actuators", visible: true, span: 6 },
        { id: "widget-moisture", visible: true, span: 3 },
        { id: "widget-alerts-summary", visible: true, span: 3 },
      ],
    },
    {
      id: "neumorphic-control",
      name: "Neumorphic Control",
      category: "Alternative Experiences",
      layoutMode: "neu-control",
      styleMode: "neu",
      themeId: "midnight-farm",
      badge: "Tactile Controls",
      desc: "Embossed tactile hardware deck with soft neumorphic depth wells for relays, float sensors & pumps.",
      items: [
        { id: "widget-irrigation-actuators", visible: true, span: 12 },
        { id: "widget-tank-level", visible: true, span: 4 },
        { id: "widget-rain-lockout", visible: true, span: 4 },
        { id: "widget-moisture", visible: true, span: 4 },
        { id: "widget-weather-preview", visible: true, span: 6 },
        { id: "widget-alerts-summary", visible: true, span: 6 },
      ],
    },
    // Preserved legacy ID mapping to Advanced Technical
    {
      id: "automation-control",
      name: "Advanced Technical",
      category: "Research & Analytics",
      layoutMode: "tech-console",
      styleMode: "oled",
      themeId: "midnight-farm",
      badge: "Pi 4 & Mega Pins",
      desc: "Engineering cockpit spotlighting Raspberry Pi 4 gateway, Arduino Mega D2-D8 pinout & direct relay controls.",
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
  ];

  const TEMPLATE_CATEGORIES = [
    "All",
    "Agricultural Operations",
    "Enterprise Operations",
    "Research & Analytics",
    "Smart Village",
    "Specialised Dashboards",
    "Alternative Experiences",
  ];

  let state = {
    version: 3,
    mode: "custom", // 'template' | 'custom'
    activeTemplateId: "smart-farmer",
    defaultDashboardId: "layout-default",
    activeLayoutId: "layout-default",
    layouts: [
      {
        id: "layout-default",
        name: "My AgriAI Signature Workspace",
        layoutMode: "signature-spatial",
        items: JSON.parse(JSON.stringify(DEFAULT_LAYOUT_ITEMS)),
      },
    ],
  };

  let isEditMode = false;
  let draggedWidgetId = null;
  let activeLibraryCategory = "all";
  let activeLibraryQuery = "";
  let activeTemplateCategory = "All";
  let activeTemplateQuery = "";
  let dragEventsBound = false;
  let builderDraft = null; // Unsaved working copy for safe Preview/Save/Cancel
  let undoStack = [];
  let previewTemplateId = null;
  let createWizardOpen = false;
  let renameTargetId = null;
  let deleteConfirmId = null;

  function loadLocal() {
    try {
      const raw = localStorage.getItem(STUDIO_STORAGE_KEY) || localStorage.getItem(LEGACY_STUDIO_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.layouts) && parsed.layouts.length > 0) {
          state = {
            version: 3,
            mode: parsed.mode || "custom",
            activeTemplateId: parsed.activeTemplateId || parsed.activePresetId || "smart-farmer",
            defaultDashboardId: parsed.defaultDashboardId || parsed.layouts[0].id,
            activeLayoutId: parsed.activeLayoutId || parsed.defaultDashboardId || parsed.layouts[0].id,
            layouts: parsed.layouts,
          };
        }
      }
    } catch (e) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
    if (window.AgriDB && window.AgriDB.Preferences && typeof window.AgriDB.Preferences.set === "function") {
      try {
        window.AgriDB.Preferences.set("dashboardStudio", state);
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

  function getActiveTemplate() {
    return DASHBOARD_TEMPLATES.find((t) => t.id === state.activeTemplateId) || DASHBOARD_TEMPLATES[0];
  }

  function getActiveLayout() {
    if (builderDraft) return builderDraft;
    if (state.mode === "template") {
      const tpl = getActiveTemplate();
      return {
        id: tpl.id,
        name: tpl.name,
        layoutMode: tpl.layoutMode,
        styleMode: tpl.styleMode || "glass",
        heroImg: tpl.heroImg || "",
        isHimraksha: Boolean(tpl.isHimraksha),
        badge: tpl.badge || "",
        category: tpl.category || "",
        desc: tpl.desc || "",
        isTemplate: true,
        items: tpl.items,
      };
    }
    let layout = state.layouts.find((l) => l.id === state.activeLayoutId);
    if (!layout) {
      layout = state.layouts[0];
      state.activeLayoutId = layout.id;
    }
    return layout;
  }

  function renderWireframePreviewHTML(items, accentColor) {
    const visible = (items || []).filter((i) => i.visible !== false).slice(0, 8);
    return `
      <div class="grid grid-cols-12 gap-1 p-2 rounded-xl bg-black/20 border border-white/10" aria-hidden="true">
        ${visible
          .map((item, idx) => {
            const span = Math.min(12, Math.max(3, Number(item.span || 6)));
            const h = span === 12 ? "h-5" : idx < 2 ? "h-4" : "h-3.5";
            const bg = idx === 0 ? `${accentColor || "#10b981"}55` : "rgba(255,255,255,0.12)";
            const br = idx === 0 ? `${accentColor || "#10b981"}aa` : "rgba(255,255,255,0.16)";
            return `<div class="${h} rounded" style="grid-column:span ${span} / span ${span};background:${bg};border:1px solid ${br};"></div>`;
          })
          .join("")}
      </div>
    `;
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

  function ensureMutableCustomLayout() {
    if (builderDraft) return builderDraft;
    if (state.mode === "template") {
      // Editing a template non-destructively creates or edits the active custom layout copy
      const tpl = getActiveTemplate();
      const customName = `${tpl.name} Custom`;
      const newId = "layout-" + Date.now();
      const copy = {
        id: newId,
        name: customName,
        layoutMode: tpl.layoutMode || "signature-spatial",
        items: JSON.parse(JSON.stringify(tpl.items)),
      };
      state.layouts.push(copy);
      state.mode = "custom";
      state.activeLayoutId = newId;
      return copy;
    }
    return state.layouts.find((l) => l.id === state.activeLayoutId) || state.layouts[0];
  }

  function pushUndo(targetLayout) {
    if (!targetLayout) return;
    undoStack.push(JSON.parse(JSON.stringify(targetLayout.items)));
    if (undoStack.length > 15) undoStack.shift();
  }

  function reorderWidgets(sourceId, targetId) {
    const layout = ensureMutableCustomLayout();
    pushUndo(layout);
    const srcIdx = layout.items.findIndex((i) => i.id === sourceId);
    const tgtIdx = layout.items.findIndex((i) => i.id === targetId);
    if (srcIdx === -1 || tgtIdx === -1) return;
    const [moved] = layout.items.splice(srcIdx, 1);
    layout.items.splice(tgtIdx, 0, moved);
    if (!builderDraft) saveState();
    syncDashboardDOM();
    renderStudio();
  }

  function renderTemplateSpotlight(active) {
    const slot = document.getElementById("dashboard-template-spotlight");
    if (!slot) return;

    const s = window.appState || {};
    const t = s.telemetry || {};
    const cropName = (s.cropProfile && s.cropProfile.name) || "Tomato (Beefsteak)";
    const moist = t.moisture !== undefined ? `${Number(t.moisture).toFixed(1)}%` : "--";
    const temp = t.temp !== undefined ? `${Number(t.temp).toFixed(1)} °C` : "--";
    const ph = t.ph !== undefined ? Number(t.ph).toFixed(2) : "--";
    const rainTxt = (t.rain || 0) > 15 ? `Rain Lockout (${t.rain}%)` : "Clear Field Window";

    if (active.isHimraksha) {
      slot.classList.remove("hidden");
      slot.innerHTML = `
        <div class="space-y-4">
          <div class="himraksha-hero-banner p-6 sm:p-8 flex flex-col justify-between gap-6">
            <img src="assets/images/himraksha-terraces.jpg" alt="Himalayan lush terraced agricultural valleys at sunrise" class="himraksha-bg-img"/>
            <div class="himraksha-scrim"></div>
            <div class="relative z-10 flex flex-wrap items-start justify-between gap-4">
              <div class="space-y-2 max-w-2xl">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-black/45 text-[#bef264] border border-white/25 backdrop-blur-md">
                  Himraksha Nature Immersive Workspace · Layered Glass
                </span>
                <h2 class="text-2xl sm:text-3xl font-extrabold text-white ds-preserve-white leading-tight">
                  Living Watershed &amp; Terraced Plot Intelligence
                </h2>
                <p class="text-xs sm:text-sm text-emerald-50/90 max-w-xl leading-relaxed">
                  Aerial agricultural atmosphere fused with real-time soil telemetry, precision drip control, solar generation, and Gemini Vision diagnostics.
                </p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <button type="button" onclick="AgriNav.navigateTo('section-crop-doctor')" class="lime-pill-btn px-4 py-2 text-xs">Crop Doctor Vision</button>
                <button type="button" onclick="AgriNav.navigateTo('section-farm-studio')" class="px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white ds-preserve-white border border-white/25 backdrop-blur-md text-xs font-semibold">Open 3D Twin</button>
              </div>
            </div>

            <div class="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div class="p-3 rounded-2xl bg-black/45 border border-white/20 backdrop-blur-md text-white ds-preserve-white">
                <span class="text-[10px] uppercase tracking-wider text-emerald-200 block">Active Cultivar</span>
                <strong class="text-sm font-bold truncate block mt-0.5">${cropName}</strong>
              </div>
              <div class="p-3 rounded-2xl bg-black/45 border border-white/20 backdrop-blur-md text-white ds-preserve-white">
                <span class="text-[10px] uppercase tracking-wider text-emerald-200 block">Volumetric Moisture</span>
                <strong class="text-base font-mono font-bold block mt-0.5">${moist}</strong>
              </div>
              <div class="p-3 rounded-2xl bg-black/45 border border-white/20 backdrop-blur-md text-white ds-preserve-white">
                <span class="text-[10px] uppercase tracking-wider text-emerald-200 block">Canopy &amp; Soil pH</span>
                <strong class="text-sm font-mono font-bold block mt-0.5">${temp} · pH ${ph}</strong>
              </div>
              <div class="p-3 rounded-2xl bg-black/45 border border-white/20 backdrop-blur-md text-white ds-preserve-white">
                <span class="text-[10px] uppercase tracking-wider text-emerald-200 block">Atmospheric Lock</span>
                <strong class="text-sm font-bold text-[#bef264] block mt-0.5">${rainTxt}</strong>
              </div>
            </div>
          </div>

          <!-- Interactive Layered Photographic Subsystem Tiles -->
          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            ${[
              { img: "assets/images/greenhouse-canopy.jpg", tag: "Protected Cultivation", title: "Kratky & Polyhouse", metric: "Zero-Pump Canopy", route: "section-hydroponics" },
              { img: "assets/images/precision-irrigation.jpg", tag: "Soil & Hydraulics", title: "Drip Manifold & Soil", metric: `Moisture ${moist}`, route: "section-water" },
              { img: "assets/images/solar-microgrid-farm.jpg", tag: "Clean Energy OS", title: "Agrivoltaic Microgrid", metric: "15 kWp PV · 48V Bank", route: "section-solar-energy" },
              { img: "assets/images/rural-smart-village.jpg", tag: "Rural Command", title: "Smart Village Hub", metric: "5 Synchronised Nodes", route: "section-village-command" },
            ].map((tile) => `
              <button type="button" onclick="AgriNav.navigateTo('${tile.route}')" class="himraksha-photo-tile text-left group">
                <img src="${tile.img}" alt="${tile.title}" loading="lazy"/>
                <div class="tile-glass-overlay p-4 flex flex-col justify-between min-h-[156px]">
                  <span class="self-start px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/50 text-[#bef264] border border-white/20 backdrop-blur-md">${tile.tag}</span>
                  <div>
                    <h3 class="text-sm font-bold text-white ds-preserve-white">${tile.title}</h3>
                    <div class="flex items-center justify-between text-[11px] text-emerald-100/90 mt-0.5">
                      <span class="font-mono">${tile.metric}</span>
                      <span class="group-hover:translate-x-0.5 transition-transform">Open →</span>
                    </div>
                  </div>
                </div>
              </button>
            `).join("")}
          </div>
        </div>
      `;
      return;
    }

    if (active.heroImg) {
      slot.classList.remove("hidden");
      slot.innerHTML = `
        <div class="himraksha-hero-banner p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4" style="min-height:165px;">
          <img src="${active.heroImg}" alt="${active.name}" class="himraksha-bg-img"/>
          <div class="himraksha-scrim"></div>
          <div class="relative z-10 space-y-1 max-w-2xl">
            <span class="inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/50 text-[#bef264] border border-white/25 backdrop-blur-md">${active.badge || active.category}</span>
            <h2 class="text-xl sm:text-2xl font-extrabold text-white ds-preserve-white">${active.name}</h2>
            <p class="text-xs text-emerald-50/90">${active.desc || ""}</p>
          </div>
          <div class="relative z-10 flex items-center gap-2 text-xs">
            <div class="px-3 py-2 rounded-xl bg-black/50 border border-white/20 backdrop-blur-md text-white ds-preserve-white font-mono">
              ${cropName} · ${moist} · ${temp}
            </div>
          </div>
        </div>
      `;
      return;
    }

    slot.classList.add("hidden");
    slot.innerHTML = "";
  }

  function syncDashboardDOM() {
    const active = getActiveLayout();
    const layoutMode = active.layoutMode || "signature-spatial";
    document.documentElement.setAttribute("data-dashboard-layout", layoutMode);

    if (window.AgriTheme && typeof window.AgriTheme.setTemplateVisualHints === "function") {
      window.AgriTheme.setTemplateVisualHints({
        styleMode: active.styleMode || "",
        defaultBg: active.heroImg ? "" : "",
      });
    }

    renderTemplateSpotlight(active);

    if (window.AgriWidgets && typeof window.AgriWidgets.syncGrid === "function") {
      window.AgriWidgets.syncGrid(active.items, isEditMode);
    }
    bindDashboardGridDragEvents();

    const editBtn = document.getElementById("btn-toggle-edit-dashboard");
    if (editBtn) {
      editBtn.textContent = isEditMode ? "Done Editing" : "Edit Widgets";
      editBtn.classList.toggle("lime-pill-btn", isEditMode);
    }
    const presetLabel = document.getElementById("active-layout-name-pill");
    if (presetLabel) {
      presetLabel.textContent = `${active.name}${active.isTemplate ? " (Template)" : ""}`;
    }

    // Populate quick dashboard switcher select if present on Live Dashboard bar
    const quickSelect = document.getElementById("dashboard-quick-switcher");
    if (quickSelect) {
      quickSelect.innerHTML = `
        <optgroup label="Your Custom Dashboards (${state.layouts.length})">
          ${state.layouts
            .map(
              (l) =>
                `<option value="custom:${l.id}" ${state.mode === "custom" && state.activeLayoutId === l.id ? "selected" : ""}>${l.name}${state.defaultDashboardId === l.id ? " (Default)" : ""}</option>`
            )
            .join("")}
        </optgroup>
        <optgroup label="Ready-Made Templates (${DASHBOARD_TEMPLATES.length})">
          ${DASHBOARD_TEMPLATES.map(
            (t) => `<option value="template:${t.id}" ${state.mode === "template" && state.activeTemplateId === t.id ? "selected" : ""}>${t.name}</option>`
          ).join("")}
        </optgroup>
      `;
    }
  }

  function renderTemplatesGallerySection() {
    const grid = document.getElementById("theme-gallery-cards-grid");
    if (!grid) return;

    const filterSlot = document.getElementById("templates-gallery-filter-bar");
    if (filterSlot) {
      filterSlot.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-1.5">
            ${TEMPLATE_CATEGORIES.map((cat) => {
              const count = cat === "All" ? DASHBOARD_TEMPLATES.length : DASHBOARD_TEMPLATES.filter((t) => t.category === cat).length;
              const active = activeTemplateCategory === cat;
              return `
                <button type="button" onclick="AgriCustom.filterTemplates('${cat}')"
                  class="px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${active ? "bg-[var(--ds-accent)] text-white border-[var(--ds-accent)]" : "border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]"}">
                  ${cat} (${count})
                </button>
              `;
            }).join("")}
          </div>
          <div class="flex items-center gap-2">
            <input type="search" value="${activeTemplateQuery.replace(/"/g, "&quot;")}" oninput="AgriCustom.searchTemplates(this.value)"
              placeholder="Search 24 templates..." aria-label="Search dashboard templates"
              class="ds-input px-3 py-1.5 text-xs w-52"/>
          </div>
        </div>
      `;
    }

    const q = activeTemplateQuery.trim().toLowerCase();
    const list = DASHBOARD_TEMPLATES.filter((t) => {
      const catOk = activeTemplateCategory === "All" || t.category === activeTemplateCategory;
      const qOk = !q || t.name.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
      return catOk && qOk;
    });

    if (list.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full os-empty-state space-y-2">
          <div class="text-sm font-bold">No matching templates found</div>
          <p class="text-xs text-[var(--ds-text-muted)]">Try clearing your category filter or search query.</p>
          <button type="button" onclick="AgriCustom.filterTemplates('All'); AgriCustom.searchTemplates('');" class="os-btn-secondary text-xs">Show All 24 Templates</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = list
      .map((tpl) => {
        const isActive = state.mode === "template" && state.activeTemplateId === tpl.id;
        return `
          <article class="os-panel p-4 flex flex-col justify-between gap-3.5 transition-all ${isActive ? "border-[var(--ds-accent)] ring-2 ring-[var(--ds-accent-soft)]" : ""}">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between gap-2 text-[11px]">
                <span class="font-bold uppercase tracking-wider text-[var(--ds-accent)] truncate">${tpl.category}</span>
                <span class="px-2 py-0.5 rounded-full bg-[var(--ds-bg-subtle)] border border-[var(--ds-border)] text-[10px] font-mono shrink-0">${tpl.badge}</span>
              </div>

              ${tpl.heroImg ? `
                <div class="relative rounded-xl overflow-hidden border border-white/15 h-24">
                  <img src="${tpl.heroImg}" alt="" class="w-full h-full object-cover" loading="lazy"/>
                  <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex items-end p-2">
                    <span class="text-[10px] font-mono text-[#bef264]">${tpl.isHimraksha ? "Image-Rich Himraksha Stage" : "Photographic Atmosphere"}</span>
                  </div>
                </div>
              ` : renderWireframePreviewHTML(tpl.items, "#10b981")}

              <div>
                <h3 class="font-bold text-sm sm:text-base">${tpl.name}</h3>
                <p class="text-xs text-[var(--ds-text-muted)] mt-1 leading-relaxed">${tpl.desc}</p>
              </div>
            </div>

            <div class="pt-3 border-t border-[var(--ds-border)] flex items-center justify-between gap-2 text-xs">
              <span class="font-mono text-[11px] text-[var(--ds-text-muted)]">${tpl.items.length} widgets · ${tpl.styleMode || "glass"}</span>
              <div class="flex items-center gap-1.5">
                <button type="button" onclick="AgriCustom.openTemplatePreview('${tpl.id}')" class="px-2.5 py-1.5 rounded-xl border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)] font-semibold">Preview</button>
                <button type="button" onclick="AgriCustom.applyTemplate('${tpl.id}', false)" class="px-3 py-1.5 rounded-xl font-bold ${isActive ? "bg-[var(--ds-accent)] text-white" : "lime-pill-btn"}">
                  ${isActive ? "Active" : "Use Template"}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    renderTemplatePreviewModal();
  }

  function renderTemplatePreviewModal() {
    let modal = document.getElementById("template-preview-modal");
    if (!previewTemplateId) {
      if (modal) modal.remove();
      return;
    }
    const tpl = DASHBOARD_TEMPLATES.find((t) => t.id === previewTemplateId);
    if (!tpl) return;
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "template-preview-modal";
      document.body.appendChild(modal);
    }
    modal.className = "fixed inset-0 z-50 os-modal-backdrop flex items-center justify-center p-4";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `
      <div class="os-panel max-w-2xl w-full p-6 space-y-4 shadow-2xl">
        <div class="flex items-start justify-between gap-4 border-b border-[var(--ds-border)] pb-3">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-[var(--ds-accent)]">${tpl.category} · ${tpl.badge}</span>
            <h3 class="text-xl font-bold mt-0.5">${tpl.name}</h3>
            <p class="text-xs text-[var(--ds-text-muted)] mt-1">${tpl.desc}</p>
          </div>
          <button type="button" onclick="AgriCustom.closeTemplatePreview()" aria-label="Close template preview" class="px-2.5 py-1 rounded-lg border border-[var(--ds-border)] text-xs font-bold">✕</button>
        </div>

        ${renderWireframePreviewHTML(tpl.items, "#10b981")}

        <div class="space-y-2">
          <div class="text-xs font-bold uppercase tracking-wider text-[var(--ds-text-muted)]">Included Functional Widgets (${tpl.items.length})</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs max-h-48 overflow-y-auto">
            ${tpl.items
              .map((it) => {
                const def = window.AgriWidgets ? window.AgriWidgets.getWidgetDef(it.id) : null;
                return `
                  <div class="os-subcard p-2.5 flex items-center justify-between gap-2">
                    <span class="font-semibold truncate">${def ? def.title : it.id}</span>
                    <span class="font-mono text-[10px] text-[var(--ds-text-muted)] shrink-0">${SPAN_LABELS[it.span] || `${it.span} col`}</span>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--ds-border)]">
          <span class="text-[11px] text-[var(--ds-text-muted)]">Switching templates preserves all saved custom dashboards.</span>
          <div class="flex flex-wrap gap-2">
            <button type="button" onclick="AgriCustom.cloneTemplateAsCustom('${tpl.id}')" class="os-btn-secondary text-xs">Customize Copy</button>
            <button type="button" onclick="AgriCustom.applyTemplate('${tpl.id}', true); AgriCustom.closeTemplatePreview();" class="os-btn-secondary text-xs">Apply Layout + Matching Pack</button>
            <button type="button" onclick="AgriCustom.applyTemplate('${tpl.id}', false); AgriCustom.closeTemplatePreview();" class="lime-pill-btn px-4 py-2 text-xs">Apply Layout</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderStudio() {
    renderTemplatesGallerySection();
    const root = document.getElementById("customization-studio-container");
    if (!root) return;

    const layout = getActiveLayout();
    const editingCustom = builderDraft || (state.mode === "custom" ? layout : null);
    const working = builderDraft || ensureMutableForDisplay(layout);
    const catalog = window.AgriWidgets ? window.AgriWidgets.getCatalog() : [];
    const categories = window.AgriWidgets ? window.AgriWidgets.CATEGORIES : [];
    const itemMap = new Map(working.items.map((item, idx) => [item.id, { ...item, idx }]));

    const q = activeLibraryQuery.trim().toLowerCase();
    const filteredLibrary = catalog.filter((w) => {
      const catOk = activeLibraryCategory === "all" || w.category === activeLibraryCategory;
      const qOk = !q || w.title.toLowerCase().includes(q) || w.desc.toLowerCase().includes(q);
      return catOk && qOk;
    });

    root.innerHTML = `
      <section class="os-panel p-5 sm:p-6 space-y-6" aria-labelledby="custom-builder-heading">
        <!-- Prominent Create Your Own Dashboard Banner -->
        <div class="os-hero-header flex flex-wrap items-center justify-between gap-4">
          <div class="space-y-1">
            <span class="text-xs font-bold uppercase tracking-wider text-[var(--ds-accent)]">Custom Workspace Engineering</span>
            <h2 id="custom-builder-heading" class="text-xl sm:text-2xl font-bold">Create Your Own Dashboard</h2>
            <p class="text-xs text-[var(--ds-text-muted)] max-w-2xl">
              Build tailored dashboards from a blank canvas or starter template, add verified agronomic widgets, drag or keyboard-reorder tiles, resize column widths, preview live, and save independently.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="AgriCustom.openCreateWizard()" class="lime-pill-btn px-4 py-2 text-xs shadow">
              + Create Your Own Dashboard
            </button>
            <button type="button" onclick="showSection('templates')" class="os-btn-secondary text-xs">
              Browse 24 Templates
            </button>
          </div>
        </div>

        ${createWizardOpen ? renderCreateWizardHTML() : ""}

        <!-- Saved Dashboards Manager Strip -->
        <div class="os-subcard p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-sm font-bold">Saved Custom Dashboards (${state.layouts.length})</h3>
              <p class="text-[11px] text-[var(--ds-text-muted)]">Switch cleanly between saved custom dashboards or return to ready-made templates at any time.</p>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 text-xs">
              ${builderDraft ? `
                <span class="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-bold">Unsaved Changes</span>
                <button type="button" onclick="AgriCustom.undoBuilder()" ${undoStack.length === 0 ? "disabled" : ""} class="os-btn-secondary text-xs disabled:opacity-40">Undo</button>
                <button type="button" onclick="AgriCustom.previewOnDashboard()" class="os-btn-secondary text-xs">Live Preview →</button>
                <button type="button" onclick="AgriCustom.cancelBuilderDraft()" class="os-btn-secondary text-xs">Cancel</button>
                <button type="button" onclick="AgriCustom.saveBuilderDraft()" class="lime-pill-btn px-4 py-1.5 text-xs">Save Dashboard</button>
              ` : `
                <button type="button" onclick="AgriCustom.startBuilderDraft()" class="os-btn-primary text-xs">Edit in Visual Builder</button>
                <button type="button" onclick="AgriCustom.beginRename()" class="os-btn-secondary text-xs">Rename</button>
                <button type="button" onclick="AgriCustom.duplicateActiveLayout()" class="os-btn-secondary text-xs">Duplicate</button>
                <button type="button" onclick="AgriCustom.setAsDefault()" class="os-btn-secondary text-xs">Set Default</button>
                <button type="button" onclick="AgriCustom.previewOnDashboard()" class="os-btn-secondary text-xs">Open Dashboard →</button>
              `}
            </div>
          </div>

          ${renameTargetId ? `
            <div class="p-3 rounded-xl border border-[var(--ds-border-strong)] bg-[var(--ds-bg-card)] flex flex-wrap items-center gap-2 text-xs">
              <label for="rename-dashboard-input" class="font-semibold">Rename Dashboard:</label>
              <input id="rename-dashboard-input" type="text" value="${(state.layouts.find((l) => l.id === renameTargetId)?.name || "").replace(/"/g, "&quot;")}" class="ds-input px-3 py-1.5 text-xs flex-1 min-w-[200px]"/>
              <button type="button" onclick="AgriCustom.confirmRename()" class="lime-pill-btn px-3 py-1.5 text-xs">Save Name</button>
              <button type="button" onclick="AgriCustom.cancelRename()" class="os-btn-secondary text-xs">Cancel</button>
            </div>
          ` : ""}

          ${deleteConfirmId ? `
            <div class="p-3 rounded-xl border border-rose-500/40 bg-rose-500/10 flex flex-wrap items-center justify-between gap-2 text-xs" role="alert">
              <span>Delete dashboard <strong>${state.layouts.find((l) => l.id === deleteConfirmId)?.name || ""}</strong>? This removes only this saved layout and keeps agricultural data intact.</span>
              <div class="flex gap-2">
                <button type="button" onclick="AgriCustom.cancelDelete()" class="os-btn-secondary text-xs">Keep</button>
                <button type="button" onclick="AgriCustom.confirmDelete()" class="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold text-xs">Confirm Delete</button>
              </div>
            </div>
          ` : ""}

          <div class="flex flex-wrap gap-2">
            ${state.layouts
              .map((l) => {
                const isAct = state.mode === "custom" && l.id === state.activeLayoutId;
                const isDef = state.defaultDashboardId === l.id;
                return `
                  <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs ${isAct ? "border-[var(--ds-accent)] bg-[var(--ds-accent-soft)] font-bold" : "border-[var(--ds-border)] bg-[var(--ds-bg-card)]"}">
                    <button type="button" onclick="AgriCustom.switchLayout('${l.id}')">${l.name}${isDef ? " · Default" : ""}</button>
                    ${state.layouts.length > 1 ? `<button type="button" onclick="AgriCustom.requestDelete('${l.id}')" aria-label="Delete ${l.name}" class="text-rose-400 hover:text-rose-300 font-bold">✕</button>` : ""}
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>

        <!-- 2-Pane Visual Builder: Ordered Canvas Slots + Searchable Widget Library -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-5 os-subcard p-4 space-y-3">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-sm font-bold">${working.name} — Widget Canvas</h3>
                <p class="text-[11px] text-[var(--ds-text-muted)]">${working.items.filter((i) => i.visible !== false).length} active widgets (automatically stacks on mobile &amp; tablet)</p>
              </div>
            </div>
            ${renderWireframePreviewHTML(working.items, "#10b981")}
            <div class="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              ${working.items.length === 0 ? `
                <div class="os-empty-state">
                  <div class="text-xs font-bold">Blank Dashboard Canvas</div>
                  <p class="text-[11px] text-[var(--ds-text-muted)] mt-1">Click "+ Add" on any verified widget from the Widget Library to compose this dashboard.</p>
                </div>
              ` : working.items
                .map((item, idx) => {
                  const def = window.AgriWidgets ? window.AgriWidgets.getWidgetDef(item.id) : null;
                  if (!def) return "";
                  const vis = item.visible !== false;
                  return `
                    <div class="p-2.5 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-bg-card)] flex items-center justify-between gap-2 text-xs">
                      <div class="min-w-0">
                        <div class="font-semibold truncate ${vis ? "" : "opacity-50 line-through"}">${def.title}</div>
                        <div class="text-[10px] text-[var(--ds-text-muted)] font-mono">${SPAN_LABELS[item.span] || `${item.span || def.defaultSpan} col`} · ${def.category}</div>
                      </div>
                      <div class="flex items-center gap-1 shrink-0">
                        <button type="button" onclick="AgriCustom.moveWidget('${item.id}', -1)" ${idx === 0 ? "disabled" : ""} aria-label="Move up" class="px-2 py-1 rounded border border-[var(--ds-border)] disabled:opacity-30">↑</button>
                        <button type="button" onclick="AgriCustom.moveWidget('${item.id}', 1)" ${idx === working.items.length - 1 ? "disabled" : ""} aria-label="Move down" class="px-2 py-1 rounded border border-[var(--ds-border)] disabled:opacity-30">↓</button>
                        <button type="button" onclick="AgriCustom.cycleWidgetSpan('${item.id}')" title="Resize width" class="px-2 py-1 rounded border border-[var(--ds-border)] font-mono">${item.span || def.defaultSpan}/12</button>
                        <button type="button" onclick="AgriCustom.toggleWidgetVisibility('${item.id}')" class="px-2 py-1 rounded border border-[var(--ds-border)] ${vis ? "text-emerald-400" : "text-[var(--ds-text-muted)]"}">${vis ? "On" : "Off"}</button>
                      </div>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </div>

          <div class="lg:col-span-7 os-subcard p-4 space-y-3.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-sm font-bold">Widget Library (${catalog.length} Functional Modules)</h3>
                <p class="text-[11px] text-[var(--ds-text-muted)]">Add real agronomic telemetry, weather, AI, 3D twin &amp; Smart Village modules.</p>
              </div>
              <input type="search" value="${activeLibraryQuery.replace(/"/g, "&quot;")}" oninput="AgriCustom.searchLibrary(this.value)" placeholder="Filter widgets..." aria-label="Filter widgets" class="ds-input px-3 py-1.5 text-xs w-44"/>
            </div>

            <div class="flex flex-wrap gap-1.5 text-xs">
              <button type="button" onclick="AgriCustom.filterLibraryCategory('all')" class="px-2.5 py-1 rounded-full border ${activeLibraryCategory === "all" ? "bg-[var(--ds-accent)] text-white border-[var(--ds-accent)]" : "border-[var(--ds-border)]"}">All (${catalog.length})</button>
              ${categories
                .map(
                  (c) => `
                  <button type="button" onclick="AgriCustom.filterLibraryCategory('${c.id}')" class="px-2.5 py-1 rounded-full border ${activeLibraryCategory === c.id ? "bg-[var(--ds-accent)] text-white border-[var(--ds-accent)]" : "border-[var(--ds-border)]"}">
                    ${c.label}
                  </button>
                `
                )
                .join("")}
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[410px] overflow-y-auto pr-1">
              ${filteredLibrary
                .map((def) => {
                  const entry = itemMap.get(def.id);
                  const enabled = Boolean(entry && entry.visible !== false);
                  return `
                    <div class="p-3 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-bg-card)] flex flex-col justify-between gap-2 text-xs">
                      <div>
                        <div class="flex items-center justify-between gap-2">
                          <span class="font-bold">${def.title}</span>
                          <span class="text-[10px] uppercase font-mono text-[var(--ds-text-muted)]">${def.category}</span>
                        </div>
                        <p class="text-[11px] text-[var(--ds-text-muted)] mt-1 leading-relaxed">${def.desc}</p>
                      </div>
                      <button type="button" onclick="AgriCustom.toggleWidgetVisibility('${def.id}')"
                        class="w-full py-1.5 rounded-lg font-semibold ${enabled ? "border border-rose-500/40 text-rose-300 hover:bg-rose-500/15" : "bg-[var(--ds-accent-soft)] text-[var(--ds-accent)] hover:bg-[var(--ds-accent)] hover:text-white"}">
                        ${enabled ? "Remove from Dashboard" : "+ Add Widget"}
                      </button>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function ensureMutableForDisplay(layout) {
    return layout || state.layouts[0];
  }

  function renderCreateWizardHTML() {
    return `
      <div class="os-subcard p-4 border-2 border-[var(--ds-accent)] space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-[var(--ds-accent)]">New Custom Dashboard Setup</h3>
          <button type="button" onclick="AgriCustom.closeCreateWizard()" class="text-xs text-[var(--ds-text-muted)] hover:underline">Close</button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <label class="block space-y-1">
            <span class="font-semibold">Dashboard Name</span>
            <input id="new-custom-dash-name" type="text" placeholder="e.g. Morning Field Walk" value="Custom Dashboard ${state.layouts.length + 1}" class="ds-input w-full px-3 py-2 text-xs"/>
          </label>
          <label class="block space-y-1">
            <span class="font-semibold">Starting Layout</span>
            <select id="new-custom-dash-starter" class="ds-input w-full px-3 py-2 text-xs">
              <option value="blank">Blank Canvas (Start Empty)</option>
              ${DASHBOARD_TEMPLATES.slice(0, 8)
                .map((t) => `<option value="${t.id}">Starter: ${t.name} (${t.items.length} widgets)</option>`)
                .join("")}
            </select>
          </label>
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="AgriCustom.closeCreateWizard()" class="os-btn-secondary text-xs">Cancel</button>
          <button type="button" onclick="AgriCustom.confirmCreateDashboard()" class="lime-pill-btn px-4 py-2 text-xs">Create &amp; Open in Builder</button>
        </div>
      </div>
    `;
  }

  window.AgriCustom = {
    DASHBOARD_TEMPLATES,
    DASHBOARD_PRESETS: DASHBOARD_TEMPLATES, // Backward alias
    TEMPLATE_CATEGORIES,

    init() {
      loadLocal();
      syncDashboardDOM();
      renderStudio();
    },

    setEditMode(flag) {
      isEditMode = Boolean(flag);
      syncDashboardDOM();
      if (isEditMode && window.showToast) {
        window.showToast("Dashboard Edit Mode enabled — drag widgets or use Up/Down/Width buttons.", "info");
      }
    },

    toggleEditMode() {
      this.setEditMode(!isEditMode);
    },

    // Applies template layout (optionally matching Design Pack) WITHOUT deleting custom dashboards!
    applyTemplate(templateId, alsoApplyPack = false) {
      const tpl = DASHBOARD_TEMPLATES.find((t) => t.id === templateId);
      if (!tpl) return;
      builderDraft = null;
      state.mode = "template";
      state.activeTemplateId = tpl.id;
      if (alsoApplyPack && tpl.themeId && window.AgriTheme && typeof window.AgriTheme.applyTheme === "function") {
        window.AgriTheme.applyTheme(tpl.themeId, true);
      }
      saveState();
      syncDashboardDOM();
      renderStudio();
      if (window.showToast) {
        window.showToast(`Applied template "${tpl.name}" (custom dashboards preserved).`, "success");
      }
    },

    // Preserved legacy alias for backward compatibility
    applyPreset(presetId) {
      this.applyTemplate(presetId, true);
    },

    handleQuickSwitch(val) {
      if (!val || typeof val !== "string") return;
      if (val.startsWith("custom:")) {
        this.switchLayout(val.slice(7));
      } else if (val.startsWith("template:")) {
        this.applyTemplate(val.slice(9), false);
      }
    },

    filterTemplates(cat) {
      activeTemplateCategory = cat || "All";
      renderTemplatesGallerySection();
    },

    searchTemplates(q) {
      activeTemplateQuery = q || "";
      renderTemplatesGallerySection();
    },

    openTemplatePreview(templateId) {
      previewTemplateId = templateId;
      renderTemplatePreviewModal();
    },

    closeTemplatePreview() {
      previewTemplateId = null;
      renderTemplatePreviewModal();
    },

    cloneTemplateAsCustom(templateId) {
      const tpl = DASHBOARD_TEMPLATES.find((t) => t.id === templateId);
      if (!tpl) return;
      const newId = "layout-" + Date.now();
      state.layouts.push({
        id: newId,
        name: `${tpl.name} Custom`,
        layoutMode: tpl.layoutMode || "signature-spatial",
        items: JSON.parse(JSON.stringify(tpl.items)),
      });
      state.mode = "custom";
      state.activeLayoutId = newId;
      previewTemplateId = null;
      saveState();
      syncDashboardDOM();
      renderStudio();
      if (window.showSection) window.showSection("customization");
    },

    openCreateWizard() {
      createWizardOpen = true;
      if (window.showSection) window.showSection("customization");
      renderStudio();
      setTimeout(() => document.getElementById("new-custom-dash-name")?.focus(), 40);
    },

    closeCreateWizard() {
      createWizardOpen = false;
      renderStudio();
    },

    confirmCreateDashboard() {
      const nameInput = document.getElementById("new-custom-dash-name");
      const starterSelect = document.getElementById("new-custom-dash-starter");
      const rawName = (nameInput ? nameInput.value : "").trim();
      if (!rawName) {
        if (window.showToast) window.showToast("Please enter a dashboard name.", "error");
        return;
      }
      const starterId = starterSelect ? starterSelect.value : "blank";
      const starterTpl = starterId !== "blank" ? DASHBOARD_TEMPLATES.find((t) => t.id === starterId) : null;
      const newId = "layout-" + Date.now();
      const newLayout = {
        id: newId,
        name: rawName,
        layoutMode: starterTpl ? starterTpl.layoutMode : "signature-spatial",
        items: starterTpl ? JSON.parse(JSON.stringify(starterTpl.items)) : [],
      };
      state.layouts.push(newLayout);
      state.mode = "custom";
      state.activeLayoutId = newId;
      createWizardOpen = false;
      builderDraft = JSON.parse(JSON.stringify(newLayout));
      undoStack = [];
      saveState();
      syncDashboardDOM();
      renderStudio();
      if (window.showToast) window.showToast(`Created "${rawName}" — add widgets below and click Save.`, "success");
    },

    startBuilderDraft() {
      const target = ensureMutableCustomLayout();
      builderDraft = JSON.parse(JSON.stringify(target));
      undoStack = [];
      renderStudio();
    },

    undoBuilder() {
      if (!builderDraft || undoStack.length === 0) return;
      builderDraft.items = undoStack.pop();
      syncDashboardDOM();
      renderStudio();
    },

    saveBuilderDraft() {
      if (!builderDraft) return;
      const idx = state.layouts.findIndex((l) => l.id === builderDraft.id);
      if (idx !== -1) {
        state.layouts[idx] = JSON.parse(JSON.stringify(builderDraft));
      } else {
        state.layouts.push(JSON.parse(JSON.stringify(builderDraft)));
      }
      state.mode = "custom";
      state.activeLayoutId = builderDraft.id;
      builderDraft = null;
      undoStack = [];
      saveState();
      syncDashboardDOM();
      renderStudio();
      if (window.showToast) window.showToast("Custom dashboard saved.", "success");
    },

    cancelBuilderDraft() {
      builderDraft = null;
      undoStack = [];
      syncDashboardDOM();
      renderStudio();
    },

    previewOnDashboard() {
      if (window.showSection) window.showSection("dashboard");
      syncDashboardDOM();
    },

    toggleWidgetVisibility(widgetId) {
      const layout = ensureMutableCustomLayout();
      pushUndo(layout);
      const idx = layout.items.findIndex((i) => i.id === widgetId);
      if (idx === -1) {
        const def = window.AgriWidgets ? window.AgriWidgets.getWidgetDef(widgetId) : null;
        layout.items.push({ id: widgetId, visible: true, span: def ? def.defaultSpan : 6 });
      } else {
        layout.items[idx].visible = layout.items[idx].visible === false;
      }
      if (!builderDraft) saveState();
      syncDashboardDOM();
      renderStudio();
    },

    moveWidget(widgetId, delta) {
      const layout = ensureMutableCustomLayout();
      pushUndo(layout);
      const idx = layout.items.findIndex((i) => i.id === widgetId);
      if (idx === -1) return;
      const target = idx + delta;
      if (target < 0 || target >= layout.items.length) return;
      const [item] = layout.items.splice(idx, 1);
      layout.items.splice(target, 0, item);
      if (!builderDraft) saveState();
      syncDashboardDOM();
      renderStudio();
    },

    cycleWidgetSpan(widgetId) {
      const layout = ensureMutableCustomLayout();
      pushUndo(layout);
      const item = layout.items.find((i) => i.id === widgetId);
      if (!item) return;
      const cur = item.span || 6;
      const nextIdx = (SPAN_STEPS.indexOf(cur) + 1) % SPAN_STEPS.length;
      item.span = SPAN_STEPS[nextIdx];
      if (!builderDraft) saveState();
      syncDashboardDOM();
      renderStudio();
    },

    filterLibraryCategory(cat) {
      activeLibraryCategory = cat || "all";
      renderStudio();
    },

    searchLibrary(q) {
      activeLibraryQuery = q || "";
      renderStudio();
    },

    switchLayout(layoutId) {
      if (!state.layouts.some((l) => l.id === layoutId)) return;
      builderDraft = null;
      state.mode = "custom";
      state.activeLayoutId = layoutId;
      saveState();
      syncDashboardDOM();
      renderStudio();
    },

    setAsDefault() {
      const active = ensureMutableCustomLayout();
      state.defaultDashboardId = active.id;
      saveState();
      syncDashboardDOM();
      renderStudio();
      if (window.showToast) window.showToast(`"${active.name}" pinned as default dashboard.`, "success");
    },

    beginRename() {
      const cur = ensureMutableCustomLayout();
      renameTargetId = cur.id;
      renderStudio();
      setTimeout(() => document.getElementById("rename-dashboard-input")?.focus(), 30);
    },

    confirmRename() {
      const inp = document.getElementById("rename-dashboard-input");
      const name = (inp ? inp.value : "").trim();
      if (name && renameTargetId) {
        const tgt = state.layouts.find((l) => l.id === renameTargetId);
        if (tgt) tgt.name = name;
        saveState();
        syncDashboardDOM();
      }
      renameTargetId = null;
      renderStudio();
    },

    cancelRename() {
      renameTargetId = null;
      renderStudio();
    },

    duplicateActiveLayout() {
      const cur = getActiveLayout();
      const newId = "layout-" + Date.now();
      state.layouts.push({
        id: newId,
        name: `${cur.name} (Copy)`,
        layoutMode: cur.layoutMode || "signature-spatial",
        items: JSON.parse(JSON.stringify(cur.items)),
      });
      state.mode = "custom";
      state.activeLayoutId = newId;
      builderDraft = null;
      saveState();
      syncDashboardDOM();
      renderStudio();
      if (window.showToast) window.showToast("Dashboard duplicated.", "success");
    },

    requestDelete(layoutId) {
      if (state.layouts.length <= 1) return;
      deleteConfirmId = layoutId;
      renderStudio();
    },

    confirmDelete() {
      if (!deleteConfirmId || state.layouts.length <= 1) return;
      state.layouts = state.layouts.filter((l) => l.id !== deleteConfirmId);
      if (state.activeLayoutId === deleteConfirmId) {
        state.activeLayoutId = state.layouts[0].id;
      }
      if (state.defaultDashboardId === deleteConfirmId) {
        state.defaultDashboardId = state.layouts[0].id;
      }
      deleteConfirmId = null;
      builderDraft = null;
      saveState();
      syncDashboardDOM();
      renderStudio();
      if (window.showToast) window.showToast("Dashboard deleted.", "info");
    },

    cancelDelete() {
      deleteConfirmId = null;
      renderStudio();
    },

    // Legacy wrappers preserved
    createNewLayoutPrompt() {
      this.openCreateWizard();
    },
    renameActiveLayoutPrompt() {
      this.beginRename();
    },
    deleteLayout(layoutId) {
      this.requestDelete(layoutId);
    },
    restoreDefaultLayout() {
      this.applyTemplate("smart-farmer", false);
    },

    loadFromAccountPreferences(prefs) {
      if (!prefs || !prefs.dashboardStudio) return;
      const remote = prefs.dashboardStudio;
      if (remote && Array.isArray(remote.layouts) && remote.layouts.length > 0) {
        state = {
          version: 3,
          mode: remote.mode || "custom",
          activeTemplateId: remote.activeTemplateId || remote.activePresetId || "smart-farmer",
          defaultDashboardId: remote.defaultDashboardId || remote.layouts[0].id,
          activeLayoutId: remote.activeLayoutId || remote.layouts[0].id,
          layouts: remote.layouts,
        };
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
    renderTemplatesGallerySection,
    syncDashboardDOM,
  };

  window.DashboardCustomizer = window.AgriCustom;
})();
