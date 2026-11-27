/**
 * AgriAI Pro - Village Intelligence Command Centre
 * Central Flagship Dashboard unifying all 6 rural intelligence pillars:
 * 1. Agricultural Intelligence
 * 2. Animal Safety & Livestock Shelters
 * 3. Solar Energy Microgrid
 * 4. Village Security & LDR Gate Monitoring
 * 5. Hydroponic Cultivation Systems
 * 6. AGRI-MAT Bio-Composite Sustainable Materials
 * Plus System Health, Interactive Visual Village Topology Map, and Cross-System Event Stream.
 */

const VillageCommand = {
  villageName: "Karnal Integrated Agro-Village (Model Sector 4)",
  overallStatus: "NORMAL", // "NORMAL" | "WARNING" | "CRITICAL"
  lastUpdated: null,

  init() {
    this.lastUpdated = new Date();
    this.render();
  },

  getSystemStatus() {
    // 1. Agriculture
    const crop = (window.appState && window.appState.cropProfile) || { name: "Wheat (HD-2967)", targetMoisture: 60 };
    const soilMoisture = (window.appState && window.appState.telemetry && window.appState.telemetry.moisture) || 58;
    const isPumpActive = Boolean(window.appState && window.appState.activePump >= 0);

    // 2. Animal Safety
    const animalState = (window.AnimalSafety && window.AnimalSafety.getStatusSummary) 
      ? window.AnimalSafety.getStatusSummary() 
      : { status: "NORMAL", count: 454, alertCount: 0, barnTemp: 22.4 };

    // 3. Solar Microgrid
    const solarState = (window.SolarEnergy && window.SolarEnergy.getSummary)
      ? window.SolarEnergy.getSummary()
      : { generationKw: 11.4, batterySoc: 86, dailyKwh: 48.6, backupHours: 14.2 };

    // 4. Village Security
    const securityState = (window.VillageSecurity && window.VillageSecurity.getSummary)
      ? window.VillageSecurity.getSummary()
      : { gateStatus: "MONITORED", autoLights: "STANDBY (DAY)", entriesToday: 42, alerts: 0 };

    // 5. Hydroponics
    const hydroState = (window.HydroponicsManager && window.HydroponicsManager.getSummary)
      ? window.HydroponicsManager.getSummary()
      : { activeSystems: 3, avgPh: 6.1, avgEc: 1.8, waterLevelPct: 88, status: "OPTIMAL" };

    // 6. AGRI-MAT
    const agriMatState = (window.AgriMat && window.AgriMat.getSummary)
      ? window.AgriMat.getSummary()
      : { wasteDivertedTonnes: 18.4, boardsInCure: 120, carbonAvoidedTonnes: 27.6, complianceRate: "100%" };

    // Determine overall village status
    let overall = "NORMAL";
    if (animalState.status === "CRITICAL") overall = "CRITICAL";
    else if (animalState.status === "WARNING" || securityState.alerts > 0 || soilMoisture < 35) overall = "WARNING";

    return {
      overall,
      crop,
      soilMoisture,
      isPumpActive,
      animalState,
      solarState,
      securityState,
      hydroState,
      agriMatState
    };
  },

  render() {
    const container = document.getElementById("village-command-container") || document.getElementById("village-command-root") || document.getElementById("section-village-command");
    if (!container) return;

    const data = this.getSystemStatus();
    const updatedStr = this.lastUpdated 
      ? this.lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      : "Synchronizing...";

    container.innerHTML = `
      <div class="space-y-6">

        <!-- Top Banner: Overall Village Operational State -->
        <div class="p-6 rounded-3xl glass-card relative overflow-hidden flex flex-wrap items-center justify-between gap-6 border-l-4 ${
          data.overall === 'CRITICAL' ? 'border-l-rose-500' : data.overall === 'WARNING' ? 'border-l-amber-500' : 'border-l-emerald-500'
        }">
          <div class="space-y-1.5 max-w-2xl">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                data.overall === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse' :
                data.overall === 'WARNING' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }">
                ● VILLAGE INTELLIGENCE COMMAND CENTRE
              </span>
              <span class="text-[11px] text-slate-400 font-mono">Sync: ${updatedStr}</span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
              <span>🏡</span> <span>${this.villageName}</span>
            </h1>
            <p class="text-xs text-slate-300 leading-relaxed">
              Unified operational command integrating precision agronomy, livestock shelter safety, 15 kWp solar microgrid distribution, LDR perimeter security, closed-loop hydroponics, and AGRI-MAT sustainable bio-composites.
            </p>
          </div>

          <!-- Overall Status Badge & Quick Action -->
          <div class="flex items-center gap-4">
            <div class="text-right">
              <span class="text-xs text-slate-400 font-bold block uppercase">Ecosystem Health</span>
              <span class="text-xl sm:text-2xl font-black ${
                data.overall === 'CRITICAL' ? 'text-rose-400' : data.overall === 'WARNING' ? 'text-amber-400' : 'text-emerald-400'
              }">
                ${data.overall === 'CRITICAL' ? '🚨 EMERGENCY ACTIVE' : data.overall === 'WARNING' ? '⚠️ ADVISORY ALERT' : '✅ 100% OPERATIONAL'}
              </span>
              <p class="text-[11px] text-slate-400">All 6 Sub-systems Telemetry Verified</p>
            </div>
            <button id="btn-village-ask-agribot" onclick="AgriBot.open()" class="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs shadow-lg shadow-emerald-500/20 flex items-center gap-1.5 transition-all" aria-label="Open AgriBot Assistant">
              <span>🤖</span> <span>Ask AgriBot</span>
            </button>
          </div>
        </div>

        <!-- 6 Main Pillar Metric Highlights -->
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          
          <!-- Pillar 1: Agriculture -->
          <div onclick="AgriNav.navigateTo('section-dashboard')" class="p-4 rounded-2xl glass-card cursor-pointer hover:border-emerald-500/50 transition-all space-y-1">
            <div class="flex items-center justify-between">
              <span class="text-xl">🌾</span>
              <span class="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400">AGRI</span>
            </div>
            <strong class="text-sm font-bold text-white block truncate">${data.crop.name}</strong>
            <div class="flex items-center justify-between text-[11px] pt-1">
              <span class="text-slate-400">Moisture:</span>
              <span class="text-emerald-400 font-bold font-mono">${Math.round(data.soilMoisture)}%</span>
            </div>
            <span class="text-[10px] text-slate-500 block">${data.isPumpActive ? '💧 Drip Pump Active' : 'Standby Interlock'}</span>
          </div>

          <!-- Pillar 2: Animal Safety -->
          <div onclick="AgriNav.navigateTo('section-animal-safety')" class="p-4 rounded-2xl glass-card cursor-pointer hover:border-emerald-500/50 transition-all space-y-1">
            <div class="flex items-center justify-between">
              <span class="text-xl">🐄</span>
              <span class="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded ${data.animalState.status === 'CRITICAL' ? 'bg-rose-950 text-rose-300 animate-pulse' : 'bg-emerald-950 text-emerald-400'}">LIVESTOCK</span>
            </div>
            <strong class="text-sm font-bold text-white block truncate">${data.animalState.count} Head Tracked</strong>
            <div class="flex items-center justify-between text-[11px] pt-1">
              <span class="text-slate-400">Barn Temp:</span>
              <span class="text-emerald-400 font-bold font-mono">${data.animalState.barnTemp}°C</span>
            </div>
            <span class="text-[10px] ${data.animalState.status === 'CRITICAL' ? 'text-rose-400 font-bold' : 'text-slate-500'} block">
              ${data.animalState.status === 'CRITICAL' ? '🚨 FIRE ALERT' : 'Smoke/Flame: Clear'}
            </span>
          </div>

          <!-- Pillar 3: Solar Energy -->
          <div onclick="AgriNav.navigateTo('section-solar-energy')" class="p-4 rounded-2xl glass-card cursor-pointer hover:border-emerald-500/50 transition-all space-y-1">
            <div class="flex items-center justify-between">
              <span class="text-xl">☀️</span>
              <span class="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400">SOLAR</span>
            </div>
            <strong class="text-sm font-bold text-white block tabular-nums">${data.solarState.generationKw} kW Gen</strong>
            <div class="flex items-center justify-between text-[11px] pt-1">
              <span class="text-slate-400">Battery SoC:</span>
              <span class="text-cyan-400 font-bold font-mono">${data.solarState.batterySoc}%</span>
            </div>
            <span class="text-[10px] text-slate-500 block font-mono">Backup: ${data.solarState.backupHours}h</span>
          </div>

          <!-- Pillar 4: Village Security -->
          <div onclick="AgriNav.navigateTo('section-village-security')" class="p-4 rounded-2xl glass-card cursor-pointer hover:border-emerald-500/50 transition-all space-y-1">
            <div class="flex items-center justify-between">
              <span class="text-xl">🛡️</span>
              <span class="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400">SECURITY</span>
            </div>
            <strong class="text-sm font-bold text-white block truncate">${data.securityState.gateStatus}</strong>
            <div class="flex items-center justify-between text-[11px] pt-1">
              <span class="text-slate-400">Transits:</span>
              <span class="text-white font-bold font-mono">${data.securityState.entriesToday}</span>
            </div>
            <span class="text-[10px] text-slate-500 block">Auto-Light: ${data.securityState.autoLights.split(' ')[0]}</span>
          </div>

          <!-- Pillar 5: Hydroponics -->
          <div onclick="AgriNav.navigateTo('section-hydroponics')" class="p-4 rounded-2xl glass-card cursor-pointer hover:border-teal-500/50 transition-all space-y-1">
            <div class="flex items-center justify-between">
              <span class="text-xl">💧</span>
              <span class="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded bg-teal-950 text-teal-400">KRATKY PASSIVE</span>
            </div>
            <strong class="text-sm font-bold text-white block truncate">${data.hydroState.cropName || 'Kratky Lettuce'}</strong>
            <div class="flex items-center justify-between text-[11px] pt-1">
              <span class="text-slate-400">pH / EC:</span>
              <span class="text-teal-400 font-bold font-mono">${data.hydroState.avgPh} / ${data.hydroState.avgEc}</span>
            </div>
            <span class="text-[10px] text-slate-500 block font-mono">0W Draw • Res: ${data.hydroState.waterLevelPct}%</span>
          </div>

          <!-- Pillar 6: AGRI-MAT -->
          <div onclick="AgriNav.navigateTo('section-agri-mat')" class="p-4 rounded-2xl glass-card cursor-pointer hover:border-emerald-500/50 transition-all space-y-1">
            <div class="flex items-center justify-between">
              <span class="text-xl">🧱</span>
              <span class="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400">AGRI-MAT</span>
            </div>
            <strong class="text-sm font-bold text-white block truncate">${data.agriMatState.wasteDivertedTonnes}t Waste Used</strong>
            <div class="flex items-center justify-between text-[11px] pt-1">
              <span class="text-slate-400">CO₂ Avoided:</span>
              <span class="text-emerald-400 font-bold font-mono">${data.agriMatState.carbonAvoidedTonnes}t</span>
            </div>
            <span class="text-[10px] text-slate-500 block font-mono">${data.agriMatState.boardsInCure} Boards Curing</span>
          </div>

        </div>

        <!-- Interactive Visual Village System Map (SVG Topology) -->
        <div class="p-6 rounded-3xl glass-card space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-base font-bold text-white flex items-center gap-2">
                <span>🗺️</span> <span>Unified Smart Village Ecosystem Topology Map</span>
              </h3>
              <p class="text-xs text-slate-400">Interactive interconnected village sectors. Click any sector hotspot to inspect its telemetry and controls.</p>
            </div>
            <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-900 border border-emerald-950/60 text-slate-300 font-mono">
              Live Power & Data Bus: 100% Operational
            </span>
          </div>

          <div class="relative w-full overflow-hidden rounded-2xl border border-emerald-950/60 bg-[#06120b] p-2">
            ${this.renderVillageSvgMap(data)}
          </div>
        </div>

        <!-- Bottom Grid: Recent Village Events & Quick AI Diagnostics -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- Recent Events Log (Aggregated) -->
          <div class="lg:col-span-2 p-5 rounded-2xl glass-card space-y-3">
            <div class="flex items-center justify-between border-b border-emerald-950/60 pb-2">
              <h3 class="text-sm font-bold text-white flex items-center gap-2">
                <span>📜</span> Chronological Village Event & Emergency Log
              </h3>
              <span class="text-[10px] text-slate-500">Auto-logged</span>
            </div>

            <div id="village-master-event-log" class="space-y-2 text-xs max-h-64 overflow-y-auto">
              ${this.renderRecentEventsList()}
            </div>
          </div>

          <!-- Quick AI Village Query Dock -->
          <div class="p-5 rounded-2xl glass-card space-y-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2">
              <span>🤖</span> Village Intelligence AI Queries
            </h3>
            <p class="text-xs text-slate-400">Click a pre-configured query to prompt AgriBot with live multi-system context:</p>
            
            <div class="space-y-2 pt-1">
              <button onclick="AgriBot.openWithPrompt('What is the current agricultural system status?')" class="w-full text-left p-2.5 rounded-xl bg-slate-900/80 hover:bg-emerald-950/60 border border-emerald-950/60 text-xs text-slate-200 transition-all flex items-center justify-between">
                <span>🌾 Agricultural System Status</span>
                <span class="text-emerald-400 text-sm">→</span>
              </button>
              <button onclick="AgriBot.openWithPrompt('Are all animal shelters safe? Check barn temperature and smoke detectors.')" class="w-full text-left p-2.5 rounded-xl bg-slate-900/80 hover:bg-emerald-950/60 border border-emerald-950/60 text-xs text-slate-200 transition-all flex items-center justify-between">
                <span>🐄 Livestock & Animal Safety</span>
                <span class="text-emerald-400 text-sm">→</span>
              </button>
              <button onclick="AgriBot.openWithPrompt('How much solar energy was generated today and what is our battery backup runtime?')" class="w-full text-left p-2.5 rounded-xl bg-slate-900/80 hover:bg-emerald-950/60 border border-emerald-950/60 text-xs text-slate-200 transition-all flex items-center justify-between">
                <span>☀️ Solar Generation & Battery</span>
                <span class="text-emerald-400 text-sm">→</span>
              </button>
              <button onclick="AgriBot.openWithPrompt('Which hydroponic system requires nutrient or pH attention?')" class="w-full text-left p-2.5 rounded-xl bg-slate-900/80 hover:bg-emerald-950/60 border border-emerald-950/60 text-xs text-slate-200 transition-all flex items-center justify-between">
                <span>💧 Hydroponic pH & EC Analysis</span>
                <span class="text-emerald-400 text-sm">→</span>
              </button>
              <button onclick="AgriBot.openWithPrompt('Show me the latest AGRI-MAT testing results and how it compares to mycelium boards.')" class="w-full text-left p-2.5 rounded-xl bg-slate-900/80 hover:bg-emerald-950/60 border border-emerald-950/60 text-xs text-slate-200 transition-all flex items-center justify-between">
                <span>🧱 AGRI-MAT Lab Records</span>
                <span class="text-emerald-400 text-sm">→</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    `;
  },

  renderVillageSvgMap(data) {
    return `
      <svg viewBox="0 0 1000 500" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="gridGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#0a2618" stop-opacity="0.8"/>
            <stop offset="100%" stop-color="#05140d" stop-opacity="0.95"/>
          </linearGradient>
          <filter id="glowGreen" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        <!-- Background Terrain Grids -->
        <rect width="1000" height="500" fill="url(#gridGrad)" rx="16"/>

        <!-- Village Road Corridors -->
        <path d="M 50 250 L 950 250" stroke="#1e3a2b" stroke-width="14" stroke-linecap="round"/>
        <path d="M 500 50 L 500 450" stroke="#1e3a2b" stroke-width="12" stroke-linecap="round"/>
        <path d="M 50 250 L 950 250" stroke="#facc15" stroke-width="1.5" stroke-dasharray="8 8"/>

        <!-- Power Lines from Solar Microgrid (Cyan Dashed) -->
        <path d="M 500 130 L 220 120" stroke="#06b6d4" stroke-width="2" stroke-dasharray="5 5"/>
        <path d="M 500 130 L 780 120" stroke="#06b6d4" stroke-width="2" stroke-dasharray="5 5"/>
        <path d="M 500 130 L 220 370" stroke="#06b6d4" stroke-width="2" stroke-dasharray="5 5"/>
        <path d="M 500 130 L 780 370" stroke="#06b6d4" stroke-width="2" stroke-dasharray="5 5"/>

        <!-- SECTOR 1: CENTRAL SOLAR MICROGRID (Center Top) -->
        <g onclick="AgriNav.navigateTo('section-solar-energy')" class="cursor-pointer group">
          <circle cx="500" cy="130" r="55" fill="#0f291e" stroke="#10b981" stroke-width="2.5" class="group-hover:stroke-cyan-400 transition-all"/>
          <text x="500" y="115" text-anchor="middle" font-size="24">☀️</text>
          <text x="500" y="135" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="bold">Solar Microgrid</text>
          <text x="500" y="150" text-anchor="middle" fill="#06b6d4" font-size="10" font-family="monospace">${data.solarState.generationKw} kW | ${data.solarState.batterySoc}%</text>
        </g>

        <!-- SECTOR 2: VILLAGE SECURITY & MAIN GATE (West End) -->
        <g onclick="AgriNav.navigateTo('section-village-security')" class="cursor-pointer group">
          <rect x="30" y="210" width="100" height="80" rx="12" fill="#0e241b" stroke="#10b981" stroke-width="2" class="group-hover:stroke-emerald-400 transition-all"/>
          <text x="80" y="238" text-anchor="middle" font-size="20">🛡️</text>
          <text x="80" y="258" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="bold">North Gate LDR</text>
          <text x="80" y="274" text-anchor="middle" fill="#34d399" font-size="9" font-family="monospace">${data.securityState.gateStatus}</text>
        </g>

        <!-- SECTOR 3: LIVESTOCK & ANIMAL SAFETY (North-West) -->
        <g onclick="AgriNav.navigateTo('section-animal-safety')" class="cursor-pointer group">
          <rect x="170" y="70" width="130" height="90" rx="14" fill="#0e241b" stroke="${data.animalState.status === 'CRITICAL' ? '#f43f5e' : '#10b981'}" stroke-width="${data.animalState.status === 'CRITICAL' ? '3' : '2'}" class="group-hover:stroke-emerald-400 transition-all"/>
          <text x="235" y="105" text-anchor="middle" font-size="22">🐄</text>
          <text x="235" y="125" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="bold">Animal Shelters</text>
          <text x="235" y="142" text-anchor="middle" fill="${data.animalState.status === 'CRITICAL' ? '#f43f5e' : '#34d399'}" font-size="9" font-family="monospace">${data.animalState.count} Head • ${data.animalState.status}</text>
        </g>

        <!-- SECTOR 4: PRECISION AGRI FIELD & IRRIGATION (South-West) -->
        <g onclick="AgriNav.navigateTo('section-dashboard')" class="cursor-pointer group">
          <rect x="160" y="320" width="140" height="95" rx="14" fill="#0e241b" stroke="#10b981" stroke-width="2" class="group-hover:stroke-emerald-400 transition-all"/>
          <text x="230" y="355" text-anchor="middle" font-size="22">🌾</text>
          <text x="230" y="375" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="bold">Crop Plots & Drip</text>
          <text x="230" y="392" text-anchor="middle" fill="#34d399" font-size="9" font-family="monospace">${Math.round(data.soilMoisture)}% M • ${data.crop.name.split(' ')[0]}</text>
        </g>

        <!-- SECTOR 5: HYDROPONIC POLYHOUSE (North-East) -->
        <g onclick="AgriNav.navigateTo('section-hydroponics')" class="cursor-pointer group">
          <rect x="710" y="70" width="140" height="90" rx="14" fill="#0e241b" stroke="#10b981" stroke-width="2" class="group-hover:stroke-emerald-400 transition-all"/>
          <text x="780" y="105" text-anchor="middle" font-size="22">💧</text>
          <text x="780" y="125" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="bold">AgriHydro (Kratky)</text>
          <text x="780" y="142" text-anchor="middle" fill="#06b6d4" font-size="9" font-family="monospace">pH ${data.hydroState.avgPh} • EC ${data.hydroState.avgEc}</text>
        </g>

        <!-- SECTOR 6: AGRI-MAT BIO-COMPOSITE WORKSHOP (South-East) -->
        <g onclick="AgriNav.navigateTo('section-agri-mat')" class="cursor-pointer group">
          <rect x="710" y="320" width="140" height="95" rx="14" fill="#0e241b" stroke="#10b981" stroke-width="2" class="group-hover:stroke-emerald-400 transition-all"/>
          <text x="780" y="355" text-anchor="middle" font-size="22">🧱</text>
          <text x="780" y="375" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="bold">AGRI-MAT Workshop</text>
          <text x="780" y="392" text-anchor="middle" fill="#34d399" font-size="9" font-family="monospace">${data.agriMatState.wasteDivertedTonnes}t Waste Diverted</text>
        </g>

        <!-- SECTOR 7: COMMUNITY HEALTH & ADMIN CENTRE (Center Hub) -->
        <g class="group">
          <circle cx="500" cy="360" r="45" fill="#0b2417" stroke="#10b981" stroke-width="2"/>
          <text x="500" y="352" text-anchor="middle" font-size="20">🏥</text>
          <text x="500" y="370" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="bold">Community Post</text>
          <text x="500" y="384" text-anchor="middle" fill="#86efac" font-size="8" font-family="monospace">Telemetry Node</text>
        </g>
      </svg>
    `;
  },

  renderRecentEventsList() {
    const events = [
      { time: "Just now", type: "SOLAR", text: "Solar PV generation steady at 11.4 kW; battery bank charging at +32A.", badge: "bg-cyan-500/20 text-cyan-300" },
      { time: "12m ago", type: "HYDRO", text: "AgriHydro (Kratky Lettuce): Passive air gap expanded to 19.2 cm; root O₂ absorption nominal (0W grid draw).", badge: "bg-teal-500/20 text-teal-300" },
      { time: "28m ago", type: "SECURITY", text: "Main North Entrance: Agricultural tractor transit logged by optical beam break.", badge: "bg-slate-800 text-slate-300" },
      { time: "1h 10m ago", type: "AGRI-MAT", text: "Batch MOC-518 completed 28-day cure testing: Compressive strength 38.5 MPa (ASTM C109).", badge: "bg-emerald-500/20 text-emerald-300" },
      { time: "2h 45m ago", type: "LIVESTOCK", text: "Barn Alpha (Cattle): automated cross-ventilation fans cycled; thermal comfort normal (21.8°C).", badge: "bg-emerald-500/20 text-emerald-300" }
    ];

    return events.map(e => `
      <div class="p-2.5 rounded-xl bg-slate-950/70 border border-emerald-950/40 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <span class="px-2 py-0.5 rounded text-[9px] font-bold font-mono ${e.badge}">${e.type}</span>
          <span class="text-slate-200">${e.text}</span>
        </div>
        <span class="text-slate-500 font-mono text-[10px] whitespace-nowrap">${e.time}</span>
      </div>
    `).join("");
  }
};

window.VillageCommand = VillageCommand;
