/**
 * AgriAI Pro v4.6 - Unified Navigation, Route Guard, Command Palette & Vector Sidebar
 * Coordinates Public Shell (Landing, About, Features, Google Auth) and all
 * 29 Authenticated Internal OS Modules with crisp SVG iconography & Top Capsule sync.
 */

const PUBLIC_VIEW_IDS = new Set([
  "landing",
  "public-about",
  "public-features",
  "auth-signin",
  "auth-signup",
]);

const ROUTE_ALIASES = {
  "section-irrigation": "section-water",
  "irrigation": "section-water",
  "section-farm-security": "section-village-security",
  "farm-security": "section-village-security",
  "profile": "section-settings",
  "account": "section-settings",
  "features": "section-all-features",
  "customize": "section-customization",
  "personalise": "section-customization",
  "gallery": "section-templates",
};

const NAV_SECTIONS = [
  { id: "section-overview", name: "Command Overview", icon: "overview" },
  { id: "section-dashboard", name: "Live Dashboard", icon: "dashboard" },
  { id: "section-all-features", name: "All Features Directory", icon: "compass" },
  { id: "section-farms", name: "My Farms", icon: "farms" },
  { id: "section-autopilot", name: "Field Autopilot", icon: "autopilot" },
  { id: "section-farm-studio", name: "Farm Studio 3D", icon: "studio" },
  { id: "section-crop-doctor", name: "Crop Doctor", icon: "microscope" },
  { id: "section-crops", name: "Crop Library (171+)", icon: "crops" },
  { id: "section-growth", name: "Crop Growth", icon: "growth" },
  { id: "section-water", name: "Water Intelligence", icon: "water" },
  { id: "section-reports", name: "Field Reports", icon: "reports" },
  { id: "section-predictions", name: "Predictive Analytics", icon: "predictions" },
  { id: "section-simulator", name: "What-If Simulator", icon: "simulator" },
  { id: "section-sustainability", name: "Sustainability", icon: "sustainability" },
  { id: "section-analytics", name: "Farm Analytics", icon: "analytics" },
  { id: "section-weather", name: "Weather Intelligence", icon: "weather" },
  { id: "section-alerts", name: "Alert Centre", icon: "alerts" },
  { id: "section-agribot", name: "AgriBot Copilot", icon: "bot" },
  { id: "section-hardware", name: "Hardware Gateway", icon: "hardware" },
  { id: "section-customization", name: "Dashboard & Studio", icon: "palette" },
  { id: "section-templates", name: "Dashboard Templates", icon: "templates" },
  { id: "section-settings", name: "Account & Settings", icon: "settings" },
  { id: "section-village-command", name: "Village Command Hub", icon: "village" },
  { id: "section-animal-safety", name: "Animal Safety", icon: "animal" },
  { id: "section-solar-energy", name: "Solar Microgrid OS", icon: "solar" },
  { id: "section-village-security", name: "Farm Security", icon: "shield" },
  { id: "section-hydroponics", name: "AgriHydro (Kratky)", icon: "hydro" },
  { id: "section-agri-mat", name: "AGRI-MAT Materials", icon: "mat" },
  { id: "section-agrisoil", name: "AgriSoil Intelligence", icon: "soil" },
];

const NAV_CATEGORIES = [
  {
    id: "cat-core",
    title: "Core Operations",
    sectionIds: ["section-overview", "section-dashboard", "section-all-features", "section-farms"],
  },
  {
    id: "cat-agronomy",
    title: "Precision Agronomy",
    sectionIds: ["section-autopilot", "section-crops", "section-growth", "section-agrisoil", "section-water", "section-sustainability"],
  },
  {
    id: "cat-ai",
    title: "AI & Intelligence",
    sectionIds: ["section-agribot", "section-crop-doctor", "section-weather", "section-reports", "section-analytics", "section-predictions", "section-alerts"],
  },
  {
    id: "cat-twin",
    title: "Digital Twin & 3D",
    sectionIds: ["section-farm-studio", "section-simulator"],
  },
  {
    id: "cat-village",
    title: "Smart Village & Rural OS",
    sectionIds: [
      "section-village-command",
      "section-animal-safety",
      "section-solar-energy",
      "section-village-security",
      "section-hydroponics",
      "section-agri-mat",
    ],
  },
  {
    id: "cat-studio",
    title: "Studio & System",
    sectionIds: ["section-hardware", "section-templates", "section-customization", "section-settings"],
  },
];

