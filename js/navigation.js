/**
 * AgriAI Pro v4.5 - Navigation & View Routing Engine
 * Manages 19 core platform sections, responsive sidebar collapse, and mobile routing.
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
  { id: "section-customization", name: "Widget Layout", icon: "🧩" }
];

const AgriNav = {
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

    navContainer.innerHTML = NAV_SECTIONS.map(s => `
      <button onclick="AgriNav.navigateTo('${s.id}')" id="nav-btn-${s.id}" class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/80 transition-all text-left">
        <span class="text-base shrink-0">${s.icon}</span>
        <span class="sidebar-text truncate">${s.name}</span>
      </button>
    `).join("");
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
    if (sidebar) {
      sidebar.classList.remove("-translate-x-full");
      sidebar.classList.add("translate-x-0");
    }
  },

  closeMobileSidebar() {
    const sidebar = document.getElementById("app-sidebar");
    if (sidebar) {
      sidebar.classList.add("-translate-x-full");
      sidebar.classList.remove("translate-x-0");
    }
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

    // Highlight nav button
    const activeBtn = document.getElementById(`nav-btn-${sectionId}`);
    if (activeBtn) {
      activeBtn.classList.add("bg-emerald-500/15", "text-emerald-400", "font-bold", "border", "border-emerald-500/30");
      activeBtn.classList.remove("text-slate-400");
    }

    // Section specific init callbacks
    try {
      if (sectionId === "section-farm-studio" && window.FarmStudio) {
        setTimeout(() => window.FarmStudio.init("farm-3d-viewport"), 50);
      } else if (sectionId === "section-analytics" && window.AgriAnalytics) {
        setTimeout(() => window.AgriAnalytics.init(), 50);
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

    // Scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });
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
