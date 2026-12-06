/* ============================================================================
   AgriAI Pro — Complete ALL FEATURES Directory (js/all-features.js)
   10 Categorized Functional Domains with Search, Status Filters, Crisp SVG
   Iconography, Honest Availability Badges & Direct Working Route Launchers.
   ============================================================================ */

(function () {
  const FEATURE_CATEGORIES = [
    { id: "core", label: "Core Farming", icon: "crops" },
    { id: "ai", label: "AI & Assistance", icon: "bot" },
    { id: "water", label: "Irrigation & Water", icon: "water" },
    { id: "soil", label: "Soil & Crop Health", icon: "soil" },
    { id: "weather", label: "Weather & Climate", icon: "weather" },
    { id: "twin", label: "3D & Digital Twins", icon: "studio" },
    { id: "village", label: "Smart Village OS", icon: "village" },
    { id: "hardware", label: "Hardware & IoT", icon: "hardware" },
    { id: "studio", label: "Dashboard Studio & Themes", icon: "templates" },
    { id: "system", label: "Account, Roles & System", icon: "settings" },
  ];

  const FEATURES = [
    { id: "overview", cat: "core", title: "Command Overview", section: "overview", desc: "Unified telemetry posture, multi-subsystem health summary & priority operational feed.", statusMode: "always" },
    { id: "dashboard", cat: "core", title: "Modular Widget Dashboard", section: "dashboard", desc: "Customizable 12-column live telemetry workspace with drag-and-drop cards & KPI readouts.", statusMode: "always" },
    { id: "farms", cat: "core", title: "Multi-Farm & Plot Manager", section: "farms", desc: "Create, switch & manage regional farm plots with soil profiles, GPS coordinates & area metrics.", statusMode: "always" },
    { id: "crops", cat: "core", title: "171+ Crop Library", section: "crops", desc: "Complete agronomy database covering soil moisture thresholds, NPK targets, pH windows & frost tolerances.", statusMode: "always" },
    { id: "growth", cat: "core", title: "Crop Growth & Stage Tracker", section: "growth", desc: "Track germination, vegetative, flowering & harvest windows synced to farm planting dates.", statusMode: "always" },
    { id: "analytics", cat: "core", title: "Historical SQLite Analytics", section: "analytics", desc: "Multi-subsystem SQLite telemetry charts, hourly logs & CSV exports.", statusMode: "always" },

    { id: "agribot", cat: "ai", title: "AgriBot AI Workspace", section: "agribot", desc: "Grounded agronomic copilot using official Google GenAI SDK with live context injection.", statusMode: "gemini" },
    { id: "crop-doctor", cat: "ai", title: "Crop Doctor Photo Diagnosis", section: "crop-doctor", desc: "Spatial visual diagnostic console for foliar lesions, health scoring & scouting actions.", statusMode: "gemini" },
    { id: "predictions", cat: "ai", title: "Predictive Yield & Irrigation Forecasting", section: "predictions", desc: "Deterministic soil moisture depletion trends & multi-day irrigation load forecasts.", statusMode: "always" },
    { id: "reports", cat: "ai", title: "Field Intelligence Reports", section: "reports", desc: "Live measured metric audit combined with optional Gemini narrative & Markdown/Print export.", statusMode: "always" },

    { id: "autopilot", cat: "water", title: "Smart Irrigation Autopilot", section: "autopilot", desc: "Safety-interlocked watering & dosing schedule honoring Pin D2 float & >15% rain lockout.", statusMode: "always" },
    { id: "water", cat: "water", title: "Water Intelligence & Conservation", section: "water", desc: "Live cumulative pump flow meter, runtime analytics & water efficiency benchmarks.", statusMode: "always" },
    { id: "simulator", cat: "water", title: "What-If Field & Village Simulator", section: "simulator", desc: "Deterministic drought, heatwave & scenario tester with safe sandbox isolation.", statusMode: "always" },

    { id: "agrisoil", cat: "soil", title: "AgriSoil Lab & Assay Log", section: "agrisoil", desc: "Log laboratory & rapid-kit soil assays (pH, N-P-K, EC, Organic Carbon) to SQLite.", statusMode: "always" },
    { id: "hydroponics", cat: "soil", title: "AgriHydro Kratky Monitor", section: "hydroponics", desc: "Passive nutrient reservoir EC/pH stability and crop readiness scoring.", statusMode: "always" },
    { id: "sustainability", cat: "soil", title: "Sustainability & Circular VSS", section: "sustainability", desc: "Resource intelligence (VRIE), circular residue metrics (ACET) & ecological scoring.", statusMode: "always" },

    { id: "weather", cat: "weather", title: "Weather Intelligence (Open-Meteo)", section: "weather", desc: "14-day forecast, 7-day history, VPD kPa calculation, livestock THI heat stress & spray advice.", statusMode: "always" },
    { id: "alerts", cat: "weather", title: "Agronomic Alerts Center", section: "alerts", desc: "Real-time stress warnings, threshold alerts & sensor watchdog notifications.", statusMode: "always" },

    { id: "farm-studio", cat: "twin", title: "3D Farm Studio & Village Twin", section: "farm-studio", desc: "Three.js interactive WebGL landscape with volumetric moisture, NDVI & infrastructure layers.", statusMode: "always" },

    { id: "village-command", cat: "village", title: "Village Command Hub", section: "village-command", desc: "Village-scale resource posture, Explainable AI insights & cross-node telemetry digest.", statusMode: "always" },
    { id: "animal-safety", cat: "village", title: "Animal Rescue & Bio-Perimeter", section: "animal-safety", desc: "Non-lethal ultrasonic deterrence, wildlife telemetry & livestock heat safety monitoring.", statusMode: "always" },
    { id: "solar-energy", cat: "village", title: "Solar Microgrid OS", section: "solar-energy", desc: "MPPT generation yield, battery reserves, inverter loads & pump priority dispatch.", statusMode: "always" },
    { id: "village-security", cat: "village", title: "Farm Security Perimeter", section: "village-security", desc: "PIR/intrusion zones, gate lock alerts & field asset protection.", statusMode: "always" },
    { id: "agri-mat", cat: "village", title: "AGRI-MAT Automated Yield Mat", section: "agri-mat", desc: "Bio-composite sorting, curing workflow & circular material calculator.", statusMode: "beta" },

    { id: "hardware", cat: "hardware", title: "Raspberry Pi 4 Hub & Arduino Gateway", section: "hardware", desc: "Hardware bridge, USB Serial WebSerial monitor, Mega pin diagnostics & safety rules.", statusMode: "hardware" },

    { id: "customization", cat: "studio", title: "Personalise Appearance & Custom Builder", section: "customization", desc: "8 Design Packs, Light/Dark/System, Typography & Density + Create Your Own Dashboard Builder.", statusMode: "always" },
    { id: "templates", cat: "studio", title: "Dashboard Template Gallery (24 Layouts)", section: "templates", desc: "24 distinct ready-made operational, enterprise, research & village layouts with wireframe previews.", statusMode: "always" },

    { id: "settings", cat: "system", title: "Account, RBAC & System Settings", section: "settings", desc: "Google profile, role permissions matrix, Admin user role table, diagnostics & SQLite backups.", statusMode: "always" },
  ];

  let searchQuery = "";
  let selectedCat = "all";
  let selectedStatus = "all";
  let serverStatus = { geminiConfigured: false, googleAuthConfigured: false };

  function resolveFeatureBadge(item) {
    if (item.statusMode === "always") {
      return { key: "available", label: "Available", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40" };
    }
    if (item.statusMode === "beta") {
      return { key: "beta", label: "Beta", cls: "bg-cyan-500/15 text-cyan-300 border-cyan-500/40" };
    }
    if (item.statusMode === "gemini") {
      if (serverStatus.geminiConfigured) {
        return { key: "available", label: "Available · Gemini Active", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40" };
      }
      return { key: "unavailable", label: "Needs GEMINI_API_KEY", cls: "bg-amber-500/15 text-amber-300 border-amber-500/40" };
    }
    if (item.statusMode === "hardware") {
      const online = window.AgriPiHub && window.AgriPiHub.online;
      if (online) {
        return { key: "available", label: "Available · Gateway Linked", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40" };
      }
      return { key: "beta", label: "Simulation Ready · USB Opt.", cls: "bg-sky-500/15 text-sky-300 border-sky-500/40" };
    }
    return { key: "available", label: "Available", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40" };
  }

  async function refreshRuntimeFlags() {
    try {
      const sRes = await fetch("/api/status").catch(() => null);
      if (sRes && sRes.ok) serverStatus = await sRes.json();
    } catch (e) {}
  }

  function render() {
    const mount = document.getElementById("all-features-root");
    if (!mount) return;

    const icon = (n, cls = "w-4 h-4") => (window.AgriIcons ? window.AgriIcons.svg(n, cls) : "");
    const q = searchQuery.trim().toLowerCase();
    const filtered = FEATURES.filter((f) => {
      if (selectedCat !== "all" && f.cat !== selectedCat) return false;
      const badge = resolveFeatureBadge(f);
      if (selectedStatus !== "all" && badge.key !== selectedStatus) return false;
      if (q && !(f.title.toLowerCase().includes(q) || f.desc.toLowerCase().includes(q) || f.cat.includes(q))) return false;
      return true;
    });

    mount.innerHTML = `
      <div class="space-y-6">
        <div class="os-hero-header space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p class="text-xs font-bold uppercase tracking-wider text-[var(--ds-accent)]">Complete System Catalog</p>
              <h2 class="text-2xl font-bold mt-0.5">All AgriAI Pro Modules (${FEATURES.length})</h2>
              <p class="text-xs text-[var(--ds-text-muted)]">Explore every subsystem across 10 agronomic domains with honest runtime availability.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <button type="button" onclick="AgriCustom.openCreateWizard()" class="lime-pill-btn px-4 py-2 text-xs">+ Create Your Own Dashboard</button>
              <input type="search" value="${searchQuery.replace(/"/g, "&quot;")}" oninput="AgriAllFeatures.setSearch(this.value)"
                placeholder="Search modules, sensors..." class="ds-input px-3 py-2 w-56 text-xs"/>
              <select onchange="AgriAllFeatures.setStatusFilter(this.value)" class="ds-input px-3 py-2 text-xs">
                <option value="all" ${selectedStatus === "all" ? "selected" : ""}>All Statuses</option>
                <option value="available" ${selectedStatus === "available" ? "selected" : ""}>Available</option>
                <option value="beta" ${selectedStatus === "beta" ? "selected" : ""}>Beta / Simulation</option>
                <option value="unavailable" ${selectedStatus === "unavailable" ? "selected" : ""}>Needs Key / Setup</option>
              </select>
            </div>
          </div>

          <div class="flex flex-wrap gap-1.5 text-xs pt-2 border-t border-[var(--ds-border)]">
            <button type="button" onclick="AgriAllFeatures.setCategory('all')"
              class="px-3 py-1.5 rounded-full border ${selectedCat === "all" ? "bg-[var(--ds-accent)] text-white border-[var(--ds-accent)] font-bold" : "border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]"}">
              All (${FEATURES.length})
            </button>
            ${FEATURE_CATEGORIES.map((c) => `
              <button type="button" onclick="AgriAllFeatures.setCategory('${c.id}')"
                class="px-3 py-1.5 rounded-full border inline-flex items-center gap-1.5 ${selectedCat === c.id ? "bg-[var(--ds-accent)] text-white border-[var(--ds-accent)] font-bold" : "border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]"}">
                ${icon(c.icon, "w-3.5 h-3.5")}
                <span>${c.label}</span>
              </button>
            `).join("")}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${filtered.length === 0 ? `
            <div class="col-span-full os-empty-state">
              <div class="font-bold text-sm">No modules match your search filter</div>
              <p class="text-xs text-[var(--ds-text-muted)] mt-1">Clear the filter to browse all 28 modules across AgriAI Pro.</p>
            </div>
          ` : filtered.map((f) => {
            const catMeta = FEATURE_CATEGORIES.find((c) => c.id === f.cat) || { label: f.cat, icon: "overview" };
            const badge = resolveFeatureBadge(f);
            return `
              <article class="os-panel p-5 flex flex-col justify-between gap-4">
                <div class="space-y-2.5">
                  <div class="flex items-center justify-between gap-2 text-[11px]">
                    <span class="font-semibold text-[var(--ds-text-muted)] inline-flex items-center gap-1.5">${icon(catMeta.icon, "w-3.5 h-3.5 text-[var(--ds-accent)]")}${catMeta.label}</span>
                    <span class="px-2 py-0.5 rounded-full border text-[10px] font-bold ${badge.cls}">${badge.label}</span>
                  </div>
                  <h3 class="font-bold text-base">${f.title}</h3>
                  <p class="text-xs text-[var(--ds-text-secondary)] leading-relaxed">${f.desc}</p>
                </div>
                <button type="button" onclick="showSection('${f.section}')" class="w-full py-2 rounded-xl text-xs font-bold bg-[var(--ds-accent-soft)] text-[var(--ds-accent)] hover:bg-[var(--ds-accent)] hover:text-white transition-all">
                  Open Module →
                </button>
              </article>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  window.AgriAllFeatures = {
    CATEGORIES: FEATURE_CATEGORIES,
    FEATURES,

    async init() {
      await refreshRuntimeFlags();
      render();
    },

    setSearch(q) {
      searchQuery = q || "";
      render();
    },

    setCategory(cat) {
      selectedCat = cat || "all";
      render();
    },

    setStatusFilter(st) {
      selectedStatus = st || "all";
      render();
    },

    render,
  };
})();
