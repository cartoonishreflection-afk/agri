/**
 * AgriAI Pro v4.5 - Crop Growth Tracker
 * Lifecycle stage progression, days-to-harvest countdown,
 * stage-specific agronomic targets, and field notes.
 */

const GrowthTracker = {
  currentCrop: null,
  plantingDate: "2026-10-15",
  currentStageIndex: 1, // 0: Germination, 1: Vegetative, 2: Flowering, 3: Ripening, 4: Harvest

  stages: [
    { name: "Germination & Emergence", pct: 15, waterReq: "Moderate", nRatio: "Low", desc: "Seed imbibition, radicle emergence and primary leaf unfurling." },
    { name: "Vegetative Canopy Development", pct: 45, waterReq: "High", nRatio: "High", desc: "Rapid stem elongation, tiller formation, and maximum nitrogen assimilation." },
    { name: "Flowering & Anthesis", pct: 75, waterReq: "Critical High", nRatio: "Moderate", desc: "Pollination window; drought stress during this stage drastically reduces yield." },
    { name: "Grain Fill / Maturation", pct: 90, waterReq: "Moderate", nRatio: "Low (High K)", desc: "Starch synthesis and translocation from leaves to reproductive organs." },
    { name: "Harvest Readiness", pct: 100, waterReq: "Dry-Down", nRatio: "None", desc: "Physiological maturity reached. Cease irrigation for clean field harvest." }
  ],

  init() {
    this.syncActiveCrop();
    this.renderTrackerUI();
  },

  syncActiveCrop() {
    if (typeof appState !== "undefined" && appState.cropProfile) {
      this.currentCrop = appState.cropProfile;
    } else if (typeof ALL_CROPS !== "undefined" && ALL_CROPS.length > 0) {
      this.currentCrop = ALL_CROPS[0];
    }
  },

  calculateDays() {
    const plant = new Date(this.plantingDate);
    const now = new Date();
    const elapsedDays = Math.max(0, Math.floor((now - plant) / (1000 * 60 * 60 * 24)));
    const totalDays = this.currentCrop ? (this.currentCrop.daysToHarvest || 110) : 110;
    const remainingDays = Math.max(0, totalDays - elapsedDays);
    const progressPct = Math.min(100, Math.round((elapsedDays / totalDays) * 100));

    // Auto calculate stage
    let stageIdx = 0;
    if (progressPct >= 95) stageIdx = 4;
    else if (progressPct >= 75) stageIdx = 3;
    else if (progressPct >= 50) stageIdx = 2;
    else if (progressPct >= 15) stageIdx = 1;

    return { elapsedDays, totalDays, remainingDays, progressPct, stageIdx };
  },

  renderTrackerUI() {
    const container = document.getElementById("growth-tracker-view-container");
    if (!container) return;

    this.syncActiveCrop();
    const { elapsedDays, totalDays, remainingDays, progressPct, stageIdx } = this.calculateDays();
    const curStage = this.stages[stageIdx] || this.stages[1];
    const crop = this.currentCrop;

    container.innerHTML = `
      <div class="space-y-6">
        <div class="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-emerald-950/70 border border-emerald-800/40 flex flex-wrap items-center justify-between gap-6">
          <div>
            <div class="flex items-center gap-2 mb-2">
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px] uppercase">
                ${crop ? crop.categoryName : "Field Crop"}
              </span>
              <span class="text-xs text-slate-400">Botanical: ${crop ? crop.scientific : "--"}</span>
            </div>
            <h2 class="text-2xl font-bold text-white flex items-center gap-2">
              <span>🌱</span> ${crop ? crop.name : "Crop Growth Monitor"}
            </h2>
            <p class="text-xs text-slate-300 mt-1">Planted: ${this.plantingDate} • Elapsed: ${elapsedDays} days</p>
          </div>

          <div class="flex items-center gap-4">
            <div class="text-right">
              <span class="text-3xl font-extrabold text-emerald-400">${remainingDays}</span>
              <span class="block text-[10px] text-slate-400 uppercase tracking-wider font-bold">Days to Harvest</span>
            </div>
            <div class="w-16 h-16 rounded-full border-4 border-emerald-500/30 flex items-center justify-center font-black text-white text-base">
              ${progressPct}%
            </div>
          </div>
        </div>

        <!-- Progress Timeline Bar -->
        <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div class="flex justify-between text-xs">
            <span class="font-bold text-emerald-400">Current Phase: ${curStage.name}</span>
            <span class="text-slate-400">${elapsedDays} of ${totalDays} Days (${progressPct}%)</span>
          </div>

          <div class="w-full bg-slate-950 h-3.5 rounded-full overflow-hidden p-0.5 border border-slate-800">
            <div class="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full rounded-full transition-all duration-500" style="width: ${progressPct}%"></div>
          </div>

          <div class="grid grid-cols-5 gap-2 pt-2 text-[10px] text-slate-400 text-center">
            ${this.stages.map((st, idx) => `
              <div class="flex flex-col items-center ${idx === stageIdx ? "text-emerald-400 font-bold" : ""}">
                <span class="w-3 h-3 rounded-full mb-1 ${idx <= stageIdx ? "bg-emerald-400" : "bg-slate-800"}"></span>
                <span>${st.name.split(' ')[0]}</span>
              </div>
            `).join("")}
          </div>
        </div>

        <!-- Stage Target Breakdown -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <span class="text-slate-400 text-xs block">Stage Water Requirement</span>
            <strong class="text-lg text-cyan-300 block mt-1">${curStage.waterReq}</strong>
            <p class="text-[11px] text-slate-400 mt-1">${curStage.desc}</p>
          </div>
          <div class="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <span class="text-slate-400 text-xs block">Optimal Macronutrient Ratio</span>
            <strong class="text-lg text-amber-300 block mt-1">${curStage.nRatio}</strong>
            <p class="text-[11px] text-slate-400 mt-1">Calibrated to avoid vegetative overgrowth or burn.</p>
          </div>
          <div class="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <span class="text-slate-400 text-xs block">Harvest Window Estimate</span>
            <strong class="text-lg text-emerald-400 block mt-1">
              ${new Date(new Date(this.plantingDate).getTime() + totalDays * 86400000).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
            </strong>
            <p class="text-[11px] text-slate-400 mt-1">Standard physiological maturation window.</p>
          </div>
        </div>
      </div>
    `;
  }
};

window.GrowthTracker = GrowthTracker;
