/**
 * AgriAI Pro v4.5 - Multi-Farm Management System
 * Enables isolated multi-farm creation, editing, switching, and IndexedDB persistence.
 */

window.currentActiveFarm = null;

const FarmManager = {
  farms: [],

  async init() {
    try {
      this.farms = await AgriDB.Farms.getAllFarms();
      if (!this.farms || this.farms.length === 0) {
        // Seed default farm
        const defaultFarm = {
          id: "farm_default_1",
          name: "Green Horizon Agro Farm",
          location: "Karnal, Haryana, India",
          area: 12.5,
          areaUnit: "Acres",
          soilType: "Alluvial Loam",
          farmType: "Commercial Open Field",
          primaryCrops: ["wheat", "mustard", "chickpea"],
          plantingDate: "2026-10-15",
          irrigationMethod: "Automated Drip System",
          availableSensors: ["Soil Moisture (Capacitive)", "Soil pH Probe", "NPK Sensor", "Digital Rain Gauge", "Flow Meter"],
          hardwareConfig: { controller: "Raspberry Pi 4 + Arduino Uno/Mega", baudRate: 9600, connection: "USB Serial" },
          description: "High-yield commercial agronomy plot with automated sensor-actuator closed loop.",
          createdAt: Date.now(),
          updatedAt: Date.now()
        };
        await AgriDB.Farms.saveFarm(defaultFarm);
        this.farms = [defaultFarm];
      }

      // Check saved active farm ID
      const savedFarmId = await AgriDB.Preferences.get("activeFarmId");
      let active = this.farms.find(f => f.id === savedFarmId);
      if (!active) active = this.farms[0];
      
      await this.setActiveFarm(active.id, false);
      this.renderFarmDropdown();
      this.renderFarmList();
    } catch (e) {
      console.error("FarmManager init error:", e);
    }
  },

  async setActiveFarm(farmId, triggerUiUpdate = true) {
    const farm = this.farms.find(f => f.id === farmId);
    if (!farm) return;
    window.currentActiveFarm = farm;
    await AgriDB.Preferences.set("activeFarmId", farm.id);

    // Update UI headers
    const nameEl = document.getElementById("active-farm-name-display");
    const locEl = document.getElementById("active-farm-loc-display");
    const badgeEl = document.getElementById("active-farm-type-badge");
    if (nameEl) nameEl.textContent = farm.name;
    if (locEl) locEl.textContent = farm.location || "Location not configured";
    if (badgeEl) badgeEl.textContent = `${farm.area} ${farm.areaUnit} • ${farm.soilType}`;

    this.renderFarmDropdown();

    if (triggerUiUpdate) {
      if (window.showToast) window.showToast(`Switched to farm: ${farm.name}`, "info");
      
      // Update 3D Digital Twin if initialized
      if (window.FarmStudio && window.FarmStudio.loadFarmLayout) {
        window.FarmStudio.loadFarmLayout(farm.id);
      }
      // Update Crop Doctor history
      if (window.CropDoctor && window.CropDoctor.loadHistory) {
        window.CropDoctor.loadHistory();
      }
      // Update Dashboard customization layout
      if (window.DashboardCustomizer && window.DashboardCustomizer.loadFarmLayout) {
        window.DashboardCustomizer.loadFarmLayout(farm.id);
      }
      // Update Historical Analytics
      if (window.AgriAnalytics && window.AgriAnalytics.refresh) {
        window.AgriAnalytics.refresh();
      }
    }
  },

  renderFarmDropdown() {
    const select = document.getElementById("header-farm-select");
    const mobileSelect = document.getElementById("mobile-sidebar-farm-select");
    const html = this.farms.map(f => `
      <option value="${f.id}" ${window.currentActiveFarm && window.currentActiveFarm.id === f.id ? "selected" : ""}>
        🚜 ${f.name} (${f.area} ${f.areaUnit})
      </option>
    `).join("");

    if (select) {
      select.innerHTML = html;
      select.onchange = (e) => {
        this.setActiveFarm(e.target.value, true);
      };
    }
    if (mobileSelect) {
      mobileSelect.innerHTML = html;
      mobileSelect.onchange = (e) => {
        this.setActiveFarm(e.target.value, true);
      };
    }
  },

  renderFarmList() {
    const container = document.getElementById("farms-grid-container");
    if (!container) return;

    const pinIcon = window.AgriIcons ? window.AgriIcons.svg("pin", "w-3.5 h-3.5 text-[var(--ds-accent)]") : "";
    const editIcon = window.AgriIcons ? window.AgriIcons.svg("edit", "w-3.5 h-3.5") : "Edit";
    const trashIcon = window.AgriIcons ? window.AgriIcons.svg("trash", "w-3.5 h-3.5") : "Del";
    const farmIcon = window.AgriIcons ? window.AgriIcons.svg("farms", "w-6 h-6 text-[var(--ds-accent)]") : "";

    if (this.farms.length === 0) {
      container.innerHTML = `
        <div class="col-span-full os-empty-state">
          <div class="os-empty-icon mx-auto mb-3">${farmIcon}</div>
          <p class="font-bold text-sm">No farms configured yet.</p>
          <p class="text-xs text-[var(--ds-text-muted)] mt-1">Create a farm profile to bind zones, soil baselines, and hardware nodes.</p>
          <button type="button" onclick="FarmManager.openCreateModal()" class="lime-pill-btn px-4 py-2 text-xs mt-4">+ Create Farm Profile</button>
        </div>
      `;
      return;
    }

    container.innerHTML = this.farms.map(farm => {
      const isSelected = window.currentActiveFarm && window.currentActiveFarm.id === farm.id;
      return `
        <div class="group relative os-panel p-5 flex flex-col justify-between transition-all ${isSelected ? "ring-2 ring-[var(--ds-accent)] border-[var(--ds-accent)]" : ""}">
          <div>
            <div class="flex items-start justify-between gap-3 mb-3">
              <div>
                <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${isSelected ? "bg-[var(--ds-accent-soft)] text-[var(--ds-accent)] border border-[var(--ds-accent)]" : "bg-[var(--ds-bg-subtle)] text-[var(--ds-text-muted)]"}">
                  ${isSelected ? "Active Farm" : farm.farmType || "Standard"}
                </span>
                <h3 class="text-lg font-bold mt-1.5 group-hover:text-[var(--ds-accent)] transition-colors">${farm.name}</h3>
                <p class="text-xs text-[var(--ds-text-muted)] flex items-center gap-1 mt-0.5">
                  ${pinIcon} <span>${farm.location || "Unspecified location"}</span>
                </p>
              </div>
              <div class="flex items-center gap-1">
                <button type="button" onclick="FarmManager.openEditModal('${farm.id}')" class="p-2 rounded-xl border border-[var(--ds-border)] hover:border-[var(--ds-border-strong)]" title="Edit Farm Profile" aria-label="Edit Farm Profile">
                  ${editIcon}
                </button>
                <button type="button" onclick="FarmManager.deleteFarmPrompt('${farm.id}')" class="p-2 rounded-xl border border-[var(--ds-border)] hover:border-rose-500/60 hover:text-rose-500" title="Delete Farm" aria-label="Delete Farm">
                  ${trashIcon}
                </button>
              </div>
            </div>

            <p class="text-xs text-[var(--ds-text-muted)] mb-4 line-clamp-2">${farm.description || "No description provided."}</p>

            <div class="grid grid-cols-2 gap-2 text-[11px] mb-4 os-subcard p-3">
              <div>
                <span class="text-[var(--ds-text-muted)] block">Total Area</span>
                <span class="font-bold font-mono">${farm.area} ${farm.areaUnit}</span>
              </div>
              <div>
                <span class="text-[var(--ds-text-muted)] block">Soil Type</span>
                <span class="font-bold text-[var(--ds-accent)]">${farm.soilType || "--"}</span>
              </div>
              <div>
                <span class="text-[var(--ds-text-muted)] block">Irrigation</span>
                <span class="font-bold">${farm.irrigationMethod || "--"}</span>
              </div>
              <div>
                <span class="text-[var(--ds-text-muted)] block">Controller</span>
                <span class="font-bold font-mono">${farm.hardwareConfig ? farm.hardwareConfig.controller : "Virtual"}</span>
              </div>
            </div>

            <div class="mb-4">
              <span class="text-[10px] text-[var(--ds-text-muted)] font-bold uppercase tracking-wider block mb-1.5">Primary Crops</span>
              <div class="flex flex-wrap gap-1.5">
                ${(farm.primaryCrops || []).map(c => `
                  <span class="px-2 py-0.5 rounded-full bg-[var(--ds-accent-soft)] text-[10px] text-[var(--ds-accent)] font-semibold">${c}</span>
                `).join("") || "<span class='text-[10px] text-[var(--ds-text-muted)]'>None listed</span>"}
              </div>
            </div>
          </div>

          <div class="pt-3 border-t border-[var(--ds-border)] flex items-center justify-between gap-2">
            ${isSelected ? `
              <span class="text-xs font-bold text-[var(--ds-accent)] flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-[var(--ds-accent)] animate-pulse"></span> Live Workspace Bound
              </span>
            ` : `
              <button type="button" onclick="FarmManager.setActiveFarm('${farm.id}', true)" class="os-btn-secondary w-full text-xs">
                Switch to this Farm
              </button>
            `}
          </div>
        </div>
      `;
    }).join("");
  },

  openCreateModal() {
    const modal = document.getElementById("farm-modal");
    const form = document.getElementById("farm-form");
    if (!modal || !form) return;
    form.reset();
    document.getElementById("farm-modal-id").value = "";
    document.getElementById("farm-modal-title").textContent = "Create New Farm";
    modal.classList.remove("hidden");
  },

  openEditModal(farmId) {
    const farm = this.farms.find(f => f.id === farmId);
    if (!farm) return;
    const modal = document.getElementById("farm-modal");
    if (!modal) return;

    document.getElementById("farm-modal-id").value = farm.id;
    document.getElementById("farm-modal-title").textContent = "Edit Farm Profile";
    document.getElementById("farm-name-input").value = farm.name || "";
    document.getElementById("farm-loc-input").value = farm.location || "";
    document.getElementById("farm-area-input").value = farm.area || 1;
    document.getElementById("farm-unit-input").value = farm.areaUnit || "Acres";
    document.getElementById("farm-soil-input").value = farm.soilType || "Alluvial Loam";
    document.getElementById("farm-type-input").value = farm.farmType || "Commercial Open Field";
    document.getElementById("farm-irrigation-input").value = farm.irrigationMethod || "Automated Drip System";
    document.getElementById("farm-desc-input").value = farm.description || "";
    document.getElementById("farm-crops-input").value = (farm.primaryCrops || []).join(", ");

    modal.classList.remove("hidden");
  },

  closeModal() {
    const modal = document.getElementById("farm-modal");
    if (modal) modal.classList.add("hidden");
  },

  async handleFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById("farm-modal-id").value || `farm_${Date.now()}`;
    const name = document.getElementById("farm-name-input").value.trim() || "Untitled Farm";
    const location = document.getElementById("farm-loc-input").value.trim();
    const area = parseFloat(document.getElementById("farm-area-input").value) || 1;
    const areaUnit = document.getElementById("farm-unit-input").value;
    const soilType = document.getElementById("farm-soil-input").value;
    const farmType = document.getElementById("farm-type-input").value;
    const irrigationMethod = document.getElementById("farm-irrigation-input").value;
    const description = document.getElementById("farm-desc-input").value.trim();
    const cropsRaw = document.getElementById("farm-crops-input").value;
    const primaryCrops = cropsRaw.split(",").map(c => c.trim()).filter(Boolean);

    const farmData = {
      id,
      name,
      location,
      area,
      areaUnit,
      soilType,
      farmType,
      irrigationMethod,
      description,
      primaryCrops,
      updatedAt: Date.now()
    };

    const existingIndex = this.farms.findIndex(f => f.id === id);
    if (existingIndex >= 0) {
      farmData.createdAt = this.farms[existingIndex].createdAt;
      this.farms[existingIndex] = { ...this.farms[existingIndex], ...farmData };
    } else {
      farmData.createdAt = Date.now();
      this.farms.push(farmData);
    }

    await AgriDB.Farms.saveFarm(farmData);
    this.closeModal();
    this.renderFarmDropdown();
    this.renderFarmList();

    if (!window.currentActiveFarm || window.currentActiveFarm.id === id) {
      await this.setActiveFarm(id, true);
    }
    if (window.showToast) window.showToast(`Saved farm: ${name}`, "success");
  },

  async deleteFarmPrompt(farmId) {
    const farm = this.farms.find(f => f.id === farmId);
    if (!farm) return;
    if (this.farms.length <= 1) {
      alert("At least one farm profile must be maintained in AgriAI Pro.");
      return;
    }
    if (confirm(`Are you sure you want to delete farm "${farm.name}"?\nAll associated 3D models, sensor history, and records will be permanently removed.`)) {
      await AgriDB.Farms.deleteFarm(farmId);
      this.farms = this.farms.filter(f => f.id !== farmId);
      if (window.currentActiveFarm && window.currentActiveFarm.id === farmId) {
        await this.setActiveFarm(this.farms[0].id, true);
      }
      this.renderFarmDropdown();
      this.renderFarmList();
      if (window.showToast) window.showToast(`Deleted farm: ${farm.name}`, "info");
    }
  }
};

window.FarmManager = FarmManager;