let collapsedCategories = {};
try {
  collapsedCategories = JSON.parse(localStorage.getItem("agriai_collapsed_nav_cats") || "{}");
} catch (e) {}

const AgriNav = {
  activeSection: "section-dashboard",
  isSidebarCollapsed: false,
  isMobileMenuOpen: false,
  sidebarQuery: "",
  commandPaletteOpen: false,
  commandQuery: "",

  init() {
    this.renderSidebarItems();
    this.bindEvents();
    this.handleInitialRoute();
  },

  handleInitialRoute() {
    const rawHash = (window.location.hash || "").split("?")[0].replace(/^#/, "").trim();
    const isAuthed = Boolean(window.AgriAuth && window.AgriAuth.isAuthenticated());

    if (!rawHash) {
      if (isAuthed) {
        this.navigateTo("section-dashboard", false);
      } else if (window.AgriLanding) {
        window.AgriLanding.showPublicView("landing");
      }
      return;
    }

    if (PUBLIC_VIEW_IDS.has(rawHash)) {
      if (window.AgriLanding) window.AgriLanding.showPublicView(rawHash);
      return;
    }

    const mapped = ROUTE_ALIASES[rawHash] || rawHash;
    const targetId = mapped.startsWith("section-") ? mapped : `section-${mapped}`;
    const valid = NAV_SECTIONS.find((s) => s.id === targetId);
    if (valid) {
      if (!isAuthed && window.AgriAuth) {
        window.AgriAuth.requireAuthenticatedOrRedirect(targetId);
      } else {
        this.navigateTo(valid.id, false);
      }
    } else if (window.AgriLanding) {
      window.AgriLanding.showPublicView("landing");
    }
  },

  filterSidebar(query) {
    this.sidebarQuery = String(query || "").trim().toLowerCase();
    this.renderSidebarItems();
  },

  renderSidebarItems() {
    const navList = document.getElementById("sidebar-nav-items") || document.getElementById("sidebar-nav-list");
    if (!navList) return;

    const icon = (name, cls = "w-4 h-4 shrink-0") =>
      window.AgriIcons ? window.AgriIcons.svg(name, cls) : "";

    const q = this.sidebarQuery;

    navList.innerHTML = NAV_CATEGORIES.map((cat) => {
      const matchingIds = cat.sectionIds.filter((sid) => {
        if (!q) return true;
        const meta = NAV_SECTIONS.find((x) => x.id === sid);
        return meta && (meta.name.toLowerCase().includes(q) || cat.title.toLowerCase().includes(q));
      });
      if (matchingIds.length === 0) return "";

      const collapsed = !q && Boolean(collapsedCategories[cat.id]);
      const itemsHtml = matchingIds
        .map((sid) => {
          const s = NAV_SECTIONS.find((x) => x.id === sid);
          if (!s) return "";
          const isActive = s.id === this.activeSection;
          return `
            <button type="button" onclick="AgriNav.navigateTo('${s.id}')" id="nav-btn-${s.id}"
              aria-current="${isActive ? "page" : "false"}"
              class="nav-link w-full flex items-center justify-between gap-2 px-3 py-2 text-xs font-medium text-left ${isActive ? "active" : ""}">
              <span class="flex items-center gap-2.5 min-w-0">
                ${icon(s.icon, "w-4 h-4 shrink-0")}
                <span class="truncate">${s.name}</span>
              </span>
              ${s.id === "section-alerts" ? '<span id="sidebar-alert-badge" class="hidden px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white">0</span>' : ""}
            </button>
          `;
        })
        .join("");

      return `
        <div class="space-y-1">
          <button type="button" onclick="AgriNav.toggleCategory('${cat.id}')"
            class="w-full flex items-center justify-between px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ds-text-muted)] hover:text-[var(--ds-text-primary)]">
            <span class="truncate">${cat.title}</span>
            <span class="text-[10px]">${collapsed ? "+" : "−"}</span>
          </button>
          <div class="space-y-0.5 ${collapsed ? "hidden" : ""}">${itemsHtml}</div>
        </div>
      `;
    }).join("") || `
      <div class="p-4 text-center text-xs text-[var(--ds-text-muted)]">
        No modules match "${this.sidebarQuery}".
      </div>
    `;
  },

  syncTopCapsulePills(resolvedId) {
    document.querySelectorAll("[data-top-nav]").forEach((btn) => {
      const target = btn.getAttribute("data-top-nav");
      const active = target === resolvedId;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-current", active ? "page" : "false");
    });
  },

  toggleCategory(catId) {
    collapsedCategories[catId] = !collapsedCategories[catId];
    try {
      localStorage.setItem("agriai_collapsed_nav_cats", JSON.stringify(collapsedCategories));
    } catch (e) {}
    this.renderSidebarItems();
  },

  bindEvents() {
    const btnDesk = document.getElementById("btn-toggle-sidebar");
    if (btnDesk) btnDesk.addEventListener("click", () => this.toggleSidebar());
    const btnMobOpen = document.getElementById("btn-open-mobile-sidebar");
    if (btnMobOpen) btnMobOpen.addEventListener("click", () => this.openMobileSidebar());
    const btnMobClose = document.getElementById("btn-close-mobile-sidebar");
    if (btnMobClose) btnMobClose.addEventListener("click", () => this.closeMobileSidebar());

    const sidebarSearch = document.getElementById("sidebar-module-search");
    if (sidebarSearch) {
      sidebarSearch.addEventListener("input", (e) => this.filterSidebar(e.target.value));
    }

    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        this.toggleCommandPalette();
      } else if (e.key === "Escape" && this.commandPaletteOpen) {
        this.closeCommandPalette();
      }
    });

    window.addEventListener("hashchange", () => {
      const curHash = (window.location.hash || "").split("?")[0].replace(/^#/, "").trim();
      if (!curHash) return;
      if (PUBLIC_VIEW_IDS.has(curHash)) {
        if (window.AgriLanding) window.AgriLanding.showPublicView(curHash);
        return;
      }
      const mapped = ROUTE_ALIASES[curHash] || curHash;
      const targetId = mapped.startsWith("section-") ? mapped : `section-${mapped}`;
      const match = NAV_SECTIONS.find((s) => s.id === targetId);
      if (match && match.id !== this.activeSection) {
        this.navigateTo(match.id, false);
      }
    });
  },

  toggleCommandPalette() {
    this.commandPaletteOpen = !this.commandPaletteOpen;
    this.commandQuery = "";
    this.renderCommandPalette();
  },

  closeCommandPalette() {
    this.commandPaletteOpen = false;
    this.renderCommandPalette();
  },

  searchCommandPalette(q) {
    this.commandQuery = String(q || "");
    this.renderCommandPaletteResults();
  },

  renderCommandPalette() {
    let modal = document.getElementById("os-command-palette");
    if (!this.commandPaletteOpen) {
      if (modal) modal.remove();
      return;
    }
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "os-command-palette";
      document.body.appendChild(modal);
    }
    modal.className = "fixed inset-0 z-50 os-modal-backdrop flex items-start justify-center pt-16 px-4";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `
      <div class="os-panel max-w-xl w-full p-4 space-y-3 shadow-2xl">
        <div class="flex items-center gap-2 pb-2 border-b border-[var(--ds-border)]">
          ${window.AgriIcons ? window.AgriIcons.svg("search", "w-4 h-4 text-[var(--ds-accent)]") : ""}
          <input id="os-cmd-input" type="search" value="${this.commandQuery.replace(/"/g, "&quot;")}"
            oninput="AgriNav.searchCommandPalette(this.value)"
            placeholder="Jump to module, template, or custom dashboard..."
            class="flex-1 bg-transparent border-0 text-sm focus:outline-none text-[var(--ds-text-primary)]"/>
          <button type="button" onclick="AgriNav.closeCommandPalette()" class="px-2 py-1 rounded-lg border border-[var(--ds-border)] text-[11px]">Esc</button>
        </div>
        <div id="os-cmd-results" class="max-h-80 overflow-y-auto space-y-1.5"></div>
      </div>
    `;
    this.renderCommandPaletteResults();
    setTimeout(() => document.getElementById("os-cmd-input")?.focus(), 20);
  },

  renderCommandPaletteResults() {
    const box = document.getElementById("os-cmd-results");
    if (!box) return;
    const q = this.commandQuery.trim().toLowerCase();
    const icon = (name) => (window.AgriIcons ? window.AgriIcons.svg(name, "w-4 h-4 text-[var(--ds-accent)]") : "");

    const secMatches = NAV_SECTIONS.filter((s) => !q || s.name.toLowerCase().includes(q) || s.id.includes(q)).slice(0, 12);
    const tplMatches = (window.AgriCustom ? window.AgriCustom.DASHBOARD_TEMPLATES : [])
      .filter((t) => !q || t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q))
      .slice(0, 5);

    box.innerHTML = `
      <div class="text-[10px] font-bold uppercase tracking-wider text-[var(--ds-text-muted)] px-2 pt-1">OS Modules (${secMatches.length})</div>
      ${secMatches
        .map(
          (s) => `
          <button type="button" onclick="AgriNav.navigateTo('${s.id}'); AgriNav.closeCommandPalette();"
            class="w-full px-3 py-2 rounded-xl hover:bg-[var(--ds-bg-subtle)] flex items-center justify-between text-xs text-left">
            <span class="flex items-center gap-2.5">${icon(s.icon)}<span class="font-semibold">${s.name}</span></span>
            <span class="font-mono text-[10px] text-[var(--ds-text-muted)]">#${s.id.replace("section-", "")}</span>
          </button>
        `
        )
        .join("")}
      ${
        tplMatches.length
          ? `<div class="text-[10px] font-bold uppercase tracking-wider text-[var(--ds-text-muted)] px-2 pt-2">Dashboard Templates</div>` +
            tplMatches
              .map(
                (t) => `
                <button type="button" onclick="AgriCustom.applyTemplate('${t.id}', false); AgriNav.navigateTo('section-dashboard'); AgriNav.closeCommandPalette();"
                  class="w-full px-3 py-2 rounded-xl hover:bg-[var(--ds-bg-subtle)] flex items-center justify-between text-xs text-left">
                  <span class="flex items-center gap-2.5">${icon("templates")}<span class="font-semibold">${t.name}</span></span>
                  <span class="text-[10px] text-[var(--ds-accent)]">${t.category}</span>
                </button>
              `
              )
              .join("")
          : ""
      }
    `;
  },

  toggleSidebar() {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
    const sb = document.getElementById("app-sidebar");
    if (sb) {
      sb.classList.toggle("hidden", this.isSidebarCollapsed);
    }
  },

  openMobileSidebar() {
    this.isMobileMenuOpen = true;
    const sb = document.getElementById("app-sidebar");
    const bd = document.getElementById("app-sidebar-backdrop");
    if (sb) {
      sb.classList.remove("hidden");
      sb.classList.add("fixed", "inset-y-0", "left-0", "z-50");
    }
    if (bd) bd.classList.remove("hidden");
  },

  closeMobileSidebar() {
    this.isMobileMenuOpen = false;
    const sb = document.getElementById("app-sidebar");
    const bd = document.getElementById("app-sidebar-backdrop");
    if (sb) {
      sb.classList.remove("fixed", "inset-y-0", "left-0", "z-50");
      if (window.innerWidth < 768) sb.classList.add("hidden");
    }
    if (bd) bd.classList.add("hidden");
  },

  switchSection(sectionId) {
    return this.navigateTo(sectionId, true);
  },

  navigateTo(sectionId, updateHash = true) {
    const cleanRaw = String(sectionId || "").replace(/^#/, "").split("?")[0].trim();

    if (PUBLIC_VIEW_IDS.has(cleanRaw)) {
      document.body.classList.remove("post-login-active");
      if (window.AgriLanding) window.AgriLanding.showPublicView(cleanRaw);
      return;
    }

    const mapped = ROUTE_ALIASES[cleanRaw] || cleanRaw;
    const resolvedId = mapped.startsWith("section-") ? mapped : `section-${mapped}`;

    if (window.AgriAuth && !window.AgriAuth.isAuthenticated()) {
      window.AgriAuth.requireAuthenticatedOrRedirect(resolvedId);
      return;
    }

    const publicShell = document.getElementById("public-shell");
    const appWorkspace = document.getElementById("app-workspace");
    if (publicShell && appWorkspace) {
      publicShell.classList.add("hidden");
      appWorkspace.classList.remove("hidden");
    }
    document.body.classList.add("post-login-active");

    NAV_SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) el.classList.toggle("hidden", s.id !== resolvedId);
    });

    this.activeSection = resolvedId;
    this.renderSidebarItems();
    this.syncTopCapsulePills(resolvedId);
    this.closeMobileSidebar();

    if (updateHash && window.location.hash !== `#${resolvedId}`) {
      try {
        window.history.replaceState(null, "", `#${resolvedId}`);
      } catch (e) {
        window.location.hash = `#${resolvedId}`;
      }
    }

    const meta = NAV_SECTIONS.find((s) => s.id === resolvedId);
    const breadcrumb = document.getElementById("topbar-active-section");
    if (breadcrumb && meta) {
      breadcrumb.textContent = meta.name;
    }
    const mobTitle = document.getElementById("mobile-page-title");
    if (mobTitle && meta) {
      mobTitle.textContent = meta.name;
    }

    // Trigger exact module-specific renderers safely
    if (resolvedId === "section-dashboard") {
      if (window.AgriCustom && window.AgriCustom.syncDashboardDOM) window.AgriCustom.syncDashboardDOM();
      if (typeof window.updateDashboardUI === "function") window.updateDashboardUI();
    } else if (resolvedId === "section-all-features") {
      if (window.AgriAllFeatures && window.AgriAllFeatures.init) window.AgriAllFeatures.init();
    } else if (resolvedId === "section-settings") {
      if (window.AgriSettings && window.AgriSettings.render) window.AgriSettings.render();
    } else if (resolvedId === "section-reports") {
      if (window.AgriReports && window.AgriReports.render) window.AgriReports.render();
    } else if (resolvedId === "section-agribot") {
      if (window.AgriBotWorkspace && window.AgriBotWorkspace.render) window.AgriBotWorkspace.render();
    } else if (resolvedId === "section-customization") {
      if (window.AgriTheme && window.AgriTheme.renderStudioPanel) window.AgriTheme.renderStudioPanel();
      if (window.AgriCustom && window.AgriCustom.renderStudio) window.AgriCustom.renderStudio();
    } else if (resolvedId === "section-templates") {
      if (window.AgriCustom && window.AgriCustom.renderTemplatesGallerySection) window.AgriCustom.renderTemplatesGallerySection();
      if (window.ThemeManager && window.ThemeManager.renderGalleryUI) window.ThemeManager.renderGalleryUI();
    } else if (resolvedId === "section-farm-studio") {
      if (window.FarmStudio) {
        setTimeout(() => {
          window.FarmStudio.init("farm-3d-viewport");
          if (window.FarmStudio.handleResize) window.FarmStudio.handleResize();
        }, 50);
      }
    } else if (resolvedId === "section-crop-doctor") {
      if (window.CropDoctor && window.CropDoctor.loadHistory) window.CropDoctor.loadHistory();
    } else if (resolvedId === "section-hardware") {
      if (window.PiHub && window.PiHub.renderDiagnosticsPanel) {
        setTimeout(() => window.PiHub.renderDiagnosticsPanel("pi-hub-diagnostics-container"), 50);
      }
    } else if (resolvedId === "section-simulator") {
      if (typeof window.syncFieldSliders === "function") window.syncFieldSliders();
      if (window.VillageSimulator && window.VillageSimulator.init) window.VillageSimulator.init("village-simulator-container");
    } else if (resolvedId === "section-crops") {
      if (typeof window.renderVegetableGrid === "function") window.renderVegetableGrid();
    } else if (resolvedId === "section-growth") {
      if (window.GrowthTracker && window.GrowthTracker.renderTrackerUI) window.GrowthTracker.renderTrackerUI();
    } else if (resolvedId === "section-predictions") {
      if (window.AgriPredictions && window.AgriPredictions.renderPredictiveView) window.AgriPredictions.renderPredictiveView();
    } else if (resolvedId === "section-sustainability") {
      if (window.SustainabilityScore && window.SustainabilityScore.render) window.SustainabilityScore.render("sustainability-dashboard-container");
    } else if (resolvedId === "section-alerts") {
      if (window.AlertCenter && window.AlertCenter.renderAlertsUI) window.AlertCenter.renderAlertsUI();
    } else if (resolvedId === "section-analytics") {
      if (window.HistoricalDB && window.HistoricalDB.render) window.HistoricalDB.render();
      if (window.AgriAnalytics && window.AgriAnalytics.renderCharts) window.AgriAnalytics.renderCharts();
    } else if (resolvedId === "section-agrisoil") {
      if (window.AgriSoil && window.AgriSoil.render) window.AgriSoil.render();
    } else if (resolvedId === "section-weather") {
      if (window.WeatherIntelligence && window.WeatherIntelligence.renderWeatherUI) window.WeatherIntelligence.renderWeatherUI();
    } else if (resolvedId === "section-village-command") {
      if (window.VillageCommand && window.VillageCommand.render) window.VillageCommand.render();
      if (window.VillageCore && window.VillageCore.renderCommandHub) window.VillageCore.renderCommandHub("village-core-hub-container");
    } else if (resolvedId === "section-animal-safety") {
      if (window.AnimalSafety && window.AnimalSafety.render) window.AnimalSafety.render();
    } else if (resolvedId === "section-solar-energy") {
      if (window.SolarEnergy && window.SolarEnergy.render) window.SolarEnergy.render();
    } else if (resolvedId === "section-village-security") {
      if (window.VillageSecurity && window.VillageSecurity.render) window.VillageSecurity.render();
    } else if (resolvedId === "section-hydroponics") {
      if (window.HydroponicsManager && window.HydroponicsManager.render) window.HydroponicsManager.render();
    } else if (resolvedId === "section-agri-mat") {
      if (window.AgriMat && window.AgriMat.render) window.AgriMat.render();
    }

    const mainScroll = document.querySelector("#app-workspace main");
    if (mainScroll) mainScroll.scrollTop = 0;
  },

  updateAlertBadges(count) {
    const badges = [
      document.getElementById("sidebar-alert-badge"),
      document.getElementById("header-alert-badge"),
      document.getElementById("mobile-alert-badge"),
    ];
    badges.forEach((b) => {
      if (!b) return;
      b.textContent = String(count || 0);
      b.classList.toggle("hidden", !count || count <= 0);
    });
  },
};

window.AgriNav = AgriNav;
window.AgriNavigation = AgriNav;
window.NAV_SECTIONS = NAV_SECTIONS;
window.NAV_CATEGORIES = NAV_CATEGORIES;
window.showSection = function (id) {
  AgriNav.navigateTo(id);
};
window.switchTab = function (id) {
  AgriNav.navigateTo(id);
};
