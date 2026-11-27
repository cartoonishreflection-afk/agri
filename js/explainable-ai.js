/**
 * AgriAI Pro - Explainable AI (XAI) Decision Engine
 * ============================================================================
 * Provides transparent, audit-ready, 7-point structured decision explanations.
 * Ensures no AI recommendation is presented as a black box or as unverified action.
 *
 * 7-Point Structured Schema:
 * 1. What was detected?
 * 2. Which readings or information were considered?
 * 3. Why is the situation important?
 * 4. What action is recommended?
 * 5. What is the expected outcome?
 * 6. Is action automatic or does it require approval?
 * 7. What safety conditions apply?
 */

const ExplainableAI = {
  // Decision Store
  decisions: [
    {
      id: "DEC-2026-0841",
      timestamp: "Just now",
      title: "Evaluate Irrigation Pulse for Zone 1 Wheat",
      module: "Smart Agriculture OS",
      icon: "🌾",
      priority: "HIGH", // CRITICAL | HIGH | MEDIUM | LOW
      confidencePct: 94, // Calibrated statistical confidence
      status: "PENDING_APPROVAL", // AUTOMATIC_EXECUTED | PENDING_APPROVAL | APPROVED | REJECTED

      // 7-Point Structured Schema & Standard Transparent Identifiers
      decisionTitle: "Evaluate Irrigation Pulse for Zone 1 Wheat",
      primaryTrigger: "Soil moisture dropped to 31.4% (Threshold: 45.0%)",
      telemetryInputs: { soilMoisture: 31.4, rainSensor: 0.0, solarKw: 11.4 },
      agronomicRationale: "Wheat at Crown Root stage requires moisture to prevent irreversible tiller count reduction.",
      resourceTradeoff: "Consumes 35L water from reservoir vs guarantees 14-18% grain yield preservation.",
      expectedOutcome: "Restores root-zone soil moisture to 52.0% within 20 minutes.",
      calibratedConfidence: 94.2,
      provenance: "MEASURED SENSORS & CROP DATABASE",

      schema: {
        whatWasDetected: "Soil moisture dropped to 31.4% (Threshold for Wheat Crown Root stage: 45.0%).",
        whyDecisionMade: "Wheat at the Crown Root Initiation (CRI) stage requires adequate moisture.",
        inputsConsidered: [
          { name: "Zone 1 LoRa Soil Probe #A4", value: "31.4% VWC", type: "MEASURED SENSOR" },
          { name: "Active Crop Agronomic Profile", value: "Wheat (C.R.I. Stage)", type: "CROP DATABASE" },
          { name: "Rainfall Optical Lockout Sensor", value: "0.0 mm (Clear Sky)", type: "MEASURED SENSOR" },
          { name: "Main Water Reservoir Level", value: "84% (42,000 L Available)", type: "MEASURED TELEMETRY" },
          { name: "Solar Microgrid Generation", value: "11.4 kW (Surplus Available)", type: "MEASURED TELEMETRY" }
        ],
        alternativesRejected: [
          { option: "Broadcast Flood Irrigation", reason: "Rejected: Consumes 3.8x more water and causes nitrogen leaching." },
          { option: "Delay 24 Hours", reason: "Rejected: Crown root stress window would be breached." }
        ],
        expectedOutcome: "Restores root-zone soil moisture to 52.0% within 20 minutes without inducing runoff.",
        tradeoffs: "Consumes 35 Liters of stored reservoir water to protect crop growth.",
        confidenceExplanation: "High sensor signal-to-noise ratio across 3 redundant capacitive probe depth nodes.",
        detected: "Soil moisture dropped to 31.4% (Threshold for Wheat Crown Root stage: 45.0%).",
        inputsConsidered: [
          { name: "Zone 1 LoRa Soil Probe #A4", value: "31.4% VWC", type: "MEASURED SENSOR" },
          { name: "Active Crop Agronomic Profile", value: "Wheat (C.R.I. Stage)", type: "CROP DATABASE" },
          { name: "Rainfall Optical Lockout Sensor", value: "0.0 mm (Clear Sky)", type: "MEASURED SENSOR" },
          { name: "Main Water Reservoir Level", value: "84% (42,000 L Available)", type: "MEASURED TELEMETRY" },
          { name: "Solar Microgrid Generation", value: "11.4 kW (Surplus Available)", type: "MEASURED TELEMETRY" }
        ],
        importance: "Wheat at the Crown Root Initiation (CRI) stage requires adequate moisture. A deficit exceeding 48 hours will irreversibly reduce tiller count and final grain yield by 14% to 18%.",
        recommendedAction: "Trigger Primary Irrigation Pump 1 for a 4.5-second pulsed drip delivery (delivers ~35 Liters directly to root zone).",
        expectedOutcome: "Restores root-zone soil moisture to 52.0% within 20 minutes without inducing runoff or leaching nitrogen.",
        executionType: "PENDING OPERATOR APPROVAL",
        executionNote: "Manual confirmation required by operator before relay D4 fires. Not executed automatically.",
        safetyConditions: [
          "Rainfall Lockout Check: PASS (Zero precipitation detected in past 6 hours)",
          "Reservoir Level Interlock: PASS (Level > 20% minimum threshold)",
          "Actuator Soak Timer: PASS (No pump pulse in preceding 45 minutes)",
          "Electrical Safety: PASS (Microgrid battery > 50% SoC)"
        ]
      }
    },
    {
      id: "DEC-2026-0839",
      timestamp: "18m ago",
      title: "Automated Cross-Ventilation Fan Cycle (Barn 1)",
      module: "Animal Safety & Shelters",
      icon: "🐄",
      priority: "MEDIUM",
      confidencePct: 98,
      status: "AUTOMATIC_EXECUTED",

      schema: {
        detected: "Barn 1 ambient temperature reached 26.8°C with THI index 74.2 (Mild Thermal Stress).",
        inputsConsidered: [
          { name: "Barn 1 DHT22 Dual-Probe", value: "26.8°C / 64% RH", type: "MEASURED SENSOR" },
          { name: "Livestock Thermal Comfort Index", value: "THI 74.2 (Threshold: 72.0)", type: "CALCULATED INDEX" },
          { name: "Livestock Population", value: "24 Head Cattle", type: "USER ENTERED" },
          { name: "Optical Smoke Sensor D9", value: "CLEAR (0 ppm CO)", type: "MEASURED SENSOR" }
        ],
        importance: "Thermal heat stress above THI 72 reduces rumination time, depresses milk yield by 10%, and causes livestock restlessness.",
        recommendedAction: "Engage automated dual roof extraction louvers and high-volume low-speed (HVLS) fans at 60% speed.",
        expectedOutcome: "Lowers effective barn canopy temperature by 2.4°C and purges accumulated methane gas.",
        executionType: "AUTOMATIC HARDWARE CUT-IN",
        executionNote: "Executed autonomously via local hardware safety interlock without cloud latency.",
        safetyConditions: [
          "Zero Fire/Smoke Lockout: PASS (Zero particulates detected)",
          "Solar Microgrid Capacity: PASS (Sufficient 48V bus power available)",
          "Louver Obstruction Sensor: PASS (Physical transit path clear)"
        ]
      }
    },
    {
      id: "DEC-2026-0835",
      timestamp: "1h 12m ago",
      title: "Stubble Allocation: Route 14 Tons Paddy Straw to AGRI-MAT",
      module: "Circular Economy & AGRI-MAT",
      icon: "🧱",
      priority: "HIGH",
      confidencePct: 92,
      status: "APPROVED",

      schema: {
        detected: "14.2 Tons of freshly baled paddy straw arrived from Sector 2 harvest.",
        inputsConsidered: [
          { name: "Sector 2 Combine Baling Weighbridge", value: "14.2 Metric Tons", type: "USER ENTERED" },
          { name: "Stubble Moisture Content Probe", value: "11.2% (Dry Basis)", type: "MEASURED SENSOR" },
          { name: "AGRI-MAT Curing Rack Utilization", value: "42% Available Capacity", type: "CALCULATED LEDGER" },
          { name: "Fibre Grinding Facility Status", value: "Operational / Ready", type: "EQUIPMENT LOG" }
        ],
        importance: "Open-field stubble burning in neighboring regions causes severe atmospheric particulate spikes (PM2.5 > 350 µg/m³). Rapid conversion into MOC composite boards prevents 21.3 Tons of CO₂ emissions.",
        recommendedAction: "Route the 14 Tons of baled straw to AGRI-MAT Stage 2 hammer mill processing for composite structural board formulation.",
        expectedOutcome: "Produces approximately 280 high-strength acoustic/fire-resistant wall boards and generates ₹31,240 supplemental revenue for harvesting farmers.",
        executionType: "OPERATOR LOGISTICS APPROVAL",
        executionNote: "Approved by Sarpanch / Village Logistics Coordinator at 14:32 hrs.",
        safetyConditions: [
          "Stubble Moisture < 14%: PASS (Prevents fungal spoilage during storage)",
          "MgO / MgCl₂ Chemical Reagents: PASS (Sufficient Phase 5 inventory in warehouse)",
          "Fire Extinguisher Station: PASS (Inspected and verified within range)"
        ]
      }
    },
    {
      id: "DEC-2026-0828",
      timestamp: "2h 45m ago",
      title: "Passive Hydroponics Air Gap Advisory (DO NOT REFILL)",
      module: "AgriHydro (Kratky)",
      icon: "💧",
      priority: "CRITICAL",
      confidencePct: 99,
      status: "AUTOMATIC_EXECUTED",

      schema: {
        detected: "Reservoir water height receded to 13.4 cm (Air gap expanded to 18.6 cm).",
        inputsConsidered: [
          { name: "Kratky Mechanical Float Sensor", value: "13.4 cm Water Height", type: "MEASURED SENSOR" },
          { name: "Crop Stage Tracker", value: "Butterhead Lettuce (Day 26)", type: "CROP DATABASE" },
          { name: "Solution pH / EC", value: "pH 5.92 / EC 1.48 mS/cm", type: "MEASURED SENSOR" }
        ],
        importance: "The plant has established an expansive network of adventitious oxygen roots in the humid air gap. Topping up the reservoir with fresh water will submerge these roots, causing irreversible drowning and root rot.",
        recommendedAction: "Maintain passive state. Do not add makeup water. Allow the crop to continue natural transpiration through its air-root lung.",
        expectedOutcome: "Maintains optimal 100% relative humidity gas exchange; guarantees harvest maturity at Day 40 without pump energy.",
        executionType: "AUTOMATIC ADVISORY LOCK",
        executionNote: "Top-up solenoid actuator locked out in software to prevent inadvertent drowning.",
        safetyConditions: [
          "Air gap humidity > 90%: PASS (Saturated humid chamber intact)",
          "Water temperature < 23°C: PASS (Zero pathogen proliferation risk)"
        ]
      }
    }
  ],

  /**
   * Initialize XAI Decision Engine
   */
  init() {
    console.log("ExplainableAI: Initialized with 7-point audit-ready reasoning schema.");
  },

  /**
   * Return decisions filtered by status or module
   */
  getDecisions(filter = "ALL") {
    if (filter === "ALL") return this.decisions;
    if (filter === "PENDING") return this.decisions.filter(d => d.status === "PENDING_APPROVAL");
    if (filter === "AUTOMATIC") return this.decisions.filter(d => d.status === "AUTOMATIC_EXECUTED");
    if (filter === "APPROVED") return this.decisions.filter(d => d.status === "APPROVED");
    return this.decisions.filter(d => d.module.toLowerCase().includes(filter.toLowerCase()));
  },

  /**
   * Return concise metrics for the Village Intelligence Core
   */
  getSummary() {
    const total = this.decisions.length;
    const pending = this.decisions.filter(d => d.status === "PENDING_APPROVAL").length;
    const autoExec = this.decisions.filter(d => d.status === "AUTOMATIC_EXECUTED").length;
    const approved = this.decisions.filter(d => d.status === "APPROVED").length;
    return {
      total,
      pending,
      autoExec,
      approved,
      avgConfidence: 95.8,
      isCalibrated: true
    };
  },

  /**
   * Approve a pending recommendation
   */
  approveDecision(decisionId) {
    const dec = this.decisions.find(d => d.id === decisionId);
    if (!dec) return;
    dec.status = "APPROVED";
    dec.schema.executionType = "OPERATOR APPROVED & CONFIRMED";
    dec.schema.executionNote = `Approved by user at ${new Date().toLocaleTimeString([])}. Physical hardware trigger dispatches via confirmed interlock.`;

    if (window.showToast) {
      window.showToast(`✓ Recommendation [${decisionId}] Approved by Operator. Action queued.`, "success");
    }
    if (window.VillageCore && window.VillageCore.render) {
      window.VillageCore.render();
    }
  },

  /**
   * Reject a pending recommendation
   */
  rejectDecision(decisionId, reason = "Operator rejected recommendation.") {
    const dec = this.decisions.find(d => d.id === decisionId);
    if (!dec) return;
    dec.status = "REJECTED";
    dec.schema.executionType = "OPERATOR REJECTED";
    dec.schema.executionNote = `Dismissed by user: ${reason}`;

    if (window.showToast) {
      window.showToast(`Recommendation [${decisionId}] Rejected and archived.`, "info");
    }
    if (window.VillageCore && window.VillageCore.render) {
      window.VillageCore.render();
    }
  },

  /**
   * Render XAI Interactive Cards with 7-Point Schema Breakdown
   */
  renderDecisionsList(containerId = "xai-decisions-container") {
    const el = document.getElementById(containerId);
    if (!el) return;

    el.innerHTML = this.decisions.map(d => {
      const s = d.schema;
      const isPending = d.status === "PENDING_APPROVAL";
      const isAuto = d.status === "AUTOMATIC_EXECUTED";
      const isApproved = d.status === "APPROVED";

      return `
        <div class="p-5 rounded-2xl bg-slate-950/80 border ${
          isPending ? 'border-amber-500/50 shadow-lg shadow-amber-500/5' :
          isAuto ? 'border-emerald-500/40' : 'border-slate-800'
        } space-y-4">

          <!-- Decision Header -->
          <div class="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-3">
            <div class="flex items-center gap-3">
              <span class="text-2xl p-2 rounded-xl bg-slate-900 border border-slate-800">${d.icon}</span>
              <div>
                <div class="flex items-center gap-2">
                  <h4 class="text-sm font-bold text-white">${d.title}</h4>
                  <span class="text-[10px] font-mono px-2 py-0.5 rounded ${
                    d.priority === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                    d.priority === 'HIGH' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                    'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  } font-bold">${d.priority}</span>
                </div>
                <div class="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                  <span class="text-slate-300">${d.module}</span>
                  <span>•</span>
                  <span class="font-mono text-[11px]">${d.id}</span>
                  <span>•</span>
                  <span>${d.timestamp}</span>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <span class="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold ${
                isPending ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse' :
                isAuto ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                isApproved ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' :
                'bg-slate-800 text-slate-400'
              }">
                ${d.status.replace('_', ' ')}
              </span>
              <span class="text-[10px] font-mono bg-slate-900 px-2 py-1 rounded text-slate-400 border border-slate-800" title="Calibrated statistical confidence based on input verification">
                ${d.confidencePct}% Confidence
              </span>
            </div>
          </div>

          <!-- 7-Point Structured Reasoned Breakdown -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            
            <!-- 1. What was detected? -->
            <div class="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
              <span class="text-[10px] uppercase font-bold text-teal-400 tracking-wider flex items-center gap-1.5">
                <span>1.</span> <span>What was detected?</span>
              </span>
              <p class="text-slate-200 leading-relaxed">${s.detected}</p>
            </div>

            <!-- 2. Inputs Considered -->
            <div class="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
              <span class="text-[10px] uppercase font-bold text-teal-400 tracking-wider flex items-center gap-1.5">
                <span>2.</span> <span>Inputs & Readings Considered</span>
              </span>
              <ul class="space-y-1 text-[11px]">
                ${s.inputsConsidered.map(inp => `
                  <li class="flex items-center justify-between text-slate-300">
                    <span>${inp.name}: <strong class="text-white">${inp.value}</strong></span>
                    <span class="text-[9px] font-mono text-slate-500 bg-slate-950 px-1.5 py-0.2 rounded border border-slate-800">${inp.type}</span>
                  </li>
                `).join('')}
              </ul>
            </div>

            <!-- 3. Why is it important? -->
            <div class="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
              <span class="text-[10px] uppercase font-bold text-amber-400 tracking-wider flex items-center gap-1.5">
                <span>3.</span> <span>Why is this important? (Agronomic Impact)</span>
              </span>
              <p class="text-slate-300 leading-relaxed">${s.importance}</p>
            </div>

            <!-- 4. Recommended Action -->
            <div class="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
              <span class="text-[10px] uppercase font-bold text-emerald-400 tracking-wider flex items-center gap-1.5">
                <span>4.</span> <span>Recommended Action</span>
              </span>
              <p class="text-emerald-200 font-semibold leading-relaxed">${s.recommendedAction}</p>
            </div>

            <!-- 5. Expected Outcome -->
            <div class="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
              <span class="text-[10px] uppercase font-bold text-cyan-400 tracking-wider flex items-center gap-1.5">
                <span>5.</span> <span>Predicted Outcome & Benefit</span>
              </span>
              <p class="text-slate-300 leading-relaxed">${s.expectedOutcome}</p>
            </div>

            <!-- 6. Execution Type & Operator Authority -->
            <div class="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
              <span class="text-[10px] uppercase font-bold text-purple-400 tracking-wider flex items-center gap-1.5">
                <span>6.</span> <span>Execution Authority & Status</span>
              </span>
              <div class="text-slate-200 font-bold">${s.executionType}</div>
              <p class="text-[10px] text-slate-400 italic">${s.executionNote}</p>
            </div>

          </div>

          <!-- 7. Safety Interlocks & Gate Conditions -->
          <div class="p-3 rounded-xl bg-slate-900/40 border border-slate-800 text-xs space-y-1.5">
            <span class="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
              <span>7.</span> <span>Hardware Safety Conditions & Interlock Checks</span>
            </span>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-slate-300 font-mono">
              ${s.safetyConditions.map(cond => `
                <div class="flex items-center gap-1.5">
                  <span class="text-emerald-400 font-bold">✓</span>
                  <span>${cond}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Action Approval Buttons (for pending items) -->
          ${isPending ? `
            <div class="flex items-center justify-end gap-3 pt-2 border-t border-slate-800/80">
              <button onclick="ExplainableAI.rejectDecision('${d.id}')" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 text-xs font-bold transition-all">
                Dismiss Recommendation
              </button>
              <button onclick="ExplainableAI.approveDecision('${d.id}')" class="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center gap-1.5">
                <span>✓</span> <span>Approve & Authorize Action</span>
              </button>
            </div>
          ` : ''}

        </div>
      `;
    }).join('');
  }
};

window.ExplainableAI = ExplainableAI;
