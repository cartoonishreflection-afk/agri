/**
 * AgriAI Pro v4.5 - Navigation & View Routing Engine
 * Manages 20 core platform sections, responsive sidebar collapse,
 * touch gestures, mobile bottom navigation bar, and active view indicator.
 */

const NAV_SECTIONS = [
  { id: "section-overview", name: "Overview", icon: "🌐" },
  { id: "section-farms", name: "My Farms", icon: "🚜" },
  { id: "section-dashboard", name: "Live Dashboard", icon: "📊" },
  { id: "section-autopilot", name: "Field Autopilot", icon: "⚡" },
  { id: "section-farm-studio", name: "Farm Studio 3D", icon: "🏗️" },
  { id: "section-crop-doctor", name: "AI Crop Doctor", icon: "🔬" },
  { id: "section-crops", name: "Crop Library", icon: "🌿" },
  { id: "section-growth", name: "Crop Growth", icon: "🌱" },
  { id: "section-water", name: "Water Intelligence", icon: "💧" },
  { id: "section-reports", name: "Field Intelligence", icon: "📑" },
  { id: "section-predictions", name: "Predictive Analytics", icon: "📈" },
  { id: "section-simulator", name: "What-If Simulator", icon: "🧪" },
  { id: "section-sustainability", name: "Sustainability", icon: "♻️" },
  { id: "section-analytics", name: "Historical Analytics", icon: "📉" },
  { id: "section-weather", name: "Weather Intelligence", icon: "☀️" },
  { id: "section-alerts", name: "Alert Centre", icon: "🔔" },
  { id: "section-agribot", name: "AgriBot Assistant", icon: "🤖" },
  { id: "section-hardware", name: "Hardware & Settings", icon: "📟" },
  { id: "section-templates", name: "Themes & Templates", icon: "🎨" },
  { id: "section-customization", name: "Widget Layout", icon: "🧩" },
  { id: "section-village-command", name: "Village Command Hub", icon: "🏘️" },
  { id: "section-animal-safety", name: "Animal Safety & Barns", icon: "🐄" },
  { id: "section-solar-energy", name: "Solar Microgrid OS", icon: "☀️" },
  { id: "section-village-security", name: "Village Security & LDR", icon: "🛡️" },
  { id: "section-hydroponics", name: "AgriHydro (Kratky)", icon: "💧" },
  { id: "section-agri-mat", name: "AGRI-MAT Bio-Materials", icon: "🧱" },
  { id: "section-agrisoil", name: "AgriSoil Health Advisor", icon: "🌱" }
];

const NAV_CATEGORIES = [
  {
    title: "Core Operations",
    icon: "🌾",
    sectionIds: ["section-overview", "section-dashboard", "section-autopilot", "section-farms"]
  },
  {
    title: "Smart Village & Rural OS",
    icon: "🏘️",
    sectionIds: [
      "section-village-command",
      "section-agrisoil",
      "section-animal-safety",
      "section-solar-energy",
      "section-village-security",
      "section-hydroponics",
      "section-agri-mat"
    ]
  },
  {
    title: "Digital Twin & 3D",
    icon: "🏗️",
    sectionIds: ["section-farm-studio", "section-crop-doctor", "section-crops", "section-growth"]
  },
  {
    title: "Telemetry & Intelligence",
    icon: "💧",
    sectionIds: ["section-water", "section-reports", "section-predictions", "section-analytics", "section-weather"]
  },
  {
    title: "Hardware & Autopilot",
    icon: "⚙️",
    sectionIds: ["section-simulator", "section-sustainability", "section-alerts", "section-hardware", "section-customization"]
  },
  {
    title: "AI & Customization",
    icon: "🎨",
    sectionIds: ["section-agribot", "section-templates"]
  }
];

