/**
 * AgriAI Pro v4.5 - Dashboard Customization Centre
 * Interactive drag-and-drop widget reordering, visibility toggling,
 * layout presets (Professional, Minimal, Research, Exhibition, Beginner),
 * theme/density switcher, and per-farm persistent layout storage.
 */

const DEFAULT_WIDGET_CONFIG = [
  { id: "widget-moisture", name: "Soil Moisture Card", visible: true, order: 1 },
  { id: "widget-temp-vpd", name: "Temperature & VPD", visible: true, order: 2 },
  { id: "widget-ph", name: "Soil pH Reaction", visible: true, order: 3 },
  { id: "widget-npk", name: "NPK Macronutrients", visible: true, order: 4 },
  { id: "widget-rain-lockout", name: "Rain & Lockout Status", visible: true, order: 5 },
  { id: "widget-tank-level", name: "Water Tank Level", visible: true, order: 6 },
  { id: "widget-crop-target", name: "Crop Target Matrix", visible: true, order: 7 },
  { id: "widget-irrigation-actuators", name: "Actuator Relay Board", visible: true, order: 8 },
  { id: "widget-weather-preview", name: "Live Weather Intelligence", visible: true, order: 9 },
  { id: "widget-alerts-summary", name: "Active Alerts Panel", visible: true, order: 10 }
];

const PRESETS = {
  professional: [
    { id: "widget-moisture", visible: true, order: 1 },
    { id: "widget-temp-vpd", visible: true, order: 2 },
    { id: "widget-ph", visible: true, order: 3 },
    { id: "widget-npk", visible: true, order: 4 },
    { id: "widget-rain-lockout", visible: true, order: 5 },
    { id: "widget-tank-level", visible: true, order: 6 },
    { id: "widget-crop-target", visible: true, order: 7 },
    { id: "widget-irrigation-actuators", visible: true, order: 8 },
    { id: "widget-weather-preview", visible: true, order: 9 },
    { id: "widget-alerts-summary", visible: true, order: 10 }
  ],
  minimal: [
    { id: "widget-moisture", visible: true, order: 1 },
    { id: "widget-crop-target", visible: true, order: 2 },
    { id: "widget-rain-lockout", visible: true, order: 3 },
    { id: "widget-tank-level", visible: true, order: 4 },
    { id: "widget-temp-vpd", visible: false, order: 5 },
    { id: "widget-ph", visible: false, order: 6 },
    { id: "widget-npk", visible: false, order: 7 },
    { id: "widget-irrigation-actuators", visible: false, order: 8 },
    { id: "widget-weather-preview", visible: false, order: 9 },
    { id: "widget-alerts-summary", visible: false, order: 10 }
  ],
  research: [
    { id: "widget-moisture", visible: true, order: 1 },
    { id: "widget-npk", visible: true, order: 2 },
    { id: "widget-ph", visible: true, order: 3 },
    { id: "widget-temp-vpd", visible: true, order: 4 },
    { id: "widget-crop-target", visible: true, order: 5 },
    { id: "widget-rain-lockout", visible: true, order: 6 },
    { id: "widget-tank-level", visible: true, order: 7 },
    { id: "widget-irrigation-actuators", visible: true, order: 8 },
    { id: "widget-weather-preview", visible: true, order: 9 },
    { id: "widget-alerts-summary", visible: true, order: 10 }
  ],
  exhibition: [
    { id: "widget-crop-target", visible: true, order: 1 },
    { id: "widget-moisture", visible: true, order: 2 },
    { id: "widget-irrigation-actuators", visible: true, order: 3 },
    { id: "widget-tank-level", visible: true, order: 4 },
    { id: "widget-weather-preview", visible: true, order: 5 },
    { id: "widget-alerts-summary", visible: true, order: 6 },
    { id: "widget-temp-vpd", visible: true, order: 7 },
    { id: "widget-ph", visible: true, order: 8 },
    { id: "widget-npk", visible: true, order: 9 },
    { id: "widget-rain-lockout", visible: true, order: 10 }
  ],
  beginner: [
    { id: "widget-crop-target", visible: true, order: 1 },
    { id: "widget-moisture", visible: true, order: 2 },
    { id: "widget-tank-level", visible: true, order: 3 },
    { id: "widget-weather-preview", visible: true, order: 4 },
    { id: "widget-rain-lockout", visible: true, order: 5 },
    { id: "widget-temp-vpd", visible: false, order: 6 },
    { id: "widget-ph", visible: false, order: 7 },
    { id: "widget-npk", visible: false, order: 8 },
    { id: "widget-irrigation-actuators", visible: false, order: 9 },
    { id: "widget-alerts-summary", visible: true, order: 10 }
  ]
};

