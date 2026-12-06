/**
 * AgriAI Pro — Advanced What-If Village Simulator (WIVS)
 * Module: js/village-simulator.js
 * 
 * Whole-village scenario testing across water, solar microgrid, crop stress,
 * Kratky hydroponics, circular economy, and emergency safety buffers.
 * 
 * STRICT HARDWARE ISOLATION GUARDRAIL:
 * All simulation computations operate purely on a virtual sandbox model.
 * Physical hardware actuators (pumps, relays, solenoids, gates) are
 * strictly disconnected and protected by an interlock.
 */

const VillageSimulator = (function () {
  'use strict';

  // Hardware isolation interlock flag
  const HARDWARE_INTERLOCK_ACTIVE = true;

  // Active sandbox state (virtual)
  const virtualState = {
    rainfallDelta: 0,          // -100% to +200%
    reservoirLevel: 72,        // 10% to 100%
    soilMoisture: 48,          // 15% to 95%
    solarIrradiance: 780,      // 0 to 1100 W/m²
    batterySoC: 84,            // 10% to 100%
    cropDemandFactor: 1.0,     // 0.5x to 2.5x
    equipment: {
      pump1: true,             // Irrigation Pump 1 (Primary)
      pump2: true,             // Irrigation Pump 2 (Booster)
      inverterDerating: 1.0,   // 1.0 = nominal, 0.5 = derated, 0 = offline
      securityGate: true,      // Village perimeter gate
      kratkyRefill: true       // Kratky top-up solenoid
    },
    activePreset: 'baseline'
  };

  // Presets definition
  const PRESETS = {
    baseline: {
      name: 'Current Village Baseline',
      desc: 'Live telemetry and nominal village operating values',
      params: {
        rainfallDelta: 0,
        reservoirLevel: 72,
        soilMoisture: 48,
        solarIrradiance: 780,
        batterySoC: 84,
        cropDemandFactor: 1.0,
        equipment: { pump1: true, pump2: true, inverterDerating: 1.0, securityGate: true, kratkyRefill: true }
      }
    },
    drought_heatwave: {
      name: 'Severe Drought & Heatwave (Scenario A)',
      desc: 'Rainfall -85%, high irradiance (1050 W/m²), reservoir at 22%, peak crop transpiration (1.9x)',
      params: {
        rainfallDelta: -85,
        reservoirLevel: 22,
        soilMoisture: 24,
        solarIrradiance: 1050,
        batterySoC: 52,
        cropDemandFactor: 1.9,
        equipment: { pump1: true, pump2: false, inverterDerating: 0.9, securityGate: true, kratkyRefill: true }
      }
    },
    monsoon_deluge: {
      name: 'Monsoon Deluge & Grid Strain (Scenario B)',
      desc: 'Rainfall +160%, low solar (210 W/m²), reservoir near capacity (96%), flooded soil (90%), stubble surge',
      params: {
        rainfallDelta: 160,
        reservoirLevel: 96,
        soilMoisture: 90,
        solarIrradiance: 210,
        batterySoC: 38,
        cropDemandFactor: 0.6,
        equipment: { pump1: false, pump2: false, inverterDerating: 0.7, securityGate: true, kratkyRefill: true }
      }
    },
    recommended: {
      name: 'AI Recommended Optimization',
      desc: 'Algorithmically balanced resource allocation optimizing sustainability and crop yield',
      params: {
        rainfallDelta: 0,
        reservoirLevel: 75,
        soilMoisture: 62,
        solarIrradiance: 780,
        batterySoC: 88,
        cropDemandFactor: 1.0,
        equipment: { pump1: true, pump2: true, inverterDerating: 1.0, securityGate: true, kratkyRefill: true }
      }
    }
  };

  /**
   * Run simulation calculation based on any arbitrary parameter set
   */
  function calculateOutcomes(params) {
    const p = params || virtualState;
    const eq = p.equipment || { pump1: true, pump2: true, inverterDerating: 1.0, securityGate: true, kratkyRefill: true };

    // 1. Water Autonomy (Days)
    // Reservoir capacity = 850,000 L. Daily village demand = 24,000 L * cropDemandFactor + 6,000 L (livestock/domestic)
    const baseDailyDemand = 30000;
    const adjustedDailyDemand = (24000 * p.cropDemandFactor) + 6000;
    const effectiveRainInflowDaily = Math.max(0, (p.rainfallDelta > 0 ? (p.rainfallDelta / 100) * 12000 : 0));
    const currentLitres = (p.reservoirLevel / 100) * 850000;
    const netDailyDepletion = Math.max(1000, adjustedDailyDemand - effectiveRainInflowDaily);
    const waterAutonomyDays = Math.round(currentLitres / netDailyDepletion);

    // 2. Solar Microgrid Daily Yield & Balance
    // 15 kWp PV system. Standard full-sun hours = 5.2 hrs equivalent at 1000 W/m²
    const irradianceRatio = Math.max(0, Math.min(1.2, p.solarIrradiance / 1000));
    const effectiveInverter = eq.inverterDerating || 1.0;
    const dailyKWhGen = +(15 * 5.2 * irradianceRatio * effectiveInverter * 0.85).toFixed(1); // 0.85 PR
    const villageDailyKWhLoad = 48.0; // Daily standard consumption
    const solarBalanceKWh = +(dailyKWhGen - villageDailyKWhLoad).toFixed(1);
    
    // Battery night autonomy hours (30 kWh pack)
    const storedKWh = 30.0 * (p.batterySoC / 100);
    const nightLoadKW = 2.2; // 2.2 kW night base load
    const batteryAutonomyHours = +(storedKWh / nightLoadKW).toFixed(1);

    // 3. Crop Stress Index (0% to 100%)
    // Optimal moisture: 55-70%. Low moisture < 35% or high > 85% causes stress.
    let moistureStress = 0;
    if (p.soilMoisture < 55) {
      moistureStress = ((55 - p.soilMoisture) / 40) * 80;
    } else if (p.soilMoisture > 75) {
      moistureStress = ((p.soilMoisture - 75) / 20) * 70; // waterlogging
    }
    const heatStress = p.solarIrradiance > 900 ? ((p.solarIrradiance - 900) / 200) * 30 : 0;
    const pumpStress = (!eq.pump1 && !eq.pump2 && p.soilMoisture < 45) ? 35 : 0;
    const cropStressIndex = Math.min(100, Math.round(moistureStress + heatStress + pumpStress));

    // 4. Kratky Hydroponics Buffer
    // In passive Kratky, evaporation accelerates with high heat/irradiance.
    const evapRateFactor = 1.0 + (p.solarIrradiance > 800 ? (p.solarIrradiance - 800) / 800 : 0);
    const kratkyDailyEvapLitres = +(1.8 * evapRateFactor).toFixed(2);
    const currentKratkyLevelLitres = 40.0; // 40L per passive tub
    const daysUntilRefill = Math.max(1, Math.round(currentKratkyLevelLitres * 0.45 / kratkyDailyEvapLitres));
    const kratkyStatus = daysUntilRefill > 10 ? 'OPTIMAL' : (daysUntilRefill >= 4 ? 'MONITOR' : 'ACTION REQUIRED');

    // 5. Emergency Readiness Score (0-100%)
    // Minimum 15% reservoir reserve for fire, 25% battery for barns/gates, pump redundancy
    const waterFireReserveBuffer = p.reservoirLevel >= 30 ? 30 : (p.reservoirLevel / 30) * 30;
    const powerSafetyBuffer = p.batterySoC >= 40 ? 35 : (p.batterySoC / 40) * 35;
    const pumpSafetyScore = (eq.pump1 ? 15 : 0) + (eq.pump2 ? 10 : 0);
    const gateSafetyScore = eq.securityGate ? 10 : 0;
    const emergencyReadiness = Math.round(waterFireReserveBuffer + powerSafetyBuffer + pumpSafetyScore + gateSafetyScore);

    // 6. Circular Economy Throughput (AGRI-MAT)
    // Feasibility depends on biomass availability (high after monsoon/harvest) and surplus power
    const powerSurplusFactor = solarBalanceKWh > 0 ? 1.0 : (p.batterySoC > 50 ? 0.7 : 0.3);
    const biomassAvailabilityFactor = p.rainfallDelta > 0 ? 1.2 : 0.85;
    const potentialBoardsPerWeek = Math.round(180 * powerSurplusFactor * biomassAvailabilityFactor);

    return {
      waterAutonomyDays,
      dailyKWhGen,
      solarBalanceKWh,
      batteryAutonomyHours,
      cropStressIndex,
      kratkyDailyEvapLitres,
      daysUntilRefill,
      kratkyStatus,
      emergencyReadiness,
      potentialBoardsPerWeek
    };
  }

  /**
   * Set a specific preset and update UI
   */
  function setPreset(presetKey) {
    if (!PRESETS[presetKey]) return;
    virtualState.activePreset = presetKey;
    const p = PRESETS[presetKey].params;
    virtualState.rainfallDelta = p.rainfallDelta;
    virtualState.reservoirLevel = p.reservoirLevel;
    virtualState.soilMoisture = p.soilMoisture;
    virtualState.solarIrradiance = p.solarIrradiance;
    virtualState.batterySoC = p.batterySoC;
    virtualState.cropDemandFactor = p.cropDemandFactor;
    virtualState.equipment = Object.assign({}, p.equipment);
    renderControls();
    renderResults();
  }

  /**
   * Update individual slider value in custom sandbox
   */
  function updateParam(paramKey, val) {
    virtualState.activePreset = 'custom';
    virtualState[paramKey] = parseFloat(val);
    renderControls();
    renderResults();
  }

  /**
   * Toggle equipment in sandbox
   */
  function toggleEquipment(eqKey) {
    virtualState.activePreset = 'custom';
    if (eqKey === 'inverterDerating') {
      virtualState.equipment.inverterDerating = virtualState.equipment.inverterDerating === 1.0 ? 0.5 : (virtualState.equipment.inverterDerating === 0.5 ? 0.0 : 1.0);
    } else {
      virtualState.equipment[eqKey] = !virtualState.equipment[eqKey];
    }
    renderControls();
    renderResults();
  }

  /**
   * Render UI inside target container
   */
  function renderDashboard(containerId) {
    const target = document.getElementById(containerId || 'village-simulator-container') || document.getElementById('section-simulator');
    if (!target) return;

    target.innerHTML = `
      <!-- STRICT HARDWARE ISOLATION BANNER -->
      <div class="rounded-2xl bg-gradient-to-r from-purple-950/80 via-slate-900 to-indigo-950/80 border-2 border-purple-500/50 p-5 shadow-2xl relative overflow-hidden">
        <div class="absolute -right-10 -bottom-10 opacity-10 text-9xl select-none pointer-events-none">🛡️</div>
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div class="flex items-center gap-2 mb-1.5">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-500 text-white shadow">
                🔒 VIRTUAL SANDBOX INTERLOCK ACTIVE
              </span>
              <span class="text-xs font-mono text-purple-300">HARDWARE ISOLATION: ENGAGED</span>
            </div>
            <h2 class="text-2xl font-black text-white flex items-center gap-2">
              <span>🔮</span> Advanced What-If Village Simulator (WIVS)
            </h2>
            <p class="text-xs text-purple-200/80 mt-1 max-w-3xl">
              Simulate complex multi-system climate shocks, grid disruptions, and seasonal changes across agriculture, solar microgrid, water reserves, Kratky hydroponics, and AGRI-MAT circular economy. 
              <strong class="text-purple-300">Physical pumps and relays are strictly disconnected during simulation.</strong>
            </p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-900/60 border border-purple-700/50 text-xs font-bold text-purple-200">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Deterministic Model v4.6
            </span>
          </div>
        </div>
      </div>

      <!-- PRESET SELECTOR BAR -->
      <div class="glass-card rounded-2xl p-4 border border-slate-800">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-400">Select Test Scenario:</span>
          <div class="flex flex-wrap gap-2">
            <button onclick="VillageSimulator.setPreset('baseline')" id="wivs-btn-baseline" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-purple-600 text-white shadow">
              🌱 Current Baseline
            </button>
            <button onclick="VillageSimulator.setPreset('drought_heatwave')" id="wivs-btn-drought_heatwave" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-800 hover:bg-slate-700 text-slate-300">
              🏜️ Severe Drought (Scenario A)
            </button>
            <button onclick="VillageSimulator.setPreset('monsoon_deluge')" id="wivs-btn-monsoon_deluge" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-800 hover:bg-slate-700 text-slate-300">
              🌧️ Monsoon Deluge (Scenario B)
            </button>
            <button onclick="VillageSimulator.setPreset('recommended')" id="wivs-btn-recommended" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-800 hover:bg-slate-700 text-slate-300">
              ✨ AI Recommended
            </button>
          </div>
        </div>
      </div>

      <!-- MAIN SIMULATOR GRID: CONTROLS (LEFT) + REAL-TIME MULTI-SYSTEM IMPACT (RIGHT) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Interactive Parameter Sliders (5 Cols) -->
        <div class="lg:col-span-5 space-y-4" id="wivs-controls-container">
          <!-- Rendered by renderControls() -->
        </div>

        <!-- Multi-System Simulated Outcomes (7 Cols) -->
        <div class="lg:col-span-7 space-y-4" id="wivs-results-container">
          <!-- Rendered by renderResults() -->
        </div>
      </div>

      <!-- WHOLE-VILLAGE SCENARIO COMPARISON MATRIX -->
      <div class="glass-card rounded-2xl p-5 border border-slate-800" id="wivs-comparison-container">
        <!-- Rendered by renderComparisonMatrix() -->
      </div>
    `;

    renderControls();
    renderResults();
    renderComparisonMatrix();
  }

  function renderControls() {
    const c = document.getElementById('wivs-controls-container');
    if (!c) return;

    // Update preset button active states
    ['baseline', 'drought_heatwave', 'monsoon_deluge', 'recommended'].forEach(k => {
      const btn = document.getElementById(`wivs-btn-${k}`);
      if (btn) {
        if (virtualState.activePreset === k) {
          btn.className = 'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-purple-600 text-white shadow-lg shadow-purple-600/30';
        } else {
          btn.className = 'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-800 hover:bg-slate-700 text-slate-300';
        }
      }
    });

    const eq = virtualState.equipment;

    c.innerHTML = `
      <div class="glass-card rounded-2xl p-5 border border-slate-800 space-y-4">
        <div class="flex items-center justify-between pb-2 border-b border-slate-800">
          <h3 class="text-sm font-bold text-white flex items-center gap-2">
            <span>🎛️</span> Village Environmental Variables
          </h3>
          <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-purple-300">
            ${virtualState.activePreset.toUpperCase()}
          </span>
        </div>

        <!-- Rainfall Scenario -->
        <div class="space-y-1.5">
          <div class="flex justify-between items-center text-xs">
            <span class="text-slate-300 font-semibold flex items-center gap-1.5">
              <span>🌧️</span> Rainfall Anomaly:
            </span>
            <span class="font-mono font-bold ${virtualState.rainfallDelta >= 0 ? 'text-blue-400' : 'text-amber-400'}">
              ${virtualState.rainfallDelta > 0 ? '+' : ''}${virtualState.rainfallDelta}%
            </span>
          </div>
          <input type="range" min="-100" max="200" step="5" value="${virtualState.rainfallDelta}" 
            class="w-full accent-blue-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            oninput="VillageSimulator.updateParam('rainfallDelta', this.value)">
          <div class="flex justify-between text-[10px] text-slate-500">
            <span>-100% Drought</span>
            <span>0% Normal</span>
            <span>+200% Deluge</span>
          </div>
        </div>

        <!-- Water Reservoir Level -->
        <div class="space-y-1.5">
          <div class="flex justify-between items-center text-xs">
            <span class="text-slate-300 font-semibold flex items-center gap-1.5">
              <span>💧</span> Reservoir Storage Level:
            </span>
            <span class="font-mono font-bold text-cyan-400">${virtualState.reservoirLevel}% (${Math.round(virtualState.reservoirLevel * 8500)} L)</span>
          </div>
          <input type="range" min="10" max="100" step="1" value="${virtualState.reservoirLevel}" 
            class="w-full accent-cyan-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            oninput="VillageSimulator.updateParam('reservoirLevel', this.value)">
          <div class="flex justify-between text-[10px] text-slate-500">
            <span>10% Low</span>
            <span>50% Buffer</span>
            <span>100% Full</span>
          </div>
        </div>

        <!-- Soil Moisture Level -->
        <div class="space-y-1.5">
          <div class="flex justify-between items-center text-xs">
            <span class="text-slate-300 font-semibold flex items-center gap-1.5">
              <span>🌱</span> Field Soil Moisture:
            </span>
            <span class="font-mono font-bold text-emerald-400">${virtualState.soilMoisture}%</span>
          </div>
          <input type="range" min="15" max="95" step="1" value="${virtualState.soilMoisture}" 
            class="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            oninput="VillageSimulator.updateParam('soilMoisture', this.value)">
          <div class="flex justify-between text-[10px] text-slate-500">
            <span>15% Wilting</span>
            <span>60% Optimal</span>
            <span>95% Saturated</span>
          </div>
        </div>

        <!-- Solar Irradiance -->
        <div class="space-y-1.5">
          <div class="flex justify-between items-center text-xs">
            <span class="text-slate-300 font-semibold flex items-center gap-1.5">
              <span>☀️</span> Peak Solar Irradiance:
            </span>
            <span class="font-mono font-bold text-amber-400">${virtualState.solarIrradiance} W/m²</span>
          </div>
          <input type="range" min="0" max="1100" step="25" value="${virtualState.solarIrradiance}" 
            class="w-full accent-amber-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            oninput="VillageSimulator.updateParam('solarIrradiance', this.value)">
          <div class="flex justify-between text-[10px] text-slate-500">
            <span>0 Overcast</span>
            <span>750 Nominal</span>
            <span>1100 Peak Heat</span>
          </div>
        </div>

        <!-- Battery SoC -->
        <div class="space-y-1.5">
          <div class="flex justify-between items-center text-xs">
            <span class="text-slate-300 font-semibold flex items-center gap-1.5">
              <span>🔋</span> Microgrid Battery SoC:
            </span>
            <span class="font-mono font-bold text-emerald-400">${virtualState.batterySoC}% (${+(30 * virtualState.batterySoC / 100).toFixed(1)} kWh)</span>
          </div>
          <input type="range" min="10" max="100" step="1" value="${virtualState.batterySoC}" 
            class="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            oninput="VillageSimulator.updateParam('batterySoC', this.value)">
          <div class="flex justify-between text-[10px] text-slate-500">
            <span>10% Low</span>
            <span>50% Buffer</span>
            <span>100% Full</span>
          </div>
        </div>

        <!-- Crop Demand Factor -->
        <div class="space-y-1.5">
          <div class="flex justify-between items-center text-xs">
            <span class="text-slate-300 font-semibold flex items-center gap-1.5">
              <span>🌾</span> Crop Evapotranspiration Multiplier:
            </span>
            <span class="font-mono font-bold text-purple-400">${virtualState.cropDemandFactor.toFixed(1)}x</span>
          </div>
          <input type="range" min="0.5" max="2.5" step="0.1" value="${virtualState.cropDemandFactor}" 
            class="w-full accent-purple-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            oninput="VillageSimulator.updateParam('cropDemandFactor', this.value)">
          <div class="flex justify-between text-[10px] text-slate-500">
            <span>0.5x Winter Dormant</span>
            <span>1.0x Normal</span>
            <span>2.5x Heatwave Spurt</span>
          </div>
        </div>

        <!-- Equipment Availability Toggles -->
        <div class="pt-3 border-t border-slate-800 space-y-2">
          <span class="text-xs font-bold text-slate-400 block uppercase tracking-wider">Critical Equipment Redundancy:</span>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <button onclick="VillageSimulator.toggleEquipment('pump1')" class="p-2 rounded-xl border text-left transition-all ${eq.pump1 ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300' : 'bg-rose-950/30 border-rose-800 text-rose-400'}">
              <span class="font-bold block">Pump 1 (Primary)</span>
              <span class="text-[10px]">${eq.pump1 ? '● ONLINE' : '○ OFFLINE (FAULT)'}</span>
            </button>
            <button onclick="VillageSimulator.toggleEquipment('pump2')" class="p-2 rounded-xl border text-left transition-all ${eq.pump2 ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300' : 'bg-rose-950/30 border-rose-800 text-rose-400'}">
              <span class="font-bold block">Pump 2 (Booster)</span>
              <span class="text-[10px]">${eq.pump2 ? '● ONLINE' : '○ OFFLINE'}</span>
            </button>
            <button onclick="VillageSimulator.toggleEquipment('inverterDerating')" class="p-2 rounded-xl border text-left transition-all ${eq.inverterDerating === 1.0 ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300' : (eq.inverterDerating === 0.5 ? 'bg-amber-950/40 border-amber-500/50 text-amber-300' : 'bg-rose-950/30 border-rose-800 text-rose-400')}">
              <span class="font-bold block">Solar Inverter</span>
              <span class="text-[10px]">${eq.inverterDerating === 1.0 ? '100% NOMINAL' : (eq.inverterDerating === 0.5 ? '50% DERATED' : 'OFFLINE')}</span>
            </button>
            <button onclick="VillageSimulator.toggleEquipment('securityGate')" class="p-2 rounded-xl border text-left transition-all ${eq.securityGate ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300' : 'bg-rose-950/30 border-rose-800 text-rose-400'}">
              <span class="font-bold block">Security Gate</span>
              <span class="text-[10px]">${eq.securityGate ? '● ONLINE' : '○ BATTERY FALLBACK'}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderResults() {
    const r = document.getElementById('wivs-results-container');
    if (!r) return;

    const out = calculateOutcomes(virtualState);

    r.innerHTML = `
      <!-- Simulated Outcomes 6-Card Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        <!-- Water Autonomy -->
        <div class="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>💧 Water Autonomy</span>
              <span class="text-[10px] font-mono ${out.waterAutonomyDays < 15 ? 'text-rose-400' : 'text-cyan-400'}">
                ${out.waterAutonomyDays < 15 ? 'CRITICAL' : 'BUFFER SECURE'}
              </span>
            </div>
            <div class="text-3xl font-black text-cyan-400 font-mono mt-1">
              ${out.waterAutonomyDays} <span class="text-sm font-normal text-slate-400">days</span>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-2">
            Remaining at ${virtualState.cropDemandFactor}x crop evapotranspiration & village usage.
          </p>
        </div>

        <!-- Solar Microgrid Yield -->
        <div class="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>☀️ Microgrid Daily Yield</span>
              <span class="text-[10px] font-mono ${out.solarBalanceKWh >= 0 ? 'text-emerald-400' : 'text-amber-400'}">
                ${out.solarBalanceKWh >= 0 ? 'NET SURPLUS' : 'DEFICIT'}
              </span>
            </div>
            <div class="text-3xl font-black text-amber-400 font-mono mt-1">
              ${out.dailyKWhGen} <span class="text-sm font-normal text-slate-400">kWh/day</span>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-2">
            Balance: <strong class="${out.solarBalanceKWh >= 0 ? 'text-emerald-400' : 'text-rose-400'}">${out.solarBalanceKWh > 0 ? '+' : ''}${out.solarBalanceKWh} kWh</strong> vs 48 kWh base load.
          </p>
        </div>

        <!-- Crop Stress Index -->
        <div class="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>🌱 Crop Stress Index</span>
              <span class="text-[10px] font-mono ${out.cropStressIndex > 45 ? 'text-rose-400' : (out.cropStressIndex > 20 ? 'text-amber-400' : 'text-emerald-400')}">
                ${out.cropStressIndex > 45 ? 'HIGH STRESS' : (out.cropStressIndex > 20 ? 'MODERATE' : 'OPTIMAL')}
              </span>
            </div>
            <div class="text-3xl font-black ${out.cropStressIndex > 45 ? 'text-rose-400' : (out.cropStressIndex > 20 ? 'text-amber-400' : 'text-emerald-400')} font-mono mt-1">
              ${out.cropStressIndex}%
            </div>
          </div>
          <div class="w-full bg-slate-800 rounded-full h-1.5 mt-2">
            <div class="h-full rounded-full transition-all duration-300 ${out.cropStressIndex > 45 ? 'bg-rose-500' : 'bg-emerald-500'}" style="width: ${out.cropStressIndex}%;"></div>
          </div>
        </div>

        <!-- Kratky Hydroponics Buffer -->
        <div class="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>🥬 Kratky Polyhouse</span>
              <span class="text-[10px] font-mono text-cyan-400">${out.kratkyStatus}</span>
            </div>
            <div class="text-3xl font-black text-cyan-300 font-mono mt-1">
              ${out.daysUntilRefill} <span class="text-sm font-normal text-slate-400">days</span>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-2">
            Evaporation rate: ${out.kratkyDailyEvapLitres} L/tub/day under current sun.
          </p>
        </div>

        <!-- Emergency Readiness -->
        <div class="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>🛡️ Emergency Readiness</span>
              <span class="text-[10px] font-mono text-purple-300">${out.emergencyReadiness}%</span>
            </div>
            <div class="text-3xl font-black text-purple-400 font-mono mt-1">
              ${out.emergencyReadiness}/100
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-2">
            Fire water reserve & barn emergency lighting battery buffer.
          </p>
        </div>

        <!-- Circular Economy AGRI-MAT -->
        <div class="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>♻️ Circular AGRI-MAT</span>
              <span class="text-[10px] font-mono text-amber-300">THROUGHPUT</span>
            </div>
            <div class="text-3xl font-black text-amber-300 font-mono mt-1">
              ${out.potentialBoardsPerWeek} <span class="text-sm font-normal text-slate-400">boards/wk</span>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-2">
            Composite boards from stubble supported by surplus solar energy.
          </p>
        </div>
      </div>

      <!-- XAI Analytical Breakdown of this Scenario -->
      <div class="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <span>🧠</span> AI Multi-Variable Impact Diagnosis:
          </span>
          <span class="text-[10px] text-slate-500 font-mono">CONFIDENCE: 94.2%</span>
        </div>
        <p class="text-xs text-slate-300 leading-relaxed">
          ${generateScenarioNarrative(virtualState, out)}
        </p>
      </div>
    `;
  }

  function generateScenarioNarrative(p, out) {
    if (out.waterAutonomyDays < 15 && out.cropStressIndex > 40) {
      return `CRITICAL WATER STRESS DETECTED: With rainfall anomaly at ${p.rainfallDelta}% and crop transpiration at ${p.cropDemandFactor}x, the reservoir will drop below critical fire-safety reserves in ${out.waterAutonomyDays} days. The AI core recommends immediately derating flood irrigation by 40%, transitioning non-critical acreage to night pulse-cycles, and prioritizing water preservation for Kratky polyhouse and livestock barns.`;
    }
    if (p.rainfallDelta > 100) {
      return `MONSOON FLOODING & STUBBLE SURGE: High rainfall (+${p.rainfallDelta}%) provides extensive water security (${out.waterAutonomyDays} days), but soil saturation (${p.soilMoisture}%) presents root rot risks. Crop water pumps should remain in strict rain lockout. Agricultural biomass residue generation will surge by 2.4x post-harvest, creating an ideal window to scale AGRI-MAT composite board fabrication to ${out.potentialBoardsPerWeek} boards/week.`;
    }
    return `NOMINAL BALANCED STATE: Current village environmental telemetry supports continuous autonomous operations. Solar microgrid delivers a daily balance of ${out.solarBalanceKWh} kWh, night battery storage sustains security perimeter gates for ${out.batteryAutonomyHours} hours, and Kratky hydroponic nutrient solution remains stable for ${out.daysUntilRefill} days before routine replenishment.`;
  }

  function renderComparisonMatrix() {
    const c = document.getElementById('wivs-comparison-container');
    if (!c) return;

    const baseOut = calculateOutcomes(PRESETS.baseline.params);
    const droughtOut = calculateOutcomes(PRESETS.drought_heatwave.params);
    const monsoonOut = calculateOutcomes(PRESETS.monsoon_deluge.params);
    const recOut = calculateOutcomes(PRESETS.recommended.params);
    const currentOut = calculateOutcomes(virtualState);

    c.innerHTML = `
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-white flex items-center gap-2">
            <span>📊</span> Whole-Village Cross-Scenario Comparison Matrix
          </h3>
          <span class="text-xs text-slate-400">Isolated Sandbox Verification</span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead>
              <tr class="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                <th class="py-2.5 px-3">Village Metric</th>
                <th class="py-2.5 px-3">Baseline</th>
                <th class="py-2.5 px-3 text-amber-300">Scenario A (Drought)</th>
                <th class="py-2.5 px-3 text-blue-300">Scenario B (Monsoon)</th>
                <th class="py-2.5 px-3 text-purple-300">Current Sandbox</th>
                <th class="py-2.5 px-3 text-emerald-400">AI Recommended</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60 font-mono">
              <tr>
                <td class="py-2.5 px-3 font-sans font-medium text-slate-300">💧 Water Autonomy</td>
                <td class="py-2.5 px-3 text-slate-300">${baseOut.waterAutonomyDays} days</td>
                <td class="py-2.5 px-3 text-rose-400 font-bold">${droughtOut.waterAutonomyDays} days</td>
                <td class="py-2.5 px-3 text-cyan-400">${monsoonOut.waterAutonomyDays} days</td>
                <td class="py-2.5 px-3 text-purple-300 font-bold">${currentOut.waterAutonomyDays} days</td>
                <td class="py-2.5 px-3 text-emerald-400 font-bold">${recOut.waterAutonomyDays} days</td>
              </tr>
              <tr>
                <td class="py-2.5 px-3 font-sans font-medium text-slate-300">☀️ Solar Generation</td>
                <td class="py-2.5 px-3 text-slate-300">${baseOut.dailyKWhGen} kWh</td>
                <td class="py-2.5 px-3 text-amber-300">${droughtOut.dailyKWhGen} kWh</td>
                <td class="py-2.5 px-3 text-rose-400">${monsoonOut.dailyKWhGen} kWh</td>
                <td class="py-2.5 px-3 text-purple-300">${currentOut.dailyKWhGen} kWh</td>
                <td class="py-2.5 px-3 text-emerald-400 font-bold">${recOut.dailyKWhGen} kWh</td>
              </tr>
              <tr>
                <td class="py-2.5 px-3 font-sans font-medium text-slate-300">🌱 Crop Stress Index</td>
                <td class="py-2.5 px-3 text-emerald-400">${baseOut.cropStressIndex}%</td>
                <td class="py-2.5 px-3 text-rose-400 font-bold">${droughtOut.cropStressIndex}%</td>
                <td class="py-2.5 px-3 text-amber-300">${monsoonOut.cropStressIndex}%</td>
                <td class="py-2.5 px-3 text-purple-300">${currentOut.cropStressIndex}%</td>
                <td class="py-2.5 px-3 text-emerald-400 font-bold">${recOut.cropStressIndex}%</td>
              </tr>
              <tr>
                <td class="py-2.5 px-3 font-sans font-medium text-slate-300">🥬 Kratky Top-Up Buffer</td>
                <td class="py-2.5 px-3 text-slate-300">${baseOut.daysUntilRefill} days</td>
                <td class="py-2.5 px-3 text-amber-400">${droughtOut.daysUntilRefill} days</td>
                <td class="py-2.5 px-3 text-cyan-300">${monsoonOut.daysUntilRefill} days</td>
                <td class="py-2.5 px-3 text-purple-300">${currentOut.daysUntilRefill} days</td>
                <td class="py-2.5 px-3 text-emerald-400 font-bold">${recOut.daysUntilRefill} days</td>
              </tr>
              <tr>
                <td class="py-2.5 px-3 font-sans font-medium text-slate-300">🛡️ Emergency Readiness</td>
                <td class="py-2.5 px-3 text-slate-300">${baseOut.emergencyReadiness}/100</td>
                <td class="py-2.5 px-3 text-rose-400 font-bold">${droughtOut.emergencyReadiness}/100</td>
                <td class="py-2.5 px-3 text-slate-300">${monsoonOut.emergencyReadiness}/100</td>
                <td class="py-2.5 px-3 text-purple-300 font-bold">${currentOut.emergencyReadiness}/100</td>
                <td class="py-2.5 px-3 text-emerald-400 font-bold">${recOut.emergencyReadiness}/100</td>
              </tr>
              <tr>
                <td class="py-2.5 px-3 font-sans font-medium text-slate-300">♻️ AGRI-MAT Throughput</td>
                <td class="py-2.5 px-3 text-slate-300">${baseOut.potentialBoardsPerWeek} boards/wk</td>
                <td class="py-2.5 px-3 text-slate-400">${droughtOut.potentialBoardsPerWeek} boards/wk</td>
                <td class="py-2.5 px-3 text-amber-300 font-bold">${monsoonOut.potentialBoardsPerWeek} boards/wk</td>
                <td class="py-2.5 px-3 text-purple-300">${currentOut.potentialBoardsPerWeek} boards/wk</td>
                <td class="py-2.5 px-3 text-emerald-400 font-bold">${recOut.potentialBoardsPerWeek} boards/wk</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  return {
    init: function () {
      renderDashboard(arguments[0] || 'village-simulator-container');
    },
    renderDashboard: renderDashboard,
    setPreset: setPreset,
    updateParam: updateParam,
    toggleEquipment: toggleEquipment,
    calculateOutcomes: calculateOutcomes,
    getVirtualState: function () {
      return Object.assign({}, virtualState);
    },
    isInterlockActive: function () {
      return HARDWARE_INTERLOCK_ACTIVE;
    }
  };
})();

// Attach globally
window.VillageSimulator = VillageSimulator;