const AgriNav = {
  switchSection(sectionId) {
    this.navigateTo(sectionId);
  },
  activeSection: "section-dashboard",
  sidebarCollapsed: false,

  init() {
    this.renderSidebarItems();
    this.bindEvents();

    // Check URL hash or path for direct deep linking / refresh retention
    let initialSection = "section-dashboard";
    const hash = (typeof window !== "undefined" && window.location.hash) ? window.location.hash.replace("#", "").trim() : "";
    const pathPart = (typeof window !== "undefined" && window.location.pathname) ? window.location.pathname.replace(/^\//, "").split("/")[0].trim() : "";

    const candidates = [hash, `section-${hash}`, pathPart, `section-${pathPart}`];
    for (const cand of candidates) {
      if (cand && NAV_SECTIONS.some(s => s.id === cand)) {
        initialSection = cand;
        break;
      }
    }

    this.navigateTo(initialSection, false);

    // Support browser back/forward history buttons
    if (typeof window !== "undefined") {
      window.addEventListener("hashchange", () => {
        const curHash = window.location.hash.replace("#", "").trim();
        const match = NAV_SECTIONS.find(s => s.id === curHash || s.id === `section-${curHash}`);
        if (match && match.id !== this.activeSection) {
          this.navigateTo(match.id, false);
        }
      });
    }
  },

  renderSidebarItems() {
    const navContainer = document.getElementById("sidebar-nav-items");
    if (!navContainer) return;

    let html = "";
    NAV_CATEGORIES.forEach(cat => {
      html += `
        <div class="drawer-group-title text-slate-500 font-extrabold text-[10px] uppercase tracking-wider px-3 pt-3 pb-1 flex items-center gap-1.5 sidebar-text">
          <span>${cat.icon}</span> <span>${cat.title}</span>
        </div>
      `;
      cat.sectionIds.forEach(id => {
        const s = NAV_SECTIONS.find(item => item.id === id);
        if (!s) return;
        html += `
          <button onclick="AgriNav.navigateTo('${s.id}')" id="nav-btn-${s.id}" class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/80 transition-all text-left">
            <span class="text-base shrink-0">${s.icon}</span>
            <span class="sidebar-text truncate">${s.name}</span>
          </button>
        `;
      });
    });

    navContainer.innerHTML = html;
  },

  bindEvents() {
    const toggleBtn = document.getElementById("btn-toggle-sidebar");
    if (toggleBtn) {
      toggleBtn.onclick = () => this.toggleSidebar();
    }
    const mobileClose = document.getElementById("btn-close-mobile-sidebar");
    if (mobileClose) {
      mobileClose.onclick = () => this.closeMobileSidebar();
    }
    const mobileOpen = document.getElementById("btn-open-mobile-sidebar");
    if (mobileOpen) {
      mobileOpen.onclick = () => this.openMobileSidebar();
    }
    const backdrop = document.getElementById("app-sidebar-backdrop");
    if (backdrop) {
      backdrop.onclick = () => this.closeMobileSidebar();
    }

    // Keyboard ESC to close mobile drawer
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.closeMobileSidebar();
        const tray = document.getElementById("mobile-actions-tray");
        if (tray) tray.classList.replace("expanded", "collapsed");
      }
    });

    // Touch swipe-left to close drawer on mobile
    let touchStartX = 0;
    const sidebar = document.getElementById("app-sidebar");
    if (sidebar) {
      sidebar.addEventListener("touchstart", (e) => {
        touchStartX = e.touches[0].clientX;
      }, { passive: true });

      sidebar.addEventListener("touchend", (e) => {
        const touchEndX = e.changedTouches[0].clientX;
        if (touchStartX - touchEndX > 50) {
          this.closeMobileSidebar();
        }
      }, { passive: true });
    }
  },

  toggleSidebar() {
    const sidebar = document.getElementById("app-sidebar");
    const texts = document.querySelectorAll(".sidebar-text");
    this.sidebarCollapsed = !this.sidebarCollapsed;

    if (sidebar) {
      if (this.sidebarCollapsed) {
        sidebar.classList.add("w-16");
        sidebar.classList.remove("w-64");
        texts.forEach(t => t.classList.add("hidden"));
      } else {
        sidebar.classList.remove("w-16");
        sidebar.classList.add("w-64");
        texts.forEach(t => t.classList.remove("hidden"));
      }
    }
  },

  openMobileSidebar() {
    const sidebar = document.getElementById("app-sidebar");
    const backdrop = document.getElementById("app-sidebar-backdrop");
    if (sidebar) {
      sidebar.classList.remove("-translate-x-full");
      sidebar.classList.add("translate-x-0");
    }
    if (backdrop) {
      backdrop.classList.remove("hidden");
    }
    document.body.classList.add("mobile-drawer-open");
  },

  closeMobileSidebar() {
    const sidebar = document.getElementById("app-sidebar");
    const backdrop = document.getElementById("app-sidebar-backdrop");
    if (sidebar) {
      sidebar.classList.add("-translate-x-full");
      sidebar.classList.remove("translate-x-0");
    }
    if (backdrop) {
      backdrop.classList.add("hidden");
    }
    document.body.classList.remove("mobile-drawer-open");
  },

  navigateTo(sectionId, updateHash = true) {
    this.activeSection = sectionId;

    // Update browser URL hash for shareable links and reload preservation
    if (updateHash && typeof window !== "undefined" && window.history && window.history.replaceState) {
      const shortCode = sectionId.replace("section-", "");
      try {
        window.history.replaceState(null, "", `#${shortCode}`);
      } catch (e) {}
    }

    // Hide all sections
    NAV_SECTIONS.forEach(s => {
      const el = document.getElementById(s.id);
      if (el) el.classList.add("hidden");

      const btn = document.getElementById(`nav-btn-${s.id}`);
      if (btn) {
        btn.classList.remove("bg-emerald-500/15", "text-emerald-400", "font-bold", "border", "border-emerald-500/30");
        btn.classList.add("text-slate-400");
      }
    });

    // Show target section
    const target = document.getElementById(sectionId);
    if (target) {
      target.classList.remove("hidden");
    }

    // Refresh dynamic module rendering on navigation
    if (sectionId === "section-village-command") {
      if (window.VillageCore && window.VillageCore.init) window.VillageCore.init();
      else if (window.VillageCommand && window.VillageCommand.render) window.VillageCommand.render();
    }
    if (sectionId === "section-agrisoil" && window.AgriSoil && window.AgriSoil.renderDashboard) {
      window.AgriSoil.renderDashboard('agrisoil-container');
    }
    if (sectionId === "section-simulator" && window.VillageSimulator && window.VillageSimulator.init) {
      window.VillageSimulator.init();
    }
    if (sectionId === "section-sustainability" && window.SustainabilityScore && window.SustainabilityScore.renderDashboard) {
      window.SustainabilityScore.renderDashboard('sustainability-dashboard-container');
    }
    if (sectionId === "section-animal-safety" && window.AnimalSafety && window.AnimalSafety.render) window.AnimalSafety.render();
    if (sectionId === "section-solar-energy" && window.SolarEnergy && window.SolarEnergy.render) window.SolarEnergy.render();
    if (sectionId === "section-village-security" && window.VillageSecurity && window.VillageSecurity.render) window.VillageSecurity.render();
    if (sectionId === "section-hydroponics" && window.HydroponicsManager && window.HydroponicsManager.render) window.HydroponicsManager.render();
    if (sectionId === "section-agri-mat" && window.AgriMat && window.AgriMat.render) window.AgriMat.render();

    // Highlight nav button in drawer/sidebar
    const activeBtn = document.getElementById(`nav-btn-${sectionId}`);
    if (activeBtn) {
      activeBtn.classList.add("bg-emerald-500/15", "text-emerald-400", "font-bold", "border", "border-emerald-500/30");
      activeBtn.classList.remove("text-slate-400");
    }

    // Update active page title in compact mobile top bar
    const sectionObj = NAV_SECTIONS.find(s => s.id === sectionId);
    const mobileTitleEl = document.getElementById("mobile-page-title");
    if (mobileTitleEl && sectionObj) {
      mobileTitleEl.textContent = sectionObj.name;
    }

    // Sync Bottom Navigation Bar active highlights
    const bnavItems = [
      { id: "bnav-dashboard", target: "section-dashboard" },
      { id: "bnav-farms", target: "section-farms" },
      { id: "bnav-studio", target: "section-farm-studio" },
      { id: "bnav-crops", target: "section-crops" },
      { id: "bnav-alerts", target: "section-alerts" }
    ];

    bnavItems.forEach(item => {
      const el = document.getElementById(item.id);
      if (el) {
        if (item.target === sectionId) {
          el.classList.add("text-emerald-400", "font-bold", "active-tab");
          el.classList.remove("text-slate-400");
        } else {
          el.classList.remove("text-emerald-400", "font-bold", "active-tab");
          el.classList.add("text-slate-400");
        }
      }
    });

    // Section specific init callbacks
    try {
      if (sectionId === "section-farm-studio" && window.FarmStudio) {
        setTimeout(() => window.FarmStudio.init("farm-3d-viewport"), 50);
      } else if (sectionId === "section-analytics") {
        if (window.AgriAnalytics) setTimeout(() => window.AgriAnalytics.init(), 50);
        if (window.HistoricalDB) setTimeout(() => window.HistoricalDB.render(), 70);
      } else if (sectionId === "section-hardware" && window.PiHub) {
        setTimeout(() => window.PiHub.renderDiagnosticsPanel("pi-hub-diagnostics-container"), 50);
      } else if (sectionId === "section-village-command") {
        if (window.VillageCommand) window.VillageCommand.render();
        if (window.PiHub) setTimeout(() => window.PiHub.renderDiagnosticsPanel("pi-hub-status-container"), 50);
      } else if (sectionId === "section-weather" && window.WeatherIntelligence) {
        window.WeatherIntelligence.init();
      } else if (sectionId === "section-growth" && window.GrowthTracker) {
        window.GrowthTracker.init();
      } else if (sectionId === "section-predictions" && window.AgriPredictions) {
        window.AgriPredictions.renderPredictiveView();
      } else if (sectionId === "section-alerts" && window.AlertCenter) {
        window.AlertCenter.evaluateAlerts();
      } else if (sectionId === "section-customization" && window.DashboardCustomizer) {
        window.DashboardCustomizer.renderCustomizerList();
      } else if (sectionId === "section-templates" && window.ThemeManager) {
        window.ThemeManager.renderGalleryUI();
        window.ThemeManager.renderCustomizerUI();
      } else if (sectionId === "section-crops" && typeof renderVegetableGrid === "function") {
        renderVegetableGrid();
      } else if (sectionId === "section-farms" && window.FarmManager && FarmManager.renderFarmList) {
        FarmManager.renderFarmList();
      } else if (sectionId === "section-dashboard" && typeof updateDashboardUI === "function") {
        updateDashboardUI();
      } else if (sectionId === "section-simulator" && typeof syncFieldSliders === "function") {
        syncFieldSliders();
      }
    } catch (cbErr) {
      console.warn("Navigation callback error for section:", sectionId, cbErr);
    }

    // Close mobile drawer on selection
    if (window.innerWidth < 768) {
      this.closeMobileSidebar();
    }

    // Scroll to top smoothly
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  updateAlertBadges(count) {
    const headerBadge = document.getElementById("header-alert-badge");
    const bnavBadge = document.getElementById("bnav-alert-badge");
    const n = parseInt(count, 10) || 0;

    [headerBadge, bnavBadge].forEach(badge => {
      if (!badge) return;
      if (n > 0) {
        badge.textContent = n > 99 ? "99+" : n;
        badge.classList.remove("hidden");
        badge.classList.add("flex");
      } else {
        badge.classList.add("hidden");
        badge.classList.remove("flex");
      }
    });
  }
};

// Mobile Quick Actions Drawer Toggle
window.toggleMobileActionDrawer = function() {
  const tray = document.getElementById("mobile-actions-tray");
  if (!tray) return;
  if (tray.classList.contains("expanded")) {
    tray.classList.replace("expanded", "collapsed");
  } else {
    tray.classList.replace("collapsed", "expanded");
  }
};

// Global legacy alias compatibility
window.switchTab = function(tabName) {
  const map = {
    dashboard: "section-dashboard",
    crops: "section-crops",
    field: "section-simulator",
    hardware: "section-hardware",
    farms: "section-farms",
    doctor: "section-crop-doctor",
    studio: "section-farm-studio",
    templates: "section-templates",
    themes: "section-templates"
  };
  const targetId = map[tabName] || `section-${tabName}`;
  AgriNav.navigateTo(targetId);
};

window.AgriNav = AgriNav;

window.AgriNavigation = AgriNav;
