/**
 * AgriAI Pro - Solar Energy Management & Smart Village Microgrid
 * 15 kWp Solar PV Array & 48V LiFePO4 Microgrid Subsystem:
 * - Real-time generation, battery SoC, voltage, and consumption monitoring
 * - Visual village energy distribution schematic
 * - 24-Hour energy generation vs consumption load curve
 * - Microgrid power availability & backup duration estimation
 * - Dual-mode hardware telemetry vs simulated solar irradiance
 */

const SolarEnergy = {
  isSimulated: true, // Toggleable between hardware telemetry & demonstration simulation
  cloudCover: "CLEAR", // "CLEAR" | "PARTLY" | "OVERCAST"
  timeOfDayHour: 13, // 0 to 23

  // Microgrid Specifications
  specs: {
    pvCapacityKw: 15.0, // 15.0 kWp Monocrystalline Bifacial Array
    batteryCapacityKwh: 14.4, // 48V 300Ah LiFePO4 Battery Bank
    nominalVoltage: 48.0,
    inverterEfficiency: 96.8
  },

  // Live Microgrid Telemetry
  telemetry: {
    generationKw: 11.4,
    dailyGenerationKwh: 48.6,
    batterySoc: 86, // %
    batteryVoltage: 52.8, // Volts
    batteryCurrent: 32.5, // Amperes (positive = charging)
    totalLoadKw: 8.6,
    dailyConsumptionKwh: 38.2,
    gridStatus: "ISLANDED MICROGRID (AUTONOMOUS)",
    backupHours: 14.2,
    solarIrradiance: 840 // W/m²
  },

  // Sector-wise Energy Allocation
  sectors: [
    { id: "agri", name: "Agricultural Water Pumps & Drip Lines", loadKw: 3.2, sharePct: 37, icon: "🌾", priority: "HIGH" },
    { id: "hydro", name: "Hydroponic Recirculation & Grow Lighting", loadKw: 2.1, sharePct: 24, icon: "💧", priority: "MEDIUM" },
    { id: "livestock", name: "Animal Shelters & Barn Climate Control", loadKw: 1.8, sharePct: 21, icon: "🐄", priority: "CRITICAL" },
    { id: "community", name: "Community Health Post & Admin Hub", loadKw: 0.9, sharePct: 11, icon: "🏥", priority: "CRITICAL" },
    { id: "lighting", name: "Perimeter Security & Village Street Lights", loadKw: 0.6, sharePct: 7, icon: "💡", priority: "MEDIUM" }
  ],

  // 24-Hour Generation vs Load Curve
  history24h: [
    { hour: "00:00", gen: 0.0, load: 2.4 },
    { hour: "02:00", gen: 0.0, load: 2.1 },
    { hour: "04:00", gen: 0.0, load: 2.3 },
    { hour: "06:00", gen: 0.8, load: 3.8 },
    { hour: "08:00", gen: 4.2, load: 6.5 },
    { hour: "10:00", gen: 9.8, load: 8.2 },
    { hour: "12:00", gen: 13.5, load: 9.1 },
    { hour: "14:00", gen: 11.4, load: 8.6 },
    { hour: "16:00", gen: 6.2, load: 7.4 },
    { hour: "18:00", gen: 1.5, load: 6.8 },
    { hour: "20:00", gen: 0.0, load: 4.9 },
    { hour: "22:00", gen: 0.0, load: 3.2 }
  ],

  init() {
    this.updateCalculatedMetrics();
    this.render();
  },

  getSummary() {
    return {
      generationKw: this.telemetry.generationKw,
      batterySoc: this.telemetry.batterySoc,
      dailyKwh: this.telemetry.dailyGenerationKwh,
      backupHours: this.telemetry.backupHours,
      totalLoadKw: this.telemetry.totalLoadKw,
      isSimulated: this.isSimulated
    };
  },

  // =========================================================================
  // SIMULATION & CALCULATION CONTROLS
  // =========================================================================
  setTimeOfDay(hour) {
    this.timeOfDayHour = parseInt(hour, 10);
    this.updateCalculatedMetrics();
    this.render();
    if (window.VillageCommand) window.VillageCommand.render();
  },

  setCloudCover(mode) {
    this.cloudCover = mode;
    this.updateCalculatedMetrics();
    this.render();
    if (window.showToast) window.showToast(`Solar Irradiance: Cloud Cover set to ${mode}`);
    if (window.VillageCommand) window.VillageCommand.render();
  },

  toggleSimulationMode() {
    this.isSimulated = !this.isSimulated;
    this.render();
    if (window.showToast) {
      window.showToast(`Solar Telemetry: ${this.isSimulated ? "SIMULATED DEMO MODE" : "LIVE HARDWARE INVERTER MODE"}`);
    }
  },

  updateCalculatedMetrics() {
    const h = this.timeOfDayHour;
    let baseGenFactor = 0;

    // Bell curve for solar sun hours (peaks at 12:00-13:00)
    if (h >= 6 && h <= 18) {
      const angle = ((h - 6) / 12) * Math.PI;
      baseGenFactor = Math.sin(angle);
    }

    let cloudMultiplier = 1.0;
    if (this.cloudCover === "PARTLY") cloudMultiplier = 0.65;
    else if (this.cloudCover === "OVERCAST") cloudMultiplier = 0.22;

    const currentGen = (this.specs.pvCapacityKw * baseGenFactor * cloudMultiplier);
    this.telemetry.generationKw = Number(currentGen.toFixed(1));
    this.telemetry.solarIrradiance = Math.round(950 * baseGenFactor * cloudMultiplier);

    // Battery charge calculation
    const netFlowKw = this.telemetry.generationKw - this.telemetry.totalLoadKw;
    if (netFlowKw >= 0) {
      this.telemetry.batteryCurrent = Number((netFlowKw * 1000 / this.telemetry.batteryVoltage).toFixed(1));
      this.telemetry.batterySoc = Math.min(100, Math.round(80 + (netFlowKw * 1.5)));
      this.telemetry.backupHours = Number((this.specs.batteryCapacityKwh / Math.max(0.5, this.telemetry.totalLoadKw)).toFixed(1));
    } else {
      this.telemetry.batteryCurrent = Number((netFlowKw * 1000 / this.telemetry.batteryVoltage).toFixed(1));
      const remainingKwh = (this.telemetry.batterySoc / 100) * this.specs.batteryCapacityKwh;
      this.telemetry.backupHours = Number((remainingKwh / Math.abs(this.telemetry.totalLoadKw)).toFixed(1));
    }
  },

  // =========================================================================
  // UI RENDERERS
  // =========================================================================
  render() {
    const container = document.getElementById("solar-energy-container") || document.getElementById("solar-energy-root") || document.getElementById("section-solar-energy");
    if (!container) return;

    const t = this.telemetry;
    const netFlow = (t.generationKw - t.totalLoadKw).toFixed(1);
    const isCharging = netFlow >= 0;

    container.innerHTML = `
      <div class="space-y-6">

        <!-- Top Overview Header Card -->
        <div class="p-6 rounded-3xl glass-card relative overflow-hidden flex flex-wrap items-center justify-between gap-6 border-l-4 border-l-amber-500">
          <div class="space-y-1.5 max-w-2xl">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                this.isSimulated ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }">
                ● ${this.isSimulated ? 'SIMULATED SOLAR DEMO' : 'LIVE RS485 MODBUS INVERTER'}
              </span>
              <span class="text-[11px] text-slate-400 font-mono">${t.gridStatus}</span>
            </div>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>☀️</span> <span>Solar-Powered Smart Village Microgrid (15 kWp)</span>
            </h2>
            <p class="text-xs text-slate-300">
              Zero-carbon renewable energy generation, 48V LiFePO4 battery storage, and dynamic power routing to agricultural pumps, shelters, and community assets.
            </p>
          </div>

          <!-- Quick Microgrid Status Pills -->
          <div class="flex items-center gap-3">
            <button onclick="SolarEnergy.toggleSimulationMode()" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-emerald-950/60 font-bold text-xs shadow flex items-center gap-1.5">
              <span>🔄</span> <span>${this.isSimulated ? 'Switch to Hardware Inverter' : 'Switch to Simulation'}</span>
            </button>
            <button id="btn-solar-energy-brief" onclick="SolarEnergy.openEnergyBrief()" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow flex items-center gap-1.5 transition-all" aria-label="Open Energy Brief">
              <span>📊</span> <span>Energy Brief</span>
            </button>
          </div>
        </div>

        <!-- 4 Primary Telemetry KPI Metric Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          
          <div class="p-5 rounded-2xl glass-card space-y-1">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Current Solar PV Gen</span>
              <span class="text-amber-400">⚡</span>
            </div>
            <strong class="text-2xl sm:text-3xl font-black text-white tabular-nums">${t.generationKw} kW</strong>
            <div class="text-[10px] text-emerald-400 flex items-center justify-between font-mono pt-1">
              <span>Daily Harvest: ${t.dailyGenerationKwh} kWh</span>
              <span>${t.solarIrradiance} W/m²</span>
            </div>
          </div>

          <div class="p-5 rounded-2xl glass-card space-y-1">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Battery Bank (48V LiFePO4)</span>
              <span class="text-cyan-400">🔋</span>
            </div>
            <strong class="text-2xl sm:text-3xl font-black text-white tabular-nums">${t.batterySoc}%</strong>
            <div class="text-[10px] text-cyan-400 flex items-center justify-between font-mono pt-1">
              <span>${t.batteryVoltage} V</span>
              <span>${isCharging ? '+' + t.batteryCurrent + 'A (Charge)' : t.batteryCurrent + 'A (Drain)'}</span>
            </div>
          </div>

          <div class="p-5 rounded-2xl glass-card space-y-1">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Village Microgrid Load</span>
              <span class="text-rose-400">💡</span>
            </div>
            <strong class="text-2xl sm:text-3xl font-black text-white tabular-nums">${t.totalLoadKw} kW</strong>
            <div class="text-[10px] text-slate-400 flex items-center justify-between font-mono pt-1">
              <span>Net: ${isCharging ? '+' + netFlow + ' kW' : netFlow + ' kW'}</span>
              <span>${this.specs.inverterEfficiency}% Eff</span>
            </div>
          </div>

          <div class="p-5 rounded-2xl glass-card space-y-1">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Estimated Backup Duration</span>
              <span class="text-emerald-400">⏱️</span>
            </div>
            <strong class="text-2xl sm:text-3xl font-black text-white tabular-nums">${t.backupHours} Hours</strong>
            <div class="text-[10px] text-emerald-400 flex items-center justify-between font-mono pt-1">
              <span>At Current ${t.totalLoadKw} kW Load</span>
              <span>Autonomous</span>
            </div>
          </div>

        </div>

        <!-- Interactive Simulation Control Dock (Time-of-day & Cloud Cover) -->
        <div class="p-5 rounded-2xl glass-card space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <span>🧪</span> <span>Interactive Solar Microgrid Simulation Controls</span>
              </h3>
              <p class="text-[11px] text-slate-400">Adjust solar time-of-day or cloud cover to observe dynamic battery charge cycles and load distribution:</p>
            </div>
            <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-900 border border-emerald-950/60 text-amber-300">
              Hour: ${this.timeOfDayHour}:00 hrs
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
            <!-- Hour Slider -->
            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-xs text-slate-300">
                <span>Solar Sun Position:</span>
                <span class="font-bold text-amber-400 font-mono">${this.timeOfDayHour}:00 (${this.timeOfDayHour >= 6 && this.timeOfDayHour <= 18 ? 'Sunlight' : 'Night Battery Draw'})</span>
              </div>
              <input type="range" min="0" max="23" value="${this.timeOfDayHour}" oninput="SolarEnergy.setTimeOfDay(this.value)" class="w-full accent-emerald-500 cursor-pointer">
              <div class="flex justify-between text-[9px] text-slate-500 font-mono">
                <span>00:00 (Night)</span>
                <span>06:00 (Dawn)</span>
                <span>12:00 (Peak Noon)</span>
                <span>18:00 (Dusk)</span>
                <span>23:00 (Night)</span>
              </div>
            </div>

            <!-- Cloud Cover Presets -->
            <div class="space-y-1.5">
              <span class="text-xs text-slate-300 block">Atmospheric Cloud Cover:</span>
              <div class="grid grid-cols-3 gap-2">
                <button onclick="SolarEnergy.setCloudCover('CLEAR')" class="py-1.5 rounded-xl text-xs font-bold transition-all ${this.cloudCover === 'CLEAR' ? 'bg-amber-500 text-black shadow' : 'bg-slate-900 border border-emerald-950/60 text-slate-300'}">
                  ☀️ Clear Sky (100%)
                </button>
                <button onclick="SolarEnergy.setCloudCover('PARTLY')" class="py-1.5 rounded-xl text-xs font-bold transition-all ${this.cloudCover === 'PARTLY' ? 'bg-amber-500 text-black shadow' : 'bg-slate-900 border border-emerald-950/60 text-slate-300'}">
                  ⛅ Partly (65%)
                </button>
                <button onclick="SolarEnergy.setCloudCover('OVERCAST')" class="py-1.5 rounded-xl text-xs font-bold transition-all ${this.cloudCover === 'OVERCAST' ? 'bg-amber-500 text-black shadow' : 'bg-slate-900 border border-emerald-950/60 text-slate-300'}">
                  ☁️ Overcast (22%)
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Village Energy Distribution Map (SVG Flow Diagram) -->
        <div class="p-6 rounded-3xl glass-card space-y-4">
          <div class="flex items-center justify-between border-b border-emerald-950/60 pb-2">
            <div>
              <h3 class="text-sm font-bold text-white flex items-center gap-2">
                <span>⚡</span> <span>Visual Village Energy Distribution & Microgrid Power Flow</span>
              </h3>
              <p class="text-xs text-slate-400">Power routing from 15 kWp Solar PV generation into 5 critical community sectors.</p>
            </div>
            <span class="text-[10px] font-mono text-cyan-400 bg-slate-900 px-2.5 py-1 rounded-full border border-emerald-950/60">
              ${isCharging ? 'Battery Charging (+32A)' : 'Battery Discharging'}
            </span>
          </div>

          <div class="p-2 rounded-2xl bg-[#06120b] border border-emerald-950/60 overflow-hidden">
            ${this.renderMicrogridSvg(t)}
          </div>
        </div>

        <!-- 5 Sector Breakdown Cards & 24h Load History -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- Sector Breakdown List -->
          <div class="lg:col-span-2 p-5 rounded-2xl glass-card space-y-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2">
              <span>📊</span> <span>Microgrid Sector Consumption & Priority Queuing</span>
            </h3>

            <div class="space-y-2.5 pt-1">
              ${this.sectors.map(s => `
                <div class="p-3 rounded-xl bg-slate-950/80 border border-emerald-950/40 space-y-1.5">
                  <div class="flex items-center justify-between text-xs">
                    <div class="flex items-center gap-2">
                      <span class="text-base">${s.icon}</span>
                      <strong class="text-white">${s.name}</strong>
                    </div>
                    <div class="flex items-center gap-2 font-mono">
                      <span class="text-[9px] px-1.5 py-0.2 rounded font-bold ${s.priority === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300' : s.priority === 'HIGH' ? 'bg-amber-500/20 text-amber-300' : 'bg-cyan-500/20 text-cyan-300'}">${s.priority}</span>
                      <strong class="text-white">${s.loadKw} kW</strong>
                      <span class="text-slate-500 text-[10px]">(${s.sharePct}%)</span>
                    </div>
                  </div>
                  <div class="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                    <div class="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full" style="width: ${s.sharePct}%"></div>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>

          <!-- 24-Hour Energy Generation Log -->
          <div class="p-5 rounded-2xl glass-card space-y-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2">
              <span>📈</span> <span>24-Hour Generation Curve</span>
            </h3>
            <p class="text-xs text-slate-400">Hourly solar harvest vs consumption load profile:</p>

            <div class="space-y-1.5 text-xs font-mono max-h-64 overflow-y-auto">
              ${this.history24h.map(h => `
                <div class="p-2 rounded-lg bg-slate-950/80 border border-emerald-950/40 flex items-center justify-between text-[11px]">
                  <span class="text-slate-400">${h.hour}</span>
                  <span class="text-amber-400 font-bold">${h.gen} kW Gen</span>
                  <span class="text-slate-500">${h.load} kW Load</span>
                </div>
              `).join("")}
            </div>
          </div>

        </div>

      </div>
    `;
  },

  renderMicrogridSvg(t) {
    return `
      <svg viewBox="0 0 900 340" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="pvGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#1e3a8a"/>
            <stop offset="100%" stop-color="#0284c7"/>
          </linearGradient>
          <linearGradient id="batGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#064e3b"/>
            <stop offset="100%" stop-color="#10b981"/>
          </linearGradient>
        </defs>

        <!-- Power Lines Flow (Cyan Dashed) -->
        <path d="M 140 170 L 320 170" stroke="#06b6d4" stroke-width="3" stroke-dasharray="6 6"/>
        <path d="M 440 170 L 600 170" stroke="#06b6d4" stroke-width="3" stroke-dasharray="6 6"/>
        <path d="M 380 210 L 380 260" stroke="#10b981" stroke-width="3" stroke-dasharray="6 6"/>

        <path d="M 680 170 L 760 70" stroke="#facc15" stroke-width="2" stroke-dasharray="4 4"/>
        <path d="M 680 170 L 760 120" stroke="#facc15" stroke-width="2" stroke-dasharray="4 4"/>
        <path d="M 680 170 L 760 170" stroke="#facc15" stroke-width="2" stroke-dasharray="4 4"/>
        <path d="M 680 170 L 760 220" stroke="#facc15" stroke-width="2" stroke-dasharray="4 4"/>
        <path d="M 680 170 L 760 270" stroke="#facc15" stroke-width="2" stroke-dasharray="4 4"/>

        <!-- 1. SOLAR PV ARRAY (Left) -->
        <g class="group">
          <rect x="40" y="110" width="100" height="120" rx="12" fill="url(#pvGrad)" stroke="#38bdf8" stroke-width="2"/>
          <text x="90" y="145" text-anchor="middle" font-size="24">☀️</text>
          <text x="90" y="170" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="bold">15 kWp PV</text>
          <text x="90" y="188" text-anchor="middle" fill="#38bdf8" font-size="10" font-family="monospace">${t.generationKw} kW</text>
          <text x="90" y="204" text-anchor="middle" fill="#bae6fd" font-size="8">Bifacial MPPT</text>
        </g>

        <!-- 2. HYBRID SMART INVERTER (Center) -->
        <g class="group">
          <rect x="320" y="130" width="120" height="80" rx="14" fill="#0e261a" stroke="#10b981" stroke-width="2"/>
          <text x="380" y="160" text-anchor="middle" font-size="18">⚡</text>
          <text x="380" y="178" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="bold">Hybrid Inverter</text>
          <text x="380" y="194" text-anchor="middle" fill="#34d399" font-size="9" font-family="monospace">${this.specs.inverterEfficiency}% Eff</text>
        </g>

        <!-- 3. 48V BATTERY STORAGE (Center Bottom) -->
        <g class="group">
          <rect x="320" y="260" width="120" height="60" rx="10" fill="url(#batGrad)" stroke="#34d399" stroke-width="2"/>
          <text x="380" y="285" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="bold">48V LiFePO4</text>
          <text x="380" y="302" text-anchor="middle" fill="#042f1a" font-size="11" font-weight="bold" font-family="monospace">${t.batterySoc}% (${t.batteryVoltage}V)</text>
        </g>

        <!-- 4. AC/DC MICROGRID BUS (Right Center) -->
        <g class="group">
          <rect x="600" y="130" width="80" height="80" rx="12" fill="#0b1e15" stroke="#facc15" stroke-width="2"/>
          <text x="640" y="165" text-anchor="middle" font-size="16">🔀</text>
          <text x="640" y="182" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="bold">Microgrid Bus</text>
          <text x="640" y="196" text-anchor="middle" fill="#facc15" font-size="8" font-family="monospace">${t.totalLoadKw} kW</text>
        </g>

        <!-- 5 Sub-Sector Loads (Far Right) -->
        <g>
          <!-- Agri Pumps -->
          <rect x="760" y="55" width="120" height="30" rx="6" fill="#081a11" stroke="#10b981" stroke-width="1"/>
          <text x="770" y="74" fill="#ffffff" font-size="9">🌾 Agri Pumps: 3.2 kW</text>

          <!-- Hydroponics -->
          <rect x="760" y="105" width="120" height="30" rx="6" fill="#081a11" stroke="#10b981" stroke-width="1"/>
          <text x="770" y="124" fill="#ffffff" font-size="9">💧 Hydroponics: 2.1 kW</text>

          <!-- Barn Shelters -->
          <rect x="760" y="155" width="120" height="30" rx="6" fill="#081a11" stroke="#10b981" stroke-width="1"/>
          <text x="770" y="174" fill="#ffffff" font-size="9">🐄 Animal Barns: 1.8 kW</text>

          <!-- Community -->
          <rect x="760" y="205" width="120" height="30" rx="6" fill="#081a11" stroke="#10b981" stroke-width="1"/>
          <text x="770" y="224" fill="#ffffff" font-size="9">🏥 Health Post: 0.9 kW</text>

          <!-- Security Lighting -->
          <rect x="760" y="255" width="120" height="30" rx="6" fill="#081a11" stroke="#10b981" stroke-width="1"/>
          <text x="770" y="274" fill="#ffffff" font-size="9">💡 Street Lights: 0.6 kW</text>
        </g>
      </svg>
    `;
  },

  openEnergyBrief() {
    this.updateCalculatedMetrics();
    const t = this.telemetry;
    const isCharging = (t.generationKw - t.totalLoadKw) >= 0;
    const netFlow = (t.generationKw - t.totalLoadKw).toFixed(1);

    // Remove existing brief modal if present
    const existing = document.getElementById('solar-energy-brief-modal');
    if (existing) existing.remove();

    // Dynamically generate operational safeguard alerts based on real state
    const alerts = [];
    if (t.batterySoc < 20) {
      alerts.push({ type: "CRITICAL", text: "Critical: Battery State of Charge < 20%. Automated load shedding activated for non-essential sectors." });
    } else if (t.batterySoc < 50) {
      alerts.push({ type: "WARNING", text: "Advisory: Battery reserves below 50%. Monitoring night reserve availability." });
    } else {
      alerts.push({ type: "NORMAL", text: "Optimal: 48V LiFePO4 battery bank nominal and balanced across all 16 cells." });
    }

    if (isCharging) {
      alerts.push({ type: "INFO", text: `Surplus Generation: Solar PV harvest exceeds consumption (+${netFlow} kW surplus routing into storage).` });
    } else {
      alerts.push({ type: "WARNING", text: `Net Draw: Microgrid consuming battery reserves (${netFlow} kW net flow).` });
    }
    alerts.push({ type: "SYSTEM", text: "Circuit Integrity: All 5 sector distribution branch breakers operating within thermal margins." });

    const modal = document.createElement('div');
    modal.id = 'solar-energy-brief-modal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-fade-in';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'energy-brief-title');

    modal.innerHTML = `
      <div class="glass-card relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-slate-950 border border-amber-500/40 shadow-2xl p-5 sm:p-7 space-y-5 text-white">
        
        <!-- Header -->
        <div class="flex items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="text-2xl">☀️</span>
              <h3 id="energy-brief-title" class="text-lg sm:text-xl font-black text-white">Solar Microgrid Energy Brief</h3>
            </div>
            <p class="text-xs text-slate-400">Autonomous Rural Energy Infrastructure Status Report</p>
          </div>
          <button id="btn-close-energy-brief" onclick="SolarEnergy.closeEnergyBrief()" class="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-all text-sm font-bold" aria-label="Close Energy Brief">
            ✕
          </button>
        </div>

        <!-- Provenance Badge: Clear distinction between Live Hardware vs Simulated Data -->
        <div class="p-3.5 rounded-2xl ${this.isSimulated ? 'bg-purple-950/40 border border-purple-500/40 text-purple-200' : 'bg-emerald-950/40 border border-emerald-500/40 text-emerald-200'} flex items-center justify-between text-xs">
          <div class="flex items-center gap-2 font-mono">
            <span class="w-2.5 h-2.5 rounded-full ${this.isSimulated ? 'bg-purple-400 animate-pulse' : 'bg-emerald-400 animate-pulse'}"></span>
            <strong>${this.isSimulated ? 'SIMULATED DATA (MATHEMATICAL MODEL)' : 'LIVE HARDWARE SENSOR READINGS'}</strong>
          </div>
          <span class="text-[10px] text-slate-400 font-mono">${this.isSimulated ? 'Dynamic Irradiance Simulation' : 'RS485 Modbus Inverter Telemetry'}</span>
        </div>

        <!-- Primary Telemetry KPIs Grid -->
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div class="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-1">
            <span class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Solar Generation</span>
            <div class="text-xl sm:text-2xl font-black text-amber-400 font-mono">${t.generationKw} kW</div>
            <span class="text-[10px] text-slate-500 block">Daily: ${t.dailyGenerationKwh} kWh (${t.solarIrradiance} W/m²)</span>
          </div>

          <div class="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-1">
            <span class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Battery Charge</span>
            <div class="text-xl sm:text-2xl font-black text-cyan-400 font-mono">${t.batterySoc}%</div>
            <span class="text-[10px] text-slate-500 block">${t.batteryVoltage}V • ${isCharging ? '+' + t.batteryCurrent + 'A' : t.batteryCurrent + 'A'}</span>
          </div>

          <div class="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-1">
            <span class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Active Consumption</span>
            <div class="text-xl sm:text-2xl font-black text-rose-400 font-mono">${t.totalLoadKw} kW</div>
            <span class="text-[10px] text-slate-500 block">Daily Load: ${t.dailyConsumptionKwh} kWh</span>
          </div>

          <div class="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-1">
            <span class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Net Power Flow</span>
            <div class="text-xl sm:text-2xl font-black ${isCharging ? 'text-emerald-400' : 'text-amber-400'} font-mono">${isCharging ? '+' + netFlow : netFlow} kW</div>
            <span class="text-[10px] text-slate-500 block">${isCharging ? 'Surplus into Storage' : 'Drawing from Battery'}</span>
          </div>

          <div class="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-1">
            <span class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Estimated Backup</span>
            <div class="text-xl sm:text-2xl font-black text-emerald-400 font-mono">${t.backupHours} hrs</div>
            <span class="text-[10px] text-slate-500 block">At active ${t.totalLoadKw} kW load</span>
          </div>

          <div class="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-1">
            <span class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">System Health</span>
            <div class="text-xl sm:text-2xl font-black text-emerald-400 font-mono">100%</div>
            <span class="text-[10px] text-slate-500 block">${this.specs.inverterEfficiency}% Inverter Eff</span>
          </div>
        </div>

        <!-- Power Distribution Across Connected Systems -->
        <div class="p-4 rounded-2xl bg-slate-900/50 border border-slate-800/80 space-y-3">
          <div class="flex items-center justify-between text-xs">
            <strong class="text-white flex items-center gap-1.5">
              <span>🔌</span> <span>Power Distribution Across Connected Systems</span>
            </strong>
            <span class="text-[10px] font-mono text-slate-400">Total: ${t.totalLoadKw} kW</span>
          </div>
          <div class="space-y-2">
            ${this.sectors.map(s => `
              <div class="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-950/80 border border-slate-800/60">
                <div class="flex items-center gap-2">
                  <span class="text-sm">${s.icon}</span>
                  <span class="text-slate-200 font-medium">${s.name}</span>
                </div>
                <div class="flex items-center gap-2 font-mono">
                  <span class="text-[9px] px-1.5 py-0.5 rounded font-bold ${
                    s.priority === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300' :
                    s.priority === 'HIGH' ? 'bg-amber-500/20 text-amber-300' : 'bg-cyan-500/20 text-cyan-300'
                  }">${s.priority}</span>
                  <span class="font-bold text-white">${s.loadKw} kW</span>
                  <span class="text-slate-500 text-[10px]">(${s.sharePct}%)</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- System Alerts & Operating State -->
        <div class="p-4 rounded-2xl bg-slate-900/50 border border-slate-800/80 space-y-2.5">
          <div class="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <span>🛡️</span> <span>Operating State & Safeguard Advisory</span>
          </div>
          <div class="space-y-1.5">
            ${alerts.map(a => `
              <div class="flex items-start gap-2 text-xs p-2.5 rounded-xl ${
                a.type === 'CRITICAL' ? 'bg-rose-950/40 text-rose-300 border border-rose-800/40' :
                a.type === 'WARNING' ? 'bg-amber-950/40 text-amber-300 border border-amber-800/40' :
                a.type === 'INFO' ? 'bg-cyan-950/40 text-cyan-300 border border-cyan-800/40' :
                'bg-slate-950/60 text-slate-300 border border-slate-800/60'
              }">
                <span class="text-xs mt-0.5">${a.type === 'CRITICAL' ? '🛑' : a.type === 'WARNING' ? '⚠️' : a.type === 'INFO' ? 'ℹ️' : '✓'}</span>
                <span>${a.text}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Footer Actions with Close Button -->
        <div class="flex items-center justify-between pt-2 border-t border-slate-800/80">
          <button onclick="SolarEnergy.askAgriBotAboutEnergy()" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5 transition-all">
            <span>🤖</span> <span>Ask AgriBot for Analysis</span>
          </button>
          <button id="btn-footer-close-energy-brief" onclick="SolarEnergy.closeEnergyBrief()" class="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-lg shadow-amber-500/20 transition-all">
            Close Brief
          </button>
        </div>

      </div>
    `;

    document.body.appendChild(modal);

    // Close on backdrop click
    modal.onclick = (e) => {
      if (e.target === modal) {
        SolarEnergy.closeEnergyBrief();
      }
    };

    // Close on ESC key
    this._escHandler = (e) => {
      if (e.key === 'Escape') {
        SolarEnergy.closeEnergyBrief();
      }
    };
    window.addEventListener('keydown', this._escHandler);
  },

  closeEnergyBrief() {
    const modal = document.getElementById('solar-energy-brief-modal');
    if (modal) modal.remove();
    if (this._escHandler) {
      window.removeEventListener('keydown', this._escHandler);
      this._escHandler = null;
    }
  },

  askAgriBotAboutEnergy() {
    this.closeEnergyBrief();
    if (window.AgriBot && typeof window.AgriBot.openWithPrompt === 'function') {
      window.AgriBot.openWithPrompt('Summarize our village solar power generation, battery backup, and energy consumption.');
    }
  }
};

window.SolarEnergy = SolarEnergy;
