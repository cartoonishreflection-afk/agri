/**
 * AgriAI Pro v4.6 - Unified Navigation, Route Guard & Categorized Sidebar Controller
 * Supports Public Views (Landing, About, Features, Google Auth) and
 * Authenticated OS Modules (29 sections across 6 categorized domains).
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
};

const NAV_SECTIONS = [
  { id: "section-overview", name: "Command Overview", icon: "🌐" },
  { id: "section-dashboard", name: "Live Dashboard", icon: "📊" },
  { id: "section-all-features", name: "All Features Directory", icon: "🧭" },
  { id: "section-farms", name: "My Farms", icon: "🚜" },
  { id: "section-autopilot", name: "Field Autopilot", icon: "⚡" },
  { id: "section-farm-studio", name: "Farm Studio 3D", icon: "🗺️" },
  { id: "section-crop-doctor", name: "AI Crop Doctor", icon: "🔬" },
  { id: "section-crops", name: "Crop Library (171+)", icon: "🌿" },
  { id: "section-growth", name: "Crop Growth", icon: "🌱" },
  { id: "section-water", name: "Water Intelligence", icon: "💧" },
  { id: "section-reports", name: "Field Reports", icon: "📋" },
  { id: "section-predictions", name: "Predictive Analytics", icon: "📈" },
  { id: "section-simulator", name: "What-If Simulator", icon: "🔮" },
  { id: "section-sustainability", name: "Sustainability", icon: "♻️" },
  { id: "section-analytics", name: "Historical Analytics", icon: "🗄️" },
  { id: "section-weather", name: "Weather Intelligence", icon: "🌦️" },
  { id: "section-alerts", name: "Alert Centre", icon: "🔔" },
  { id: "section-agribot", name: "AgriBot Assistant", icon: "🤖" },
  { id: "section-hardware", name: "Hardware Gateway", icon: "🔌" },
  { id: "section-customization", name: "Dashboard Studio", icon: "🎨" },
  { id: "section-templates", name: "Theme Templates", icon: "🧩" },
  { id: "section-settings", name: "Account & Settings", icon: "⚙️" },
  { id: "section-village-command", name: "Village Command Hub", icon: "🏘️" },
  { id: "section-animal-safety", name: "Animal Safety & Barns", icon: "🐄" },
  { id: "section-solar-energy", name: "Solar Microgrid OS", icon: "☀️" },
  { id: "section-village-security", name: "Village Security & LDR", icon: "🛡️" },
  { id: "section-hydroponics", name: "AgriHydro (Kratky)", icon: "🧪" },
  { id: "section-agri-mat", name: "AGRI-MAT Bio-Materials", icon: "🧱" },
  { id: "section-agrisoil", name: "AgriSoil Health Advisor", icon: "🔬" },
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
    title: "Hardware & Customization",
    sectionIds: ["section-hardware", "section-customization", "section-templates", "section-settings"],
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

  renderSidebarItems() {
    const navList = document.getElementById("sidebar-nav-items") || document.getElementById("sidebar-nav-list");
    if (!navList) return;

    navList.innerHTML = NAV_CATEGORIES.map((cat) => {
      const collapsed = Boolean(collapsedCategories[cat.id]);
      const itemsHtml = cat.sectionIds
        .map((sid) => {
          const s = NAV_SECTIONS.find((x) => x.id === sid);
          if (!s) return "";
          const isActive = s.id === this.activeSection;
          return `
            <button type="button" onclick="AgriNav.navigateTo('${s.id}')" id="nav-btn-${s.id}"
              class="nav-link w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-left ${isActive ? "active" : ""}">
              <span class="flex items-center gap-2.5 min-w-0">
                <span class="text-sm shrink-0">${s.icon}</span>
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
    }).join("");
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
      if (window.AgriLanding) window.AgriLanding.showPublicView(cleanRaw);
      return;
    }

    const mapped = ROUTE_ALIASES[cleanRaw] || cleanRaw;
    const resolvedId = mapped.startsWith("section-") ? mapped : `section-${mapped}`;

    // Strict Route Protection for authenticated OS modules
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

    // Hide all section views and reveal target
    NAV_SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) el.classList.toggle("hidden", s.id !== resolvedId);
    });

    this.activeSection = resolvedId;
    this.renderSidebarItems();
    this.closeMobileSidebar();

    if (updateHash && window.location.hash !== `#${resolvedId}`) {
      try {
        window.history.replaceState(null, "", `#${resolvedId}`);
      } catch (e) {
        window.location.hash = `#${resolvedId}`;
      }
    }

    // Sync active section pill in header if present
    const meta = NAV_SECTIONS.find((s) => s.id === resolvedId);
    const breadcrumb = document.getElementById("topbar-active-section");
    if (breadcrumb && meta) {
      breadcrumb.textContent = `${meta.icon} ${meta.name}`;
    }
    const mobTitle = document.getElementById("mobile-page-title");
    if (mobTitle && meta) {
      mobTitle.textContent = meta.name;
    }

    // Trigger lazy / interactive controller renders cleanly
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
      if (window.ThemeManager && window.ThemeManager.renderGalleryUI) window.ThemeManager.renderGalleryUI();
    } else if (resolvedId === "section-farm-studio") {
      if (window.FarmStudio) {
        setTimeout(() => {
          window.FarmStudio.init("farm-3d-viewport");
          if (window.FarmStudio.handleResize) window.FarmStudio.handleResize();
        }, 50);
      }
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
    } else if (resolvedId === "section-analytics") {
      if (window.HistoricalDB && window.HistoricalDB.render) window.HistoricalDB.render();
      if (window.AnalyticsEngine && window.AnalyticsEngine.render) window.AnalyticsEngine.render();
    } else if (resolvedId === "section-agrisoil") {
      if (window.AgriSoil && window.AgriSoil.render) window.AgriSoil.render();
    } else if (resolvedId === "section-weather") {
      if (window.WeatherEngine && window.WeatherEngine.render) window.WeatherEngine.render();
    } else if (resolvedId === "section-village-command") {
      if (window.VillageCommand && window.VillageCommand.render) window.VillageCommand.render();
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
window.NAV_SECTIONS = NAV_SECTIONS;
window.NAV_CATEGORIES = NAV_CATEGORIES;
window.showSection = function (id) {
  AgriNav.navigateTo(id);
};
window.switchTab = function (id) {
  AgriNav.navigateTo(id);
};
