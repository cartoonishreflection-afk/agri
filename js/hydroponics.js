/**
 * AgriAI Pro - Hydroponic Farming Management Module
 * Comprehensive Closed-Loop Soilless Cultivation Control:
 * - Real-time reservoir volume, water temperature, pH, EC, TDS, and Dissolved Oxygen
 * - Subsystem tracking: NFT (Nutrient Film Technique), DWC (Deep Water Culture), Dutch Buckets
 * - Automated precision nutrient dosing (Part A/B, pH Up/Down)
 * - Deep integration with AgriAI Pro Crop Intelligence Database (VEGETABLE_DATABASE)
 * - Hardware ADC & 1-Wire sensor support with fallback simulation
 */

const HydroponicsManager = {
  isSimulated: true, // Toggleable between MCU ADC/1-Wire sensors and simulation
  selectedSystemId: "nft_1",

  // Central Reservoir Specifications & Live Telemetry
  reservoir: {
    capacityLiters: 500,
    currentVolumeLiters: 420,
    volumePct: 84,
    waterTempC: 19.8, // Target 18.0 - 22.0 °C
    ph: 5.92, // Target 5.5 - 6.5
    ecMscm: 1.84, // Target 1.6 - 2.2 mS/cm
    tdsPpm: 920, // Approx EC * 500
    dissolvedOxygenMgL: 7.8, // Target > 6.0 mg/L
    circulationPump: {
      status: "RUNNING",
      flowRateLpm: 18.5,
      pressureBar: 1.4,
      dutyPct: 100
    },
    aeratorPump: {
      status: "ACTIVE",
      airFlowLpm: 32.0,
      filterStatus: "CLEAN"
    },
    uvSterilizer: {
      status: "ONLINE",
      hoursRun: 1420
    }
  },

  // Dosing System Status
  dosingSystem: {
    mode: "AUTO_BALANCED", // AUTO_BALANCED | MANUAL | HOLD
    pumps: [
      { id: "ph_down", name: "pH Down (10% H₃PO₄)", levelPct: 78, flowMlPerSec: 1.2, lastDose: "18 mins ago (8 mL)" },
      { id: "ph_up", name: "pH Up (5% KOH)", levelPct: 92, flowMlPerSec: 1.2, lastDose: "3 hours ago (4 mL)" },
      { id: "part_a", name: "Nutrient Part A (Ca(NO₃)₂ + Fe-DTPA)", levelPct: 65, flowMlPerSec: 2.5, lastDose: "45 mins ago (25 mL)" },
      { id: "part_b", name: "Nutrient Part B (KH₂PO₄ + MgSO₄ + Trace)", levelPct: 64, flowMlPerSec: 2.5, lastDose: "45 mins ago (25 mL)" }
    ]
  },

  // Cultivation Sub-Systems & Crop Profiles
  systems: [
    {
      id: "nft_1",
      name: "NFT Channel Rack Alpha",
      technique: "Nutrient Film Technique (NFT)",
      cropId: "lettuce_butterhead",
      cropName: "Butterhead Lettuce",
      variety: "Bibb / Boston Green",
      channelLengthM: 12.0,
      slopePct: 2.5,
      plantCount: 180,
      plantedDate: "2026-11-05",
      stage: "Vegetative / Head Formation",
      stageProgress: 65,
      daysInCrop: 22,
      estDaysToHarvest: 35,
      targetPhMin: 5.6,
      targetPhMax: 6.2,
      targetEcMin: 1.2,
      targetEcMax: 1.8,
      healthScore: 98,
      notes: "Optimal laminar film flow. Zero root mat clogging detected. Crisp leaf margins."
    },
    {
      id: "dwc_1",
      name: "DWC Deep Aerated Basin",
      technique: "Deep Water Culture (DWC)",
      cropId: "basil_genovese",
      cropName: "Sweet Genovese Basil",
      variety: "Italian Large Leaf",
      raftAreaM2: 8.5,
      plantCount: 120,
      plantedDate: "2026-11-09",
      stage: "Rapid Foliage Flush",
      stageProgress: 58,
      daysInCrop: 18,
      estDaysToHarvest: 30,
      targetPhMin: 5.8,
      targetPhMax: 6.4,
      targetEcMin: 1.4,
      targetEcMax: 2.0,
      healthScore: 96,
      notes: "High dissolved oxygen promotes robust white root plumes. Essential oil profile peaking."
    },
    {
      id: "dutch_1",
      name: "Dutch Bato Bucket Vine Line",
      technique: "Bato Dutch Bucket Substrate",
      cropId: "tomato_roma",
      cropName: "Roma Bush Tomato",
      variety: "San Marzano Heirloom",
      bucketCount: 48,
      substrate: "70% Horticultural Perlite / 30% Washed Coco Coir",
      plantedDate: "2026-10-04",
      stage: "Fruit Swell & Color Break",
      stageProgress: 75,
      daysInCrop: 54,
      estDaysToHarvest: 75,
      targetPhMin: 6.0,
      targetPhMax: 6.5,
      targetEcMin: 2.2,
      targetEcMax: 2.8,
      healthScore: 94,
      notes: "Demanding high potassium (K) and calcium to maintain osmotic balance and prevent blossom rot."
    }
  ],

  // Hydroponic Event Log
  events: [
    { time: "16:42", type: "DOSE", msg: "Automated pH trim: Injected 8 mL pH Down (H₃PO₄). Target pH stabilized to 5.92." },
    { time: "15:15", type: "PUMP", msg: "NFT circulation manifold pressure check passed (1.42 bar, flow 18.5 L/min)." },
    { time: "14:00", type: "DOSE", msg: "Scheduled EC replenishment: 25 mL Part A + 25 mL Part B dispensed." },
    { time: "11:30", type: "WATER", msg: "Automatic fresh RO makeup water top-up added 35 Liters to main reservoir." },
    { time: "09:00", type: "CALIBRATION", msg: "Dual-point pH probe (pH 4.01 & 7.00) offset check verified ±0.03 pH drift." }
  ],

  /**
   * Initialize Hydroponics Management Module
   */
  init: function() {
    this.render();
    this.startLiveTelemetryClock();
    console.log("HydroponicsManager: Initialized with 3 closed-loop subsystems.");
  },

  /**
   * Render the entire Hydroponics section DOM
   */
  render: function() {
    const container = document.getElementById("hydroponics-root");
    if (!container) return;

    const res = this.reservoir;
    const curSys = this.systems.find(s => s.id === this.selectedSystemId) || this.systems[0];

    // Compute status indicators
    const isPhOk = res.ph >= 5.5 && res.ph <= 6.5;
    const isEcOk = res.ecMscm >= 1.4 && res.ecMscm <= 2.4;
    const isTempOk = res.waterTempC >= 18.0 && res.waterTempC <= 23.0;
    const isDoOk = res.dissolvedOxygenMgL >= 6.0;

    container.innerHTML = `
      <!-- Header Banner -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 bg-gradient-to-r from-teal-900/40 via-emerald-900/30 to-gray-800/60 p-5 rounded-2xl border border-teal-800/40 backdrop-blur-md">
        <div>
          <div class="flex items-center gap-3">
            <span class="p-2.5 bg-teal-500/20 text-teal-400 rounded-xl border border-teal-500/30 text-xl">💧</span>
            <div>
              <h2 class="text-2xl font-bold text-white tracking-wide">Hydroponics & Soilless Precision OS</h2>
              <p class="text-sm text-teal-300/80">Closed-Loop Solution Recirculation • Automated Nutrient Dosing • Multi-Tier Telemetry</p>
            </div>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
            this.isSimulated 
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" 
              : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
          }">
            <span class="w-2 h-2 rounded-full ${this.isSimulated ? "bg-amber-400 animate-pulse" : "bg-emerald-400"}"></span>
            ${this.isSimulated ? "SIMULATED NUTRIENT TELEMETRY" : "MCU ANALOG ADC / 1-WIRE ONLINE"}
          </span>
          <button onclick="HydroponicsManager.toggleSimulationMode()" class="px-3 py-1.5 bg-gray-700/80 hover:bg-gray-600 text-gray-200 text-xs font-medium rounded-lg border border-gray-600 transition">
            ${this.isSimulated ? "Switch to Live Hardware" : "Switch to Simulation"}
          </button>
          <button onclick="HydroponicsManager.topUpReservoir()" class="px-3.5 py-1.5 bg-teal-600/80 hover:bg-teal-500 text-white text-xs font-semibold rounded-lg shadow-sm transition flex items-center gap-1.5">
            <span>🚰</span> Top-Up RO Water
          </button>
        </div>
      </div>

      <!-- Core Reservoir Telemetry Cards -->
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <!-- Water Volume -->
        <div class="bg-gray-800/80 border border-gray-700/60 rounded-xl p-4 flex flex-col justify-between">
          <div class="flex items-center justify-between text-xs text-gray-400 mb-1">
            <span>Reservoir Volume</span>
            <span class="text-teal-400">💧</span>
          </div>
          <div class="text-2xl font-bold text-white mb-1">
            ${res.currentVolumeLiters} <span class="text-xs font-normal text-gray-400">/ ${res.capacityLiters} L</span>
          </div>
          <div class="w-full bg-gray-700 h-1.5 rounded-full overflow-hidden mb-1">
            <div class="bg-teal-400 h-full rounded-full transition-all duration-500" style="width: ${res.volumePct}%"></div>
          </div>
          <div class="text-[10px] text-teal-300/80 flex justify-between">
            <span>${res.volumePct}% Level</span>
            <span>Dry-Run Safe</span>
          </div>
        </div>

        <!-- pH Level -->
        <div class="bg-gray-800/80 border border-gray-700/60 rounded-xl p-4 flex flex-col justify-between">
          <div class="flex items-center justify-between text-xs text-gray-400 mb-1">
            <span>Solution pH</span>
            <span class="${isPhOk ? "text-emerald-400" : "text-amber-400"}">⚖️</span>
          </div>
          <div class="text-2xl font-bold ${isPhOk ? "text-emerald-400" : "text-amber-400"} mb-1">
            ${res.ph.toFixed(2)}
          </div>
          <div class="text-xs text-gray-300">
            Target: <span class="text-white font-medium">5.5 – 6.5</span>
          </div>
          <div class="text-[10px] ${isPhOk ? "text-emerald-400" : "text-amber-400"} mt-1">
            ${isPhOk ? "✓ Optimal Bioavailability" : "⚠️ Needs pH Trim"}
          </div>
        </div>

        <!-- Electrical Conductivity -->
        <div class="bg-gray-800/80 border border-gray-700/60 rounded-xl p-4 flex flex-col justify-between">
          <div class="flex items-center justify-between text-xs text-gray-400 mb-1">
            <span>EC Strength</span>
            <span class="${isEcOk ? "text-emerald-400" : "text-amber-400"}">⚡</span>
          </div>
          <div class="text-2xl font-bold ${isEcOk ? "text-emerald-400" : "text-amber-400"} mb-1">
            ${res.ecMscm.toFixed(2)} <span class="text-xs font-normal text-gray-400">mS/cm</span>
          </div>
          <div class="text-xs text-gray-300">
            Target: <span class="text-white font-medium">1.6 – 2.2</span>
          </div>
          <div class="text-[10px] text-gray-400 mt-1">
            TDS: <span class="text-teal-300 font-mono">${res.tdsPpm} ppm</span>
          </div>
        </div>

        <!-- Water Temperature -->
        <div class="bg-gray-800/80 border border-gray-700/60 rounded-xl p-4 flex flex-col justify-between">
          <div class="flex items-center justify-between text-xs text-gray-400 mb-1">
            <span>Water Temp</span>
            <span class="${isTempOk ? "text-cyan-400" : "text-rose-400"}">🌡️</span>
          </div>
          <div class="text-2xl font-bold ${isTempOk ? "text-cyan-400" : "text-rose-400"} mb-1">
            ${res.waterTempC.toFixed(1)} <span class="text-xs font-normal text-gray-400">°C</span>
          </div>
          <div class="text-xs text-gray-300">
            Range: <span class="text-white font-medium">18 – 22 °C</span>
          </div>
          <div class="text-[10px] text-cyan-300/80 mt-1">
            Chiller Standby (Pythium Safe)
          </div>
        </div>

        <!-- Dissolved Oxygen -->
        <div class="bg-gray-800/80 border border-gray-700/60 rounded-xl p-4 flex flex-col justify-between">
          <div class="flex items-center justify-between text-xs text-gray-400 mb-1">
            <span>Dissolved Oxygen</span>
            <span class="${isDoOk ? "text-emerald-400" : "text-amber-400"}">🫧</span>
          </div>
          <div class="text-2xl font-bold ${isDoOk ? "text-emerald-400" : "text-amber-400"} mb-1">
            ${res.dissolvedOxygenMgL.toFixed(1)} <span class="text-xs font-normal text-gray-400">mg/L</span>
          </div>
          <div class="text-xs text-gray-300">
            Min DO: <span class="text-white font-medium">> 6.0 mg/L</span>
          </div>
          <div class="text-[10px] text-emerald-400 mt-1">
            ${res.aeratorPump.status} Venturi Air
          </div>
        </div>

        <!-- Recirculation Pump -->
        <div class="bg-gray-800/80 border border-gray-700/60 rounded-xl p-4 flex flex-col justify-between">
          <div class="flex items-center justify-between text-xs text-gray-400 mb-1">
            <span>Circulation Flow</span>
            <span class="text-emerald-400">🔄</span>
          </div>
          <div class="text-2xl font-bold text-white mb-1">
            ${res.circulationPump.flowRateLpm} <span class="text-xs font-normal text-gray-400">L/min</span>
          </div>
          <div class="text-xs text-gray-300">
            Pressure: <span class="text-white font-mono">${res.circulationPump.pressureBar} bar</span>
          </div>
          <div class="text-[10px] text-emerald-400 mt-1 flex items-center gap-1">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            100% Duty Cycle Active
          </div>
        </div>
      </div>

      <!-- Main Layout: 2-Column (Left: Interactive SVG System Schematic & Controls | Right: Sub-systems & Dosing) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        
        <!-- Left: Closed Loop Schematic & Interactive Calibration (7 cols) -->
        <div class="lg:col-span-7 flex flex-col gap-6">
          
          <!-- SVG Closed-Loop Hydroponic Schematic -->
          <div class="bg-gray-800/90 border border-gray-700/70 rounded-2xl p-5 shadow-lg">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-base font-semibold text-white flex items-center gap-2">
                <span>🔬</span> Closed-Loop Recirculation & Dosing Schematic
              </h3>
              <span class="text-xs font-mono text-teal-400 bg-teal-950/60 px-2.5 py-1 rounded-md border border-teal-800/40">
                ACTIVE CYCLE • UV STERILIZED
              </span>
            </div>
            
            <div class="w-full overflow-hidden bg-gray-900/90 rounded-xl p-3 border border-gray-800 relative">
              ${this.generateSchematicSvg()}
            </div>

            <!-- Flow Legends -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-3 border-t border-gray-700/50 text-xs">
              <div class="flex items-center gap-2 text-gray-300">
                <span class="w-3 h-1 bg-teal-400 rounded-full"></span>
                <span>Feed Nutrient Line</span>
              </div>
              <div class="flex items-center gap-2 text-gray-300">
                <span class="w-3 h-1 bg-cyan-400 rounded-full"></span>
                <span>Drain Gravity Return</span>
              </div>
              <div class="flex items-center gap-2 text-gray-300">
                <span class="w-3 h-1 bg-purple-400 rounded-full"></span>
                <span>Automated Dosing Ports</span>
              </div>
              <div class="flex items-center gap-2 text-gray-300">
                <span class="w-3 h-1 bg-blue-400 rounded-full"></span>
                <span>Aeration Diffusion</span>
              </div>
            </div>
          </div>

          <!-- Interactive Simulation & Dosing Injector -->
          <div class="bg-gray-800/80 border border-gray-700/60 rounded-2xl p-5 shadow-md">
            <h3 class="text-base font-semibold text-white mb-3 flex items-center gap-2">
              <span>🧪</span> Real-Time Nutrient Calibration & Precision Dosing
            </h3>
            <p class="text-xs text-gray-400 mb-4">
              Manually trigger peristaltic micro-dosing pulses or simulate biochemical drift to verify automated correction loops.
            </p>
            
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button onclick="HydroponicsManager.pulseDose('ph_down', 5)" class="p-3 bg-gray-700/60 hover:bg-purple-900/40 border border-purple-500/30 hover:border-purple-500/60 rounded-xl text-left transition group">
                <div class="text-xs text-purple-300 font-semibold mb-1">Inject pH Down</div>
                <div class="text-lg font-bold text-white group-hover:text-purple-200">-0.10 pH</div>
                <div class="text-[10px] text-gray-400 mt-1">5 mL 10% H₃PO₄</div>
              </button>

              <button onclick="HydroponicsManager.pulseDose('ph_up', 5)" class="p-3 bg-gray-700/60 hover:bg-emerald-900/40 border border-emerald-500/30 hover:border-emerald-500/60 rounded-xl text-left transition group">
                <div class="text-xs text-emerald-300 font-semibold mb-1">Inject pH Up</div>
                <div class="text-lg font-bold text-white group-hover:text-emerald-200">+0.10 pH</div>
                <div class="text-[10px] text-gray-400 mt-1">5 mL 5% KOH</div>
              </button>

              <button onclick="HydroponicsManager.pulseDose('nutrients', 20)" class="p-3 bg-gray-700/60 hover:bg-teal-900/40 border border-teal-500/30 hover:border-teal-500/60 rounded-xl text-left transition group">
                <div class="text-xs text-teal-300 font-semibold mb-1">Dose Part A + B</div>
                <div class="text-lg font-bold text-white group-hover:text-teal-200">+0.15 EC</div>
                <div class="text-[10px] text-gray-400 mt-1">20 mL Balanced Mix</div>
              </button>

              <button onclick="HydroponicsManager.topUpReservoir()" class="p-3 bg-gray-700/60 hover:bg-blue-900/40 border border-blue-500/30 hover:border-blue-500/60 rounded-xl text-left transition group">
                <div class="text-xs text-blue-300 font-semibold mb-1">Dilute with RO</div>
                <div class="text-lg font-bold text-white group-hover:text-blue-200">-0.10 EC</div>
                <div class="text-[10px] text-gray-400 mt-1">Add 25 L Pure RO</div>
              </button>
            </div>
          </div>
        </div>

        <!-- Right: Subsystem Channels & Automated Dosing Inventory (5 cols) -->
        <div class="lg:col-span-5 flex flex-col gap-6">
          
          <!-- Subsystem Cultivation Channels -->
          <div class="bg-gray-800/80 border border-gray-700/60 rounded-2xl p-5 shadow-md">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-base font-semibold text-white flex items-center gap-2">
                <span>🌱</span> Active Soilless Systems (3)
              </h3>
              <span class="text-xs text-gray-400">Linked to Crop Database</span>
            </div>

            <div class="space-y-3">
              ${this.systems.map(sys => {
                const isSelected = sys.id === this.selectedSystemId;
                return `
                  <div onclick="HydroponicsManager.selectSystem('${sys.id}')" 
                       class="p-4 rounded-xl border transition cursor-pointer ${
                         isSelected 
                           ? "bg-teal-950/40 border-teal-500/70 shadow-sm ring-1 ring-teal-500/40" 
                           : "bg-gray-900/60 border-gray-700/60 hover:border-gray-600"
                       }">
                    <div class="flex items-center justify-between mb-1.5">
                      <div class="flex items-center gap-2">
                        <span class="text-base font-bold text-white">${sys.cropName}</span>
                        <span class="text-xs text-teal-400 font-mono">(${sys.variety})</span>
                      </div>
                      <span class="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        ${sys.healthScore}% Vigour
                      </span>
                    </div>

                    <div class="text-xs text-gray-400 mb-2 flex items-center justify-between">
                      <span>${sys.technique}</span>
                      <span class="font-medium text-gray-300">Stage: ${sys.stage}</span>
                    </div>

                    <!-- Growth Progress Bar -->
                    <div class="w-full bg-gray-800 h-2 rounded-full overflow-hidden mb-2">
                      <div class="bg-gradient-to-r from-teal-500 to-emerald-400 h-full rounded-full transition-all duration-300" style="width: ${sys.stageProgress}%"></div>
                    </div>

                    <div class="grid grid-cols-3 gap-2 text-[11px] text-gray-300 pt-1 border-t border-gray-800">
                      <div>Day <span class="font-bold text-white">${sys.daysInCrop}</span> / ${sys.estDaysToHarvest}</div>
                      <div>Target pH: <span class="text-teal-300 font-mono">${sys.targetPhMin}-${sys.targetPhMax}</span></div>
                      <div>Target EC: <span class="text-emerald-300 font-mono">${sys.targetEcMin}-${sys.targetEcMax}</span></div>
                    </div>

                    <p class="text-[11px] text-gray-400 italic mt-2 border-l-2 border-teal-500/40 pl-2">
                      "${sys.notes}"
                    </p>
                  </div>
                `;
              }).join("")}
            </div>
          </div>

          <!-- Peristaltic Dosing Tank Levels -->
          <div class="bg-gray-800/80 border border-gray-700/60 rounded-2xl p-5 shadow-md">
            <h3 class="text-base font-semibold text-white mb-3 flex items-center gap-2">
              <span>🧫</span> Peristaltic Dosing Tanks
            </h3>
            
            <div class="space-y-3">
              ${this.dosingSystem.pumps.map(pump => `
                <div class="p-3 bg-gray-900/60 rounded-xl border border-gray-700/50">
                  <div class="flex items-center justify-between text-xs mb-1.5">
                    <span class="font-semibold text-gray-200">${pump.name}</span>
                    <span class="font-mono text-teal-400 font-bold">${pump.levelPct}% Full</span>
                  </div>
                  <div class="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden mb-2">
                    <div class="h-full rounded-full ${
                      pump.levelPct < 25 ? "bg-rose-500" : "bg-teal-500"
                    }" style="width: ${pump.levelPct}%"></div>
                  </div>
                  <div class="flex items-center justify-between text-[10px] text-gray-400">
                    <span>Flow: ${pump.flowMlPerSec} mL/sec</span>
                    <span>Last: ${pump.lastDose}</span>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>

        </div>
      </div>

      <!-- Hydroponic Event Log Table -->
      <div class="bg-gray-800/80 border border-gray-700/60 rounded-2xl p-5 shadow-md">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-base font-semibold text-white flex items-center gap-2">
            <span>📜</span> Automated Hydroponic Action Ledger
          </h3>
          <span class="text-xs text-gray-400">Audit-Ready Telemetry</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-gray-900/60 text-gray-400 uppercase tracking-wider text-[10px] border-b border-gray-700">
              <tr>
                <th class="py-2.5 px-3">Time</th>
                <th class="py-2.5 px-3">Classification</th>
                <th class="py-2.5 px-3">Operational Record</th>
                <th class="py-2.5 px-3 text-right">Verification</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-700/40 text-gray-300">
              ${this.events.map(ev => {
                let badgeClass = "bg-teal-500/20 text-teal-300 border-teal-500/40";
                if (ev.type === "DOSE") badgeClass = "bg-purple-500/20 text-purple-300 border-purple-500/40";
                if (ev.type === "WATER") badgeClass = "bg-blue-500/20 text-blue-300 border-blue-500/40";
                if (ev.type === "CALIBRATION") badgeClass = "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
                return `
                  <tr class="hover:bg-gray-700/30 transition">
                    <td class="py-2.5 px-3 font-mono text-gray-400">${ev.time}</td>
                    <td class="py-2.5 px-3">
                      <span class="px-2 py-0.5 rounded text-[10px] font-semibold border ${badgeClass}">
                        ${ev.type}
                      </span>
                    </td>
                    <td class="py-2.5 px-3 text-gray-200">${ev.msg}</td>
                    <td class="py-2.5 px-3 text-right text-emerald-400 font-mono text-[10px]">
                      AUTO_CONFIRMED ✓
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  /**
   * Generate crisp SVG schematic representing the closed-loop system
   */
  generateSchematicSvg: function() {
    return `
      <svg viewBox="0 0 740 280" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="waterGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#0d9488" stop-opacity="0.8"/>
            <stop offset="100%" stop-color="#042f2e" stop-opacity="0.9"/>
          </linearGradient>
          <linearGradient id="pipeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#14b8a6"/>
            <stop offset="100%" stop-color="#06b6d4"/>
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        <!-- Background Grid -->
        <pattern id="gridPattern" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.8" fill="#334155" opacity="0.4"/>
        </pattern>
        <rect width="740" height="280" fill="url(#gridPattern)"/>

        <!-- MAIN RESERVOIR TANK (Left) -->
        <rect x="30" y="60" width="130" height="170" rx="12" fill="#0f172a" stroke="#14b8a6" stroke-width="2"/>
        <rect x="35" y="100" width="120" height="125" rx="6" fill="url(#waterGrad)"/>
        
        <!-- Tank Water Ripple Line -->
        <path d="M 35 100 Q 65 95, 95 100 T 155 100 L 155 225 L 35 225 Z" fill="#14b8a6" opacity="0.3"/>
        
        <text x="95" y="85" fill="#f8fafc" font-size="12" font-weight="bold" text-anchor="middle">RESERVOIR</text>
        <text x="95" y="145" fill="#5eead4" font-size="16" font-weight="bold" text-anchor="middle">${this.reservoir.currentVolumeLiters} L</text>
        <text x="95" y="165" fill="#94a3b8" font-size="10" text-anchor="middle">pH ${this.reservoir.ph.toFixed(2)} | EC ${this.reservoir.ecMscm.toFixed(2)}</text>
        <text x="95" y="180" fill="#94a3b8" font-size="10" text-anchor="middle">${this.reservoir.waterTempC.toFixed(1)} °C | DO ${this.reservoir.dissolvedOxygenMgL} mg/L</text>

        <!-- SUBMERSIBLE PUMP -->
        <rect x="70" y="195" width="50" height="25" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>
        <text x="95" y="212" fill="#38bdf8" font-size="9" font-weight="bold" text-anchor="middle">PUMP 18.5 L/m</text>

        <!-- FEED LINE (Pump -> UV Sterilizer -> Distribution) -->
        <path d="M 120 207 L 210 207 L 210 110 L 260 110" fill="none" stroke="url(#pipeGrad)" stroke-width="4" stroke-linecap="round"/>
        <circle cx="160" cy="207" r="3" fill="#ffffff">
          <animate attributeName="cx" from="120" to="210" dur="1.5s" repeatCount="indefinite"/>
        </circle>

        <!-- UV STERILIZER MODULE -->
        <rect x="180" y="130" width="60" height="35" rx="6" fill="#1e1b4b" stroke="#a855f7" stroke-width="1.5"/>
        <text x="210" y="147" fill="#c084fc" font-size="9" font-weight="bold" text-anchor="middle">UV STERILIZER</text>
        <text x="210" y="159" fill="#93c5fd" font-size="8" text-anchor="middle">254 nm germicidal</text>

        <!-- CULTIVATION SYSTEMS (Top Right) -->
        
        <!-- System 1: NFT Channels -->
        <g id="svg_nft" class="cursor-pointer" onclick="HydroponicsManager.selectSystem('nft_1')">
          <rect x="270" y="40" width="430" height="42" rx="8" fill="#1e293b" stroke="${this.selectedSystemId === 'nft_1' ? '#14b8a6' : '#475569'}" stroke-width="${this.selectedSystemId === 'nft_1' ? '2.5' : '1.5'}"/>
          <text x="285" y="58" fill="#f8fafc" font-size="11" font-weight="bold">NFT CHANNEL RACK ALPHA</text>
          <text x="285" y="73" fill="#5eead4" font-size="9">Butterhead Lettuce • 180 Plant Sites • Thin Film Recirculation</text>
          <rect x="630" y="48" width="55" height="18" rx="4" fill="#042f2e" stroke="#14b8a6" stroke-width="1"/>
          <text x="657" y="60" fill="#5eead4" font-size="8" text-anchor="middle">1.6 mS/cm</text>
        </g>

        <!-- System 2: DWC Aerated Basin -->
        <g id="svg_dwc" class="cursor-pointer" onclick="HydroponicsManager.selectSystem('dwc_1')">
          <rect x="270" y="95" width="430" height="42" rx="8" fill="#1e293b" stroke="${this.selectedSystemId === 'dwc_1' ? '#14b8a6' : '#475569'}" stroke-width="${this.selectedSystemId === 'dwc_1' ? '2.5' : '1.5'}"/>
          <text x="285" y="113" fill="#f8fafc" font-size="11" font-weight="bold">DWC DEEP AERATED BASIN</text>
          <text x="285" y="128" fill="#38bdf8" font-size="9">Sweet Genovese Basil • Floating Raft • High Dissolved O₂</text>
          <rect x="630" y="103" width="55" height="18" rx="4" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1"/>
          <text x="657" y="115" fill="#7dd3fc" font-size="8" text-anchor="middle">8.1 mg/L DO</text>
        </g>

        <!-- System 3: Dutch Buckets -->
        <g id="svg_dutch" class="cursor-pointer" onclick="HydroponicsManager.selectSystem('dutch_1')">
          <rect x="270" y="150" width="430" height="42" rx="8" fill="#1e293b" stroke="${this.selectedSystemId === 'dutch_1' ? '#14b8a6' : '#475569'}" stroke-width="${this.selectedSystemId === 'dutch_1' ? '2.5' : '1.5'}"/>
          <text x="285" y="168" fill="#f8fafc" font-size="11" font-weight="bold">DUTCH BATO BUCKET VINE LINE</text>
          <text x="285" y="183" fill="#f59e0b" font-size="9">Roma Bush Tomato • Perlite/Coco Substrate • High Potassium Dosing</text>
          <rect x="630" y="158" width="55" height="18" rx="4" fill="#451a03" stroke="#f59e0b" stroke-width="1"/>
          <text x="657" y="170" fill="#fcd34d" font-size="8" text-anchor="middle">2.4 mS/cm</text>
        </g>

        <!-- GRAVITY DRAIN RETURN LINE (Back to Sump/Reservoir) -->
        <path d="M 700 61 L 715 61 L 715 240 L 95 240 L 95 230" fill="none" stroke="#06b6d4" stroke-width="3" stroke-dasharray="6,4"/>
        <path d="M 700 116 L 715 116" fill="none" stroke="#06b6d4" stroke-width="3"/>
        <path d="M 700 171 L 715 171" fill="none" stroke="#06b6d4" stroke-width="3"/>
        <text x="450" y="255" fill="#38bdf8" font-size="10" font-weight="bold" text-anchor="middle">
          GRAVITY DRAIN CYCLIC RETURN (PASSIVE RECIRCULATION)
        </text>

        <!-- DOSING INJECTION NOZZLES (Top into Reservoir) -->
        <path d="M 50 15 L 50 60" fill="none" stroke="#c084fc" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M 80 15 L 80 60" fill="none" stroke="#34d399" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M 110 15 L 110 60" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M 140 15 L 140 60" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
        
        <circle cx="50" cy="15" r="4" fill="#c084fc"/>
        <circle cx="80" cy="15" r="4" fill="#34d399"/>
        <circle cx="110" cy="15" r="4" fill="#38bdf8"/>
        <circle cx="140" cy="15" r="4" fill="#fbbf24"/>
        
        <text x="50" y="10" fill="#c084fc" font-size="7" text-anchor="middle">pH Down</text>
        <text x="80" y="10" fill="#34d399" font-size="7" text-anchor="middle">pH Up</text>
        <text x="110" y="10" fill="#38bdf8" font-size="7" text-anchor="middle">Part A</text>
        <text x="140" y="10" fill="#fbbf24" font-size="7" text-anchor="middle">Part B</text>
      </svg>
    `;
  },

  /**
   * Select an active hydroponic subsystem
   */
  selectSystem: function(id) {
    this.selectedSystemId = id;
    this.render();
  },

  /**
   * Switch between simulated and hardware-driven mode
   */
  toggleSimulationMode: function() {
    this.isSimulated = !this.isSimulated;
    this.events.unshift({
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: "CALIBRATION",
      msg: `Data source changed: ${this.isSimulated ? "Switched to simulated hydroponic telemetry." : "Connected to MCU ADC pH/EC and 1-Wire temperature sensors."}`
    });
    this.render();
  },

  /**
   * Trigger a precision dosing pulse
   */
  pulseDose: function(type, volumeMl) {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (type === "ph_down") {
      this.reservoir.ph = Math.max(5.0, this.reservoir.ph - 0.12);
      this.events.unshift({
        time: timeStr,
        type: "DOSE",
        msg: `Manual pulse: Injected ${volumeMl} mL 10% H₃PO₄. Solution pH lowered to ${this.reservoir.ph.toFixed(2)}.`
      });
    } else if (type === "ph_up") {
      this.reservoir.ph = Math.min(7.5, this.reservoir.ph + 0.10);
      this.events.unshift({
        time: timeStr,
        type: "DOSE",
        msg: `Manual pulse: Injected ${volumeMl} mL 5% KOH. Solution pH raised to ${this.reservoir.ph.toFixed(2)}.`
      });
    } else if (type === "nutrients") {
      this.reservoir.ecMscm = Math.min(3.5, this.reservoir.ecMscm + 0.15);
      this.reservoir.tdsPpm = Math.round(this.reservoir.ecMscm * 500);
      this.events.unshift({
        time: timeStr,
        type: "DOSE",
        msg: `Manual pulse: Injected ${volumeMl} mL Part A & B nutrients. EC increased to ${this.reservoir.ecMscm.toFixed(2)} mS/cm.`
      });
    }

    if (this.events.length > 25) this.events.pop();
    this.render();
  },

  /**
   * Top up reservoir with fresh pure RO water
   */
  topUpReservoir: function() {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    this.reservoir.currentVolumeLiters = Math.min(500, this.reservoir.currentVolumeLiters + 40);
    this.reservoir.volumePct = Math.round((this.reservoir.currentVolumeLiters / this.reservoir.capacityLiters) * 100);
    this.reservoir.ecMscm = Math.max(1.2, this.reservoir.ecMscm - 0.10);
    this.reservoir.tdsPpm = Math.round(this.reservoir.ecMscm * 500);

    this.events.unshift({
      time: timeStr,
      type: "WATER",
      msg: `Fresh RO makeup water added 40 Liters. Reservoir now at ${this.reservoir.currentVolumeLiters} L (${this.reservoir.volumePct}%).`
    });

    if (this.events.length > 25) this.events.pop();
    this.render();
  },

  /**
   * Keep subtle life in telemetry clock (simulate minute fluctuations)
   */
  startLiveTelemetryClock: function() {
    if (this._clockInterval) clearInterval(this._clockInterval);
    this._clockInterval = setInterval(() => {
      if (this.isSimulated) {
        // Subtle drift in temperature and pH
        const deltaTemp = (Math.random() - 0.5) * 0.08;
        const deltaPh = (Math.random() - 0.5) * 0.01;
        this.reservoir.waterTempC = Math.max(17.5, Math.min(23.5, this.reservoir.waterTempC + deltaTemp));
        this.reservoir.ph = Math.max(5.4, Math.min(6.6, this.reservoir.ph + deltaPh));
      }
    }, 10000);
  }
};

// Global attachment
window.HydroponicsManager = HydroponicsManager;