const DashboardCustomizer = {
  currentConfig: JSON.parse(JSON.stringify(DEFAULT_WIDGET_CONFIG)),
  theme: "dark",
  accent: "emerald",
  density: "comfortable",
  isEditing: false,

  async init() {
    await this.loadGlobalPreferences();
    await this.loadFarmLayout(window.currentActiveFarm ? window.currentActiveFarm.id : "farm_default_1");
    this.renderCustomizerList();
    this.applyTheme();
    this.applyDensity();
  },

  async loadGlobalPreferences() {
    this.theme = await AgriDB.Preferences.get("ui_theme", "dark");
    this.accent = await AgriDB.Preferences.get("ui_accent", "emerald");
    this.density = await AgriDB.Preferences.get("ui_density", "comfortable");
  },

  async loadFarmLayout(farmId) {
    const key = `dash_layout_${farmId}`;
    const saved = await AgriDB.Preferences.get(key);
    if (saved && Array.isArray(saved)) {
      this.currentConfig = saved;
    } else {
      this.currentConfig = JSON.parse(JSON.stringify(DEFAULT_WIDGET_CONFIG));
    }
    this.applyLayoutToDOM();
    this.renderCustomizerList();
  },

  async saveCurrentLayout() {
    const farmId = window.currentActiveFarm ? window.currentActiveFarm.id : "farm_default_1";
    const key = `dash_layout_${farmId}`;
    await AgriDB.Preferences.set(key, this.currentConfig);
    await AgriDB.Preferences.set("ui_theme", this.theme);
    await AgriDB.Preferences.set("ui_accent", this.accent);
    await AgriDB.Preferences.set("ui_density", this.density);

    this.applyLayoutToDOM();
    if (window.showToast) window.showToast("Dashboard customization saved successfully!", "success");
  },

  applyPreset(presetName) {
    const preset = PRESETS[presetName];
    if (!preset) return;
    this.currentConfig = preset.map(item => {
      const match = DEFAULT_WIDGET_CONFIG.find(w => w.id === item.id);
      return {
        id: item.id,
        name: match ? match.name : item.id,
        visible: item.visible,
        order: item.order
      };
    });
    this.renderCustomizerList();
    this.applyLayoutToDOM();
    if (window.showToast) window.showToast(`Applied preset: ${presetName.toUpperCase()}`, "info");
  },

  toggleWidget(widgetId, isChecked) {
    const item = this.currentConfig.find(w => w.id === widgetId);
    if (item) {
      item.visible = isChecked;
      this.applyLayoutToDOM();
    }
  },

  moveWidget(widgetId, direction) {
    const index = this.currentConfig.findIndex(w => w.id === widgetId);
    if (index < 0) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= this.currentConfig.length) return;

    // Swap
    const temp = this.currentConfig[index];
    this.currentConfig[index] = this.currentConfig[targetIndex];
    this.currentConfig[targetIndex] = temp;

    // Re-index order
    this.currentConfig.forEach((w, idx) => w.order = idx + 1);

    this.renderCustomizerList();
    this.applyLayoutToDOM();
  },

  applyLayoutToDOM() {
    const container = document.getElementById("dashboard-widgets-container");
    if (!container) return;

    // Sort widgets according to currentConfig order
    const sorted = [...this.currentConfig].sort((a, b) => a.order - b.order);

    sorted.forEach(w => {
      const el = document.getElementById(w.id);
      if (el) {
        if (w.visible) {
          el.classList.remove("hidden");
          container.appendChild(el); // Re-appends in order
        } else {
          el.classList.add("hidden");
        }
      }
    });
  },

  renderCustomizerList() {
    const list = document.getElementById("customizer-widget-items");
    if (!list) return;

    const sorted = [...this.currentConfig].sort((a, b) => a.order - b.order);

    list.innerHTML = sorted.map((w, idx) => `
      <div class="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <input type="checkbox" id="check-${w.id}" ${w.visible ? "checked" : ""} onchange="DashboardCustomizer.toggleWidget('${w.id}', this.checked)" class="w-4 h-4 rounded text-emerald-500 bg-slate-800 border-slate-700 cursor-pointer" />
          <label for="check-${w.id}" class="text-xs font-bold ${w.visible ? "text-white" : "text-slate-500 line-through"} cursor-pointer">${w.name}</label>
        </div>
        <div class="flex items-center gap-1">
          <button onclick="DashboardCustomizer.moveWidget('${w.id}', 'up')" ${idx === 0 ? "disabled" : ""} class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 text-xs">
            ▲
          </button>
          <button onclick="DashboardCustomizer.moveWidget('${w.id}', 'down')" ${idx === sorted.length - 1 ? "disabled" : ""} class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 text-xs">
            ▼
          </button>
        </div>
      </div>
    `).join("");
  },

  setTheme(theme) {
    this.theme = theme;
    this.applyTheme();
  },

  applyTheme() {
    const body = document.body;
    if (this.theme === "light") {
      body.classList.remove("bg-[#090d14]", "text-slate-100");
      body.classList.add("bg-slate-100", "text-slate-900", "theme-light");
    } else {
      body.classList.remove("bg-slate-100", "text-slate-900", "theme-light");
      body.classList.add("bg-[#090d14]", "text-slate-100");
    }
  },

  setDensity(density) {
    this.density = density;
    this.applyDensity();
  },

  applyDensity() {
    const container = document.getElementById("dashboard-widgets-container");
    if (!container) return;
    container.classList.remove("gap-2", "gap-4", "gap-6");
    if (this.density === "compact") container.classList.add("gap-2");
    else if (this.density === "spacious") container.classList.add("gap-6");
    else container.classList.add("gap-4");
  },

  resetDefaults() {
    if (confirm("Reset dashboard layout and preferences to system defaults?")) {
      this.currentConfig = JSON.parse(JSON.stringify(DEFAULT_WIDGET_CONFIG));
      this.theme = "dark";
      this.density = "comfortable";
      this.accent = "emerald";
      this.renderCustomizerList();
      this.applyLayoutToDOM();
      this.applyTheme();
      this.applyDensity();
      this.saveCurrentLayout();
    }
  }
};

window.DashboardCustomizer = DashboardCustomizer;
