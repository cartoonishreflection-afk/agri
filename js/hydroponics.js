/**
 * AgriAI Pro - AgriHydro: Passive Non-Circulating Hydroponics OS (Kratky Method)
 * ============================================================================
 * Designed for low-cost, zero-power, pump-free soilless cultivation.
 * Invented by Dr. Bernard A. Kratky (University of Hawaii).
 * Perfect for rural smart villages, school STEM demonstrations, and off-grid farming.
 *
 * Biological Principles:
 * 1. Single-batch initial nutrient solution fill.
 * 2. Natural water depletion creates an expanding, humid oxygen air gap.
 * 3. Root differentiation into upper "air roots" (O₂ absorption) and lower "water roots" (nutrient/H₂O uptake).
 * 4. Zero electric pumps, zero airstones, zero plumbing, zero moving parts.
 */

const HydroponicsManager = {
  isSimulated: true, // Toggleable between MCU ADC/1-Wire sensors and simulation
  selectedCropId: "lettuce_butterhead",
  selectedStageIndex: 2, // 0: Seedling, 1: Vegetative, 2: Head Formation, 3: Mature Harvest
  inspectedComponentId: "air_gap", // Default inspected component in 3D twin

  // Kratky Reservoir Specifications (Standard 20L Food-Grade Bucket Prototype)
  specs: {
    systemName: "AgriHydro Kratky Passive Unit",
    technique: "Non-Circulating Kratky Hydroponics",
    reservoirCapacityLiters: 20.0,
    containerType: "Opaque Food-Grade HDPE Bucket (Light-Blocking)",
    initialWaterHeightCm: 32.0,
    netCupDiameterInches: 2.0,
    growMedium: "Expanded Clay Hydroton Pebbles (pH Neutral)",
    powerConsumptionWatts: 0.0, // Zero electric draw
    circulationPumpNeeded: false,
    airstoneNeeded: false
  },

  // Telemetry state
  telemetry: {
    ph: 5.92,
    ecMscm: 1.48,
    tdsPpm: 740,
    waterTempC: 20.4,
    dissolvedOxygenMgL: 6.8, // Ambient oxygen in humid air gap
    systemHealthScore: 100
  },

  // Supported Kratky Crops (Low-water leafy greens & herbs optimal for Kratky)
  crops: [
    {
      id: "lettuce_butterhead",
      name: "Butterhead Lettuce",
      variety: "Bibb / Boston Green",
      icon: "🥬",
      daysToHarvest: 40,
      daysInCrop: 26,
      targetPhMin: 5.8,
      targetPhMax: 6.2,
      targetEcMin: 1.2,
      targetEcMax: 1.6,
      waterPerPlantLiters: 15.0,
      headWeightGrams: 260,
      notes: "The gold standard for Kratky passive cultivation. Broad, tender leaves with zero tipburn in humid air gaps."
    },
    {
      id: "basil_genovese",
      name: "Sweet Genovese Basil",
      variety: "Italian Large Leaf",
      icon: "🌿",
      daysToHarvest: 35,
      daysInCrop: 21,
      targetPhMin: 5.8,
      targetPhMax: 6.4,
      targetEcMin: 1.4,
      targetEcMax: 1.8,
      waterPerPlantLiters: 14.0,
      headWeightGrams: 190,
      notes: "Thrives in warm passive reservoirs. Produces dense essential oil concentrations without root stress."
    },
    {
      id: "pok_choy",
      name: "Dwarf Pok Choy",
      variety: "Shanghai Green",
      icon: "🌱",
      daysToHarvest: 32,
      daysInCrop: 20,
      targetPhMin: 6.0,
      targetPhMax: 6.5,
      targetEcMin: 1.5,
      targetEcMax: 2.0,
      waterPerPlantLiters: 12.0,
      headWeightGrams: 310,
      notes: "Compact cruciferous brassica. Extremely rapid harvest turnaround with crisp, thick jade-green petioles."
    },
    {
      id: "spinach",
      name: "Bloomsdale Spinach",
      variety: "Savoy Dark Leaf",
      icon: "🍃",
      daysToHarvest: 38,
      daysInCrop: 24,
      targetPhMin: 6.0,
      targetPhMax: 6.5,
      targetEcMin: 1.3,
      targetEcMax: 1.7,
      waterPerPlantLiters: 13.5,
      headWeightGrams: 220,
      notes: "Cool-season passive favorite. Deep green crinkled leaves with high iron uptake and zero pesticide need."
    },
    {
      id: "mint",
      name: "Spearmint",
      variety: "Moroccan Mint",
      icon: "🌱",
      daysToHarvest: 30,
      daysInCrop: 18,
      targetPhMin: 6.0,
      targetPhMax: 6.5,
      targetEcMin: 1.6,
      targetEcMax: 2.2,
      waterPerPlantLiters: 15.0,
      headWeightGrams: 210,
      notes: "Vigorous runner development. Continuous pinch-harvesting stimulates prolific lateral shoots."
    }
  ],

  // Kratky Growth Stages & Dynamic Root/Air Gap Progression
  stages: [
    {
      index: 0,
      name: "Stage 1: Seedling & Net-Cup Seating",
      daysRange: "Days 1 – 7",
      progressPct: 15,
      waterLevelPct: 95,
      waterHeightCm: 30.4,
      airGapHeightCm: 1.6,
      volumeLiters: 19.0,
      rootDepthCm: 3.5,
      foliageScale: 0.3,
      description: "Solution level touches the bottom 1/4\" of the net cup. Capillary action keeps hydroton moist until primary radicle emerges.",
      airRootStatus: "Germinating radicle entering solution",
      caution: "Ensure net cup bottom is touching solution so young seedling does not desiccate."
    },
    {
      index: 1,
      name: "Stage 2: Early Vegetative Growth",
      daysRange: "Days 8 – 20",
      progressPct: 45,
      waterLevelPct: 70,
      waterHeightCm: 22.4,
      airGapHeightCm: 9.6,
      volumeLiters: 14.0,
      rootDepthCm: 14.0,
      foliageScale: 0.6,
      description: "Water level naturally recedes as plant transpires. First adventitious air roots begin forming in the newly created humid air gap.",
      airRootStatus: "Air roots emerging in moist chamber",
      caution: "DO NOT REFILL TO TOP. Adding water to top will submerge and drown the newly formed air roots!"
    },
    {
      index: 2,
      name: "Stage 3: Head Formation & Canopy Flush",
      daysRange: "Days 21 – 35",
      progressPct: 75,
      waterLevelPct: 40,
      waterHeightCm: 12.8,
      airGapHeightCm: 19.2,
      volumeLiters: 8.0,
      rootDepthCm: 24.0,
      foliageScale: 0.9,
      description: "Air gap expands to 19 cm. A dense network of oxygen-absorbing roots breathes moist air freely, while lower roots drink water and minerals.",
      airRootStatus: "Fully functional air-root lung zone",
      caution: "Maintain reservoir darkness. If topping up is needed due to extreme heat, add max 20% volume."
    },
    {
      index: 3,
      name: "Stage 4: Maturity & Harvest Peak",
      daysRange: "Days 36 – 42",
      progressPct: 100,
      waterLevelPct: 18,
      waterHeightCm: 5.8,
      airGapHeightCm: 26.2,
      volumeLiters: 3.6,
      rootDepthCm: 30.0,
      foliageScale: 1.15,
      description: "Nutrient solution is nearly exhausted as crop reaches full commercial head weight. Perfect timing with zero wasted water or fertilizer.",
      airRootStatus: "Complete maturity / Ready for harvest",
      caution: "Harvest clean heads by slicing base above net cup. Dispose of depleted root mass into compost."
    }
  ],

  // Interactive 3D Digital Twin Component Inspection Nodes
  components: {
    opaque_tank: {
      name: "Opaque UV-Proof Reservoir (20L)",
      icon: "🪣",
      tag: "LIGHT-BLOCKING BARRIER",
      role: "Dark food-grade container (recycled bucket or tote) that holds the single-fill nutrient batch.",
      science: "Algae requires sunlight for photosynthesis. An opaque black/dark-green wall blocks 100% of photosynthetically active radiation (PAR), preventing algae from blooming and stealing dissolved minerals.",
      diySchoolTip: "Use any standard 20-liter food-grade plastic paint bucket. If the bucket is white or translucent, wrap the exterior in aluminum foil or black tape."
    },
    tight_lid: {
      name: "Airtight Fitted Lid with Net-Cup Aperture",
      icon: "🔘",
      tag: "HUMIDITY RETENTION LID",
      role: "Supports the net cup and seals the humid air chamber from ambient dust, pests, and light leaks.",
      science: "Keeps relative humidity in the air gap at 95–100%, ensuring adventitious air roots stay hydrated while absorbing gaseous oxygen without electric bubblers.",
      diySchoolTip: "Drill a 2-inch (50 mm) hole using a standard bi-metal hole saw into the center of the bucket lid."
    },
    net_cup: {
      name: "Slotted Heavy-Duty Net Cup (2-Inch)",
      icon: "🪴",
      tag: "PLANT HOUSING",
      role: "Rigid plastic slotted basket that anchors the plant stem and allows roots to penetrate downward.",
      science: "Multiple horizontal and vertical slots provide unrestricted lateral root penetration while preventing the grow medium from falling into the reservoir.",
      diySchoolTip: "Purchase standard 2\" injection-molded net cups (₹8 each) or repurpose disposable cups with heated needle-punctured side slits."
    },
    medium: {
      name: "Inert Hydroton Clay Pebbles / Rockwool",
      icon: "🪨",
      tag: "INERT SUBSTRATE",
      role: "Sterile, pH-neutral growing medium that mechanically holds the seedling upright.",
      science: "Expanded clay pebbles are fired at 1200°C, creating a micro-porous ceramic structure with high capillary action that wicks moisture during the initial 7 days.",
      diySchoolTip: "Rinse hydroton pebbles in clean water to wash out dust before seating the seedling."
    },
    air_roots: {
      name: "Upper Adventitious 'Air Roots' (Oxygen Zone)",
      icon: "🫁",
      tag: "BIOLOGICAL LUNG",
      role: "Specialized aerial roots that develop in the humid air gap to absorb gaseous atmospheric oxygen.",
      science: "Submerged roots in stagnant water drown due to oxygen depletion (<2 mg/L). Kratky plants overcome this by growing terrestrial-like air roots that perform direct gas exchange with the moist air chamber.",
      diySchoolTip: "Observe the fuzzy white root hairs in the air gap—these are healthy oxygen-absorbing cells, NOT mold or mildew!"
    },
    air_gap: {
      name: "Humid Oxygen Air Gap Chamber",
      icon: "💨",
      tag: "CORE KRATKY INNOVATION",
      role: "The expanding space between the receding water surface and the bottom of the net cup.",
      science: "As water transpires through the leaves, this chamber expands naturally. The 100% relative humidity prevents air roots from drying out, eliminating the need for an electric air pump.",
      diySchoolTip: "This is the single genius insight of Dr. Kratky: the plant's own water consumption automatically engineers its own expanding oxygen chamber!"
    },
    solution: {
      name: "Non-Circulating Nutrient Solution",
      icon: "🧪",
      tag: "SINGLE-BATCH NUTRITION",
      role: "Clean water mixed with complete hydroponic salts (N, P, K, Ca, Mg, S, Fe, and micronutrients).",
      science: "Formulated with an initial Electrical Conductivity (EC) of 1.2–1.6 mS/cm and pH 5.8–6.2. The chemical balance allows full vegetative growth without intermediate water changes.",
      diySchoolTip: "Use balanced hydroponic 2-part liquid or Masterblend powder. Dissolve Part A, then Part B to avoid calcium phosphate precipitation."
    },
    water_roots: {
      name: "Lower Submerged 'Water Roots' (Nutrient Zone)",
      icon: "🌾",
      tag: "MINERAL ABSORPTION",
      role: "Long, trailing root tendrils that remain deep in the water to continuously draw up water and minerals.",
      science: "Active transport across cell membranes pulls potassium, nitrate, and phosphorus ions into the xylem stream to supply leaf photosynthesis.",
      diySchoolTip: "Healthy water roots are crisp, fibrous, and pearly white or light cream. Brown, slimy roots indicate anaerobic root rot."
    },
    float_sensor: {
      name: "Low-Cost Mechanical Float Sensor (MCU ADC)",
      icon: "📏",
      tag: "TELEMETRY PROVENANCE",
      role: "Simple magnetic reed float switch connected to Raspberry Pi 4 GPIO / Arduino analog pin for level detection.",
      science: "Requires zero moving pumps or optical lasers. Senses low-water thresholds and transmits telemetry to the dashboard.",
      diySchoolTip: "Costs under ₹120 on electronics markets, making it ideal for low-budget smart village school installations."
    }
  },

  // 7-Stage Educational Process Timeline
  educationalSteps: [
    {
      step: 1,
      title: "Prepare the Opaque Reservoir",
      icon: "🪣",
      summary: "Choose an opaque 10L to 20L food-grade container with a snug lid.",
      detail: "Clean thoroughly with mild soap and water. Completely dark plastic is essential to prevent sunlight penetration, which causes green algae that consume nutrients and suffocate roots.",
      schoolDiy: "A recycled 20L paint/oil bucket cleaned with baking soda works perfectly."
    },
    {
      step: 2,
      title: "Prepare Nutrient Solution",
      icon: "🧪",
      summary: "Fill with water, add balanced hydroponic salts, and calibrate pH.",
      detail: "Dissolve hydroponic macronutrients and micronutrients at half-to-full strength (EC 1.2–1.6 mS/cm). Check solution pH and trim with organic acid to 5.8–6.2 for optimal bioavailability.",
      schoolDiy: "Use municipal tap water left open for 24h to dechlorinate, or clean rainwater."
    },
    {
      step: 3,
      title: "Position Net Cups in Lid",
      icon: "🔘",
      summary: "Drill precise holes in the lid to seat the 2-inch net cups.",
      detail: "The cup rim rests flat on the lid surface with the slotted basket suspended below. Ensure a tight seal to prevent moisture escaping and insects from laying eggs.",
      schoolDiy: "Drill using a 50 mm hole saw or carefully trace and cut with a utility knife."
    },
    {
      step: 4,
      title: "Place Seedlings in Medium",
      icon: "🪴",
      summary: "Transplant healthy germinated seedlings into net cups with hydroton.",
      detail: "Fill net cup partially with expanded clay pebbles (hydroton), place rockwool seedling cube gently in the center, and fill remaining sides with pebbles to stabilize the stem.",
      schoolDiy: "Germinate lettuce seeds in rockwool plugs or coco coins 7–10 days in advance."
    },
    {
      step: 5,
      title: "Establish Initial Contact",
      icon: "💧",
      summary: "Ensure solution touches bottom 1/4\" of net cup at initial placement.",
      detail: "Capillary action draws moisture upward through the pebbles to the seedling roots. This critical touchpoint sustains the plant for the first 5 to 7 days.",
      schoolDiy: "Fill bucket until the water line just kisses the lower 5 mm of the net cup."
    },
    {
      step: 6,
      title: "Monitor Air Gap Expansion",
      icon: "🫁",
      summary: "As water level drops, the humid air gap expands automatically.",
      detail: "CRITICAL KRATKY RULE: NEVER refill the container back to the top! The plant develops upper air roots in the humid space to breathe oxygen. Refilling to the top will submerge and drown these air roots.",
      schoolDiy: "If solution drops too low during extreme heatwaves, add at most 1–2 cm at the bottom."
    },
    {
      step: 7,
      title: "Harvest at Full Maturity",
      icon: "🥗",
      summary: "Harvest crisp, clean produce just as the reservoir reaches near-depletion.",
      detail: "Around Day 35–42, the reservoir will be 80–90% empty and the lettuce head will be dense, crisp, and ready for harvest. Zero water is wasted, and zero electricity was consumed.",
      schoolDiy: "Cut the head cleanly above the net cup. The remaining roots can be composted."
    }
  ],

  // Kratky AI Assistant Knowledge Base & Q&A
  assistantQa: [
    {
      q: "🌱 How does the Kratky method work without electric pumps?",
      a: "The Kratky method is a **passive non-circulating** hydroponic system. You fill the reservoir with nutrient solution once at planting. As the crop drinks the water, the water level recedes, creating an expanding humid air gap between the lid and the water surface. Upper roots adapt to breathe oxygen directly from this moist air, while lower roots drink water from below. No air pump, water pump, or electricity is ever needed!"
    },
    {
      q: "🫁 How do plant roots get oxygen without an airstone bubbler?",
      a: "In conventional DWC hydroponics, roots submerged in water require electric airstones to avoid suffocating. In the Kratky method, the plant naturally differentiates its root system into two zones:\n1. **Upper Air Roots**: Fine roots suspended in the high-humidity (95-100% RH) air gap that absorb gaseous atmospheric O₂ directly.\n2. **Lower Water Roots**: Elongated roots reaching into the solution to take up water and dissolved minerals."
    },
    {
      q: "⚠️ Why should I NEVER refill the reservoir back to the top?",
      a: "**Crucial Kratky Rule!** If you fill the reservoir back up to the top, you will submerge the specialized upper air roots underwater. Because stagnant water has very low dissolved oxygen (<2 mg/L), those air roots will suffocate, rot, and cause the plant to wilt and die within 48 hours. If water is critically low during extreme summer heat, add only 15-20% volume at the bottom."
    },
    {
      q: "🧪 What do our current pH (5.92) and EC (1.48 mS/cm) readings mean?",
      a: "Your readings are in the **ideal agronomic sweet spot**:\n• **pH 5.92**: Leafy greens absorb nitrogen, phosphorus, potassium, calcium, and magnesium best between pH 5.8 and 6.2.\n• **EC 1.48 mS/cm (740 ppm TDS)**: Represents the optimal ionic concentration of dissolved mineral salts for butterhead lettuce. Too low (<0.8) starves the crop; too high (>2.2) causes osmotic root burn."
    },
    {
      q: "🔧 Troubleshooting: How to prevent green algae in the reservoir?",
      a: "Algae cannot grow without light. If you see green algae forming:\n1. Verify your bucket is 100% opaque. If light shines through when held to the sun, wrap the bucket in black plastic or heavy aluminum foil.\n2. Ensure the lid fits tightly and no light leaks around net cup cutouts.\n3. Keep water temperature below 23°C to suppress microbial activity."
    },
    {
      q: "🏫 How can a rural school build a Kratky prototype for under ₹500?",
      a: "A school STEM prototype requires:\n• Recycled 20L food bucket with lid: ₹120 – ₹180\n• 2\" plastic net cups (4 units): ₹32\n• Expanded clay hydroton pebbles: ₹80\n• Hydroponic nutrient salts (50L batch): ₹150\n• Rockwool starter cubes & lettuce seeds: ₹60\n**Total Cost: ~₹450 – ₹500!** Operating cost is ₹0 because it consumes zero electricity."
    }
  ],

  // Local Chat Messages History
  chatMessages: [],

  /**
   * Module Bootstrap
   */
  init: function() {
    this.render();
    console.log("HydroponicsManager: Initialized with Kratky Passive Hydroponics Architecture.");
  },

  /**
   * Return concise summary for Village Command Hub integration
   */
  getSummary: function() {
    const curStage = this.stages[this.selectedStageIndex];
    const curCrop = this.crops.find(c => c.id === this.selectedCropId) || this.crops[0];
    return {
      activeSystems: 1,
      systemName: "AgriHydro Kratky Passive Unit",
      cropName: curCrop.name,
      stageName: curStage.name,
      avgPh: Number(this.telemetry.ph.toFixed(2)),
      avgEc: Number(this.telemetry.ecMscm.toFixed(2)),
      waterLevelPct: curStage.waterLevelPct,
      airGapHeightCm: curStage.airGapHeightCm,
      powerWatts: 0,
      status: "OPTIMAL (PASSIVE ZERO-POWER)",
      method: "Kratky Passive Non-Circulating"
    };
  },

  /**
   * Set active growth stage (0 to 3)
   */
  setStage: function(stageIdx) {
    this.selectedStageIndex = parseInt(stageIdx, 10);
    this.render();
  },

  /**
   * Set active crop
   */
  setCrop: function(cropId) {
    this.selectedCropId = cropId;
    this.render();
  },

  /**
   * Select a component to inspect in the 3D twin
   */
  inspectComponent: function(compKey) {
    this.inspectedComponentId = compKey;
    this.render();
    const inspectorEl = document.getElementById("kratky-inspector-panel");
    if (inspectorEl) {
      inspectorEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  },

  /**
   * Toggle between Simulated and Live Hardware Telemetry
   */
  toggleSimulationMode: function() {
    this.isSimulated = !this.isSimulated;
    this.render();
    if (window.showToast) {
      window.showToast(`AgriHydro Telemetry: ${this.isSimulated ? "SIMULATED BIOLOGICAL MODEL" : "MCU ADC / 1-WIRE HARDWARE PROBES"}`);
    }
  },

  /**
   * Handle user submitting question to Kratky AI Assistant
   */
  handleChatSubmit: async function(e) {
    if (e) e.preventDefault();
    const input = document.getElementById("input-kratky-chat");
    if (!input) return;
    const query = input.value.trim();
    if (!query) return;
    input.value = "";
    this.sendAssistantMessage(query);
  },

  /**
   * Send question to Kratky Assistant
   */
  sendAssistantMessage: async function(queryText) {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    this.chatMessages.push({ role: "user", text: queryText, time: timeStr });
    this.renderChatMessages();

    // Show typing state
    const container = document.getElementById("kratky-chat-messages");
    if (container) {
      const typingDiv = document.createElement("div");
      typingDiv.id = "kratky-assistant-typing";
      typingDiv.className = "flex items-center gap-2 p-3 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400";
      typingDiv.innerHTML = `
        <span class="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse"></span>
        <span class="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse delay-100"></span>
        <span class="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse delay-200"></span>
        <span>Kratky Assistant consulting agronomic principles...</span>
      `;
      container.appendChild(typingDiv);
      container.scrollTop = container.scrollHeight;
    }

    // Try resolving locally first from QA database or fallback to Gemini AI
    let reply = "";
    const qLower = queryText.toLowerCase();

    // Check pre-configured knowledge
    const matchedQa = this.assistantQa.find(qa => {
      const cleanQ = qa.q.toLowerCase();
      if (qLower.includes("how does") && qLower.includes("work")) return true;
      if (qLower.includes("oxygen") || qLower.includes("breathe") || qLower.includes("air gap")) return cleanQ.includes("oxygen");
      if (qLower.includes("refill") || qLower.includes("drown") || qLower.includes("top up")) return cleanQ.includes("refill");
      if (qLower.includes("ph") || qLower.includes("ec") || qLower.includes("tds")) return cleanQ.includes("ph");
      if (qLower.includes("algae") || qLower.includes("yellow") || qLower.includes("troubleshoot")) return cleanQ.includes("algae");
      if (qLower.includes("school") || qLower.includes("cost") || qLower.includes("price") || qLower.includes("diy")) return cleanQ.includes("school");
      return false;
    });

    if (matchedQa) {
      reply = matchedQa.a;
    } else if (window.AgriAPI && typeof window.AgriAPI.sendChatMessage === "function") {
      try {
        const curCrop = this.crops.find(c => c.id === this.selectedCropId) || this.crops[0];
        const curStage = this.stages[this.selectedStageIndex];
        const kratkyContext = `
Active Module: AgriHydro (Kratky Passive Non-Circulating Hydroponics)
Crop: ${curCrop.name} (${curCrop.variety}), Day ${curCrop.daysInCrop} of ${curCrop.daysToHarvest}
Growth Stage: ${curStage.name} (${curStage.progressPct}% progress)
Reservoir: 20L Opaque Bucket, Water Height: ${curStage.waterHeightCm} cm, Air Gap: ${curStage.airGapHeightCm} cm, Level: ${curStage.waterLevelPct}%
Telemetry: pH ${this.telemetry.ph.toFixed(2)}, EC ${this.telemetry.ecMscm.toFixed(2)} mS/cm, Water Temp: ${this.telemetry.waterTempC.toFixed(1)}°C
System Mode: 0W Passive (No Electric Pumps, No Airstones, No Moving Parts)
CRITICAL RULE: Do NOT claim to diagnose microbiological plant diseases or fabricate sensor readings. Emphasize Dr. Kratky's air gap oxygenation and caution against refilling to the top.
`;
        const res = await window.AgriAPI.sendChatMessage(queryText, [], kratkyContext, "en");
        if (res && res.reply) reply = res.reply;
      } catch (err) {
        console.warn("AgriHydro Assistant AI call failed, using agronomic rule fallback", err);
      }
    }

    if (!reply) {
      reply = `In the **Kratky passive hydroponics method**, plant roots access dissolved nutrients from the lower solution while absorbing atmospheric oxygen through specialized adventitious "air roots" in the expanding humid air gap. Your current reservoir stands at **${this.stages[this.selectedStageIndex].waterLevelPct}%** with an air gap of **${this.stages[this.selectedStageIndex].airGapHeightCm} cm**. Always ensure the container remains 100% light-proof and avoid refilling to the top to protect the oxygen roots.`;
    }

    const typingEl = document.getElementById("kratky-assistant-typing");
    if (typingEl) typingEl.remove();

    this.chatMessages.push({ role: "assistant", text: reply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
    this.renderChatMessages();
  },

  /**
   * Render chat bubbles inside assistant container
   */
  renderChatMessages: function() {
    const container = document.getElementById("kratky-chat-messages");
    if (!container) return;

    if (this.chatMessages.length === 0) {
      container.innerHTML = `
        <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 space-y-2">
          <p class="font-bold text-teal-300 flex items-center gap-1.5">
            <span>🤖</span> <span>Kratky Agronomic Guidance Assistant</span>
          </p>
          <p class="text-slate-400 leading-relaxed">
            Welcome to the AgriHydro Kratky Assistant. Ask questions about passive oxygenation, reservoir monitoring, nutrient salt formulation, or troubleshooting.
          </p>
          <div class="pt-2 text-[10px] text-slate-500 italic border-t border-slate-800/80">
            Guidance note: Assistant provides agronomic and engineering guidance; it does not diagnose specific plant diseases or generate unmeasured sensor data.
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = this.chatMessages.map(msg => {
      const isUser = msg.role === "user";
      return `
        <div class="flex ${isUser ? 'justify-end' : 'justify-start'}">
          <div class="max-w-[88%] p-3.5 rounded-2xl ${
            isUser 
              ? 'bg-teal-500 text-black font-medium rounded-tr-xs shadow-md' 
              : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-xs shadow-lg space-y-1'
          }">
            <div class="text-xs leading-relaxed select-text whitespace-pre-line">${escapeHtml(msg.text)}</div>
            <span class="text-[9px] ${isUser ? 'text-teal-950 font-bold' : 'text-slate-500'} block text-right font-mono">${msg.time}</span>
          </div>
        </div>
      `;
    }).join("");

    container.scrollTop = container.scrollHeight;
  },

  /**
   * Main Render Function
   */
  render: function() {
    const container = document.getElementById("hydroponics-root") || document.getElementById("hydroponics-container") || document.getElementById("section-hydroponics");
    if (!container) return;

    const curCrop = this.crops.find(c => c.id === this.selectedCropId) || this.crops[0];
    const curStage = this.stages[this.selectedStageIndex];
    const comp = this.components[this.inspectedComponentId] || this.components.air_gap;
    const t = this.telemetry;

    // Days remaining calculation
    const daysRemaining = Math.max(0, curCrop.daysToHarvest - curCrop.daysInCrop);

    container.innerHTML = `
      <div class="space-y-6">

        <!-- Top Header Banner -->
        <div class="p-6 rounded-3xl glass-card relative overflow-hidden flex flex-wrap items-center justify-between gap-6 border-l-4 border-l-teal-500">
          <div class="space-y-1.5 max-w-2xl">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                this.isSimulated 
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' 
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }">
                ● ${this.isSimulated ? 'SIMULATED KRATKY BIOLOGICAL MODEL' : 'MCU ADC & 1-WIRE HARDWARE PROBES'}
              </span>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-teal-500/20 text-teal-300 border border-teal-500/40">
                ⚡ 0 WATTS (ZERO-POWER PASSIVE)
              </span>
            </div>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>💧</span> <span>AgriHydro — Passive Kratky Hydroponics OS</span>
            </h2>
            <p class="text-xs text-slate-300 leading-relaxed">
              Low-cost, non-circulating passive hydroponics designed for rural villages, school science prototypes, and off-grid food resilience. Zero electric pumps, zero air stones, zero moving parts.
            </p>
          </div>

          <!-- Actions Header -->
          <div class="flex items-center gap-3">
            <button onclick="HydroponicsManager.toggleSimulationMode()" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-emerald-950/60 font-bold text-xs shadow flex items-center gap-1.5 transition-all">
              <span>🔄</span> <span>${this.isSimulated ? 'Switch to Hardware Probes' : 'Switch to Simulation'}</span>
            </button>
            <button onclick="if(window.AgriBot) AgriBot.openWithPrompt('Explain the Kratky passive hydroponics method and how air roots absorb oxygen.')" class="px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-black font-bold text-xs shadow-lg shadow-teal-500/20 flex items-center gap-1.5 transition-all">
              <span>🤖</span> <span>Ask AgriBot</span>
            </button>
          </div>
        </div>

        <!-- 4 Primary Kratky Telemetry KPI Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          
          <!-- Crop & Growth Stage Card -->
          <div class="p-5 rounded-2xl glass-card space-y-1.5">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Cultivated Crop & Stage</span>
              <span class="text-base">${curCrop.icon}</span>
            </div>
            <strong class="text-xl sm:text-2xl font-black text-white block truncate">${curCrop.name}</strong>
            <div class="text-[10px] text-teal-400 flex items-center justify-between font-mono pt-1">
              <span>Day ${curCrop.daysInCrop} / ${curCrop.daysToHarvest}</span>
              <span class="font-bold text-amber-300">${daysRemaining} Days to Harvest</span>
            </div>
          </div>

          <!-- Reservoir Fill & Air Gap Level Card -->
          <div class="p-5 rounded-2xl glass-card space-y-1.5">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Reservoir & Air Gap</span>
              <span class="text-cyan-400">🫁</span>
            </div>
            <strong class="text-xl sm:text-2xl font-black text-white font-mono">${curStage.volumeLiters.toFixed(1)} L <span class="text-xs text-slate-400 font-normal">(${curStage.waterLevelPct}%)</span></strong>
            <div class="text-[10px] text-cyan-300 flex items-center justify-between font-mono pt-1">
              <span>Water: ${curStage.waterHeightCm.toFixed(1)} cm</span>
              <span class="font-bold text-emerald-400">Air Gap: ${curStage.airGapHeightCm.toFixed(1)} cm</span>
            </div>
          </div>

          <!-- Solution pH & EC Mineral Strength -->
          <div class="p-5 rounded-2xl glass-card space-y-1.5">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Solution pH & EC Strength</span>
              <span class="text-emerald-400">⚖️</span>
            </div>
            <strong class="text-xl sm:text-2xl font-black text-emerald-400 font-mono">pH ${t.ph.toFixed(2)} • ${t.ecMscm.toFixed(2)} <span class="text-xs font-normal">mS/cm</span></strong>
            <div class="text-[10px] text-slate-400 flex items-center justify-between font-mono pt-1">
              <span>Target: 5.8 – 6.2 pH</span>
              <span class="text-teal-300 font-mono">TDS: ${t.tdsPpm} ppm</span>
            </div>
          </div>

          <!-- Water Temp & Power Consumption -->
          <div class="p-5 rounded-2xl glass-card space-y-1.5">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Water Temp & Power Draw</span>
              <span class="text-amber-400">⚡</span>
            </div>
            <strong class="text-xl sm:text-2xl font-black text-white font-mono">${t.waterTempC.toFixed(1)}°C <span class="text-xs font-normal text-slate-400">(Optimal)</span></strong>
            <div class="text-[10px] text-emerald-400 flex items-center justify-between font-mono pt-1">
              <span>0.00 W (No Pump Draw)</span>
              <span class="font-bold text-cyan-300">100% Health</span>
            </div>
          </div>

        </div>

        <!-- Interactive Crop Selector Dock -->
        <div class="p-4 rounded-2xl glass-card flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2">
            <span class="text-base">🌱</span>
            <div>
              <span class="text-xs font-bold text-white block">Select Kratky Subsystem Crop:</span>
              <span class="text-[10px] text-slate-400">Optimized for single-fill non-circulating water budgets</span>
            </div>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            ${this.crops.map(c => `
              <button onclick="HydroponicsManager.setCrop('${c.id}')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                c.id === this.selectedCropId 
                  ? 'bg-teal-500 text-black shadow-lg shadow-teal-500/20' 
                  : 'bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300'
              }">
                <span>${c.icon}</span> <span>${c.name}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- MAIN DUAL-COLUMN SECTION: Interactive 3D Digital Twin & Component Inspector -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          <!-- LEFT: 3D Digital Twin Viewport (7 Cols) -->
          <div class="lg:col-span-7 p-6 rounded-3xl glass-card space-y-4">
            
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-950/60 pb-3">
              <div>
                <h3 class="text-sm font-bold text-white flex items-center gap-2">
                  <span>🔬</span> <span>Interactive 3D Digital Twin — Kratky Cutaway System</span>
                </h3>
                <p class="text-xs text-slate-400">Click any component pin below to inspect its biological function and school DIY tips.</p>
              </div>
              <span class="text-[10px] font-mono text-teal-400 bg-slate-900 px-2.5 py-1 rounded-full border border-teal-500/30">
                ACTIVE STAGE: ${curStage.name.split(':')[0]}
              </span>
            </div>

            <!-- Growth Stage Controller Bar -->
            <div class="space-y-1.5 bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800">
              <div class="flex items-center justify-between text-xs text-slate-300">
                <span class="font-bold flex items-center gap-1.5">
                  <span>📈</span> <span>Simulate Natural Water Depletion & Root Growth:</span>
                </span>
                <span class="font-mono text-teal-300 font-bold text-[11px]">${curStage.daysRange}</span>
              </div>
              
              <div class="grid grid-cols-4 gap-2 pt-1">
                ${this.stages.map((st, idx) => `
                  <button onclick="HydroponicsManager.setStage(${idx})" class="p-2 rounded-xl text-center transition-all ${
                    idx === this.selectedStageIndex 
                      ? 'bg-teal-500 text-black font-extrabold shadow-md' 
                      : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                  }">
                    <div class="text-[10px] uppercase tracking-wider block font-bold">Stage ${idx + 1}</div>
                    <div class="text-[9px] opacity-80 truncate">${st.waterLevelPct}% Water</div>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- 3D SVG Digital Twin Schematic Graphic -->
            <div class="p-3 rounded-2xl bg-[#06120e] border border-teal-950/60 overflow-hidden relative select-none">
              ${this.renderDigitalTwinSvg(curCrop, curStage)}
            </div>

            <!-- Hotspot Clickable Quick Filter Pills -->
            <div class="space-y-1.5 pt-1">
              <span class="text-[11px] text-slate-400 block font-medium">Click a component hotspot to inspect:</span>
              <div class="flex flex-wrap items-center gap-1.5 text-xs">
                ${Object.keys(this.components).map(k => {
                  const c = this.components[k];
                  const isInspected = k === this.inspectedComponentId;
                  return `
                    <button onclick="HydroponicsManager.inspectComponent('${k}')" class="px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 ${
                      isInspected 
                        ? 'bg-teal-500 text-black shadow' 
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
                    }">
                      <span>${c.icon}</span> <span>${c.name.split(' (')[0]}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

          </div>

          <!-- RIGHT: Component Deep Inspector & Kratky AI Assistant (5 Cols) -->
          <div class="lg:col-span-5 space-y-6">
            
            <!-- Component Deep Inspector Panel -->
            <div id="kratky-inspector-panel" class="p-5 rounded-2xl glass-card space-y-3.5 border-l-4 border-l-cyan-400">
              <div class="flex items-center justify-between border-b border-slate-800 pb-2">
                <div class="flex items-center gap-2">
                  <span class="text-2xl">${comp.icon}</span>
                  <div>
                    <h4 class="text-sm font-bold text-white">${comp.name}</h4>
                    <span class="text-[9px] font-mono text-cyan-400 font-bold tracking-wider">${comp.tag}</span>
                  </div>
                </div>
              </div>

              <!-- Role & Function -->
              <div class="space-y-1">
                <span class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">System Role</span>
                <p class="text-xs text-slate-200 leading-relaxed">${comp.role}</p>
              </div>

              <!-- Scientific Mechanism -->
              <div class="space-y-1 p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <span class="text-[10px] uppercase font-bold text-teal-400 tracking-wider flex items-center gap-1">
                  <span>🔬</span> <span>Agronomic Science</span>
                </span>
                <p class="text-xs text-slate-300 leading-relaxed">${comp.science}</p>
              </div>

              <!-- School DIY / Cost Tip -->
              <div class="space-y-1 p-3 rounded-xl bg-teal-950/30 border border-teal-500/30">
                <span class="text-[10px] uppercase font-bold text-amber-300 tracking-wider flex items-center gap-1">
                  <span>🏫</span> <span>School DIY & Low-Cost Prototype Tip</span>
                </span>
                <p class="text-xs text-slate-300 leading-relaxed">${comp.diySchoolTip}</p>
              </div>
            </div>

            <!-- Kratky Interactive AI Assistant -->
            <div class="p-5 rounded-2xl glass-card space-y-3">
              <div class="flex items-center justify-between border-b border-slate-800 pb-2">
                <div class="flex items-center gap-2">
                  <span class="text-xl">🤖</span>
                  <h4 class="text-sm font-bold text-white">Kratky Agronomic Copilot</h4>
                </div>
                <span class="text-[9px] px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30 font-mono">
                  LIVE CONTEXT
                </span>
              </div>

              <!-- Assistant Messages Scrollbox -->
              <div id="kratky-chat-messages" class="h-56 overflow-y-auto space-y-2.5 pr-1 text-xs select-text">
                <!-- Injected via renderChatMessages() -->
              </div>

              <!-- Quick Suggested Question Chips -->
              <div class="flex items-center gap-1.5 overflow-x-auto pb-1 text-[10px] whitespace-nowrap scrollbar-none">
                <button onclick="HydroponicsManager.sendAssistantMessage('How does the Kratky method work without electric pumps?')" class="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-teal-300 border border-teal-500/30">🌱 Zero pumps?</button>
                <button onclick="HydroponicsManager.sendAssistantMessage('How do plant roots get oxygen without an airstone bubbler?')" class="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-teal-300 border border-teal-500/30">🫁 How roots breathe?</button>
                <button onclick="HydroponicsManager.sendAssistantMessage('Why should I NEVER refill the reservoir back to the top?')" class="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-300 border border-amber-500/30">⚠️ Never refill top?</button>
                <button onclick="HydroponicsManager.sendAssistantMessage('What do our current pH (5.92) and EC (1.48 mS/cm) readings mean?')" class="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800">🧪 pH & EC explained?</button>
                <button onclick="HydroponicsManager.sendAssistantMessage('How can a rural school build a Kratky prototype for under ₹500?')" class="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800">🏫 ₹500 School Kit?</button>
              </div>

              <!-- Chat Input Form -->
              <form onsubmit="HydroponicsManager.handleChatSubmit(event)" class="flex items-center gap-2 pt-1">
                <input id="input-kratky-chat" type="text" placeholder="Ask about Kratky air gap, nutrients, or troubleshooting..." class="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-teal-500 placeholder-slate-500">
                <button type="submit" class="px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-black font-bold text-xs transition-all shadow-md shadow-teal-500/20 flex items-center justify-center">
                  ➤
                </button>
              </form>
            </div>

          </div>

        </div>

        <!-- 7-STAGE EDUCATIONAL PROCESS VISUAL TIMELINE -->
        <div class="p-6 rounded-3xl glass-card space-y-4">
          <div class="border-b border-emerald-950/60 pb-2">
            <h3 class="text-sm font-bold text-white flex items-center gap-2">
              <span>📚</span> <span>Step-by-Step Educational Process: The 7 Principles of Kratky Hydroponics</span>
            </h3>
            <p class="text-xs text-slate-400">Comprehensive pedagogical walkthrough for students, smallholder farmers, and rural community members.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
            ${this.educationalSteps.map((step, idx) => `
              <div class="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80 hover:border-teal-500/40 transition-all space-y-2">
                <div class="flex items-center justify-between text-xs">
                  <span class="w-6 h-6 rounded-full bg-teal-500 text-black font-extrabold flex items-center justify-center text-[11px]">${step.step}</span>
                  <span class="text-xl">${step.icon}</span>
                </div>
                <h4 class="text-xs font-bold text-white">${step.title}</h4>
                <p class="text-[11px] text-teal-300 font-medium">${step.summary}</p>
                <p class="text-[10px] text-slate-400 leading-relaxed">${step.detail}</p>
                <div class="pt-2 border-t border-slate-900 text-[9px] text-amber-300 font-mono">
                  💡 DIY Tip: ${step.schoolDiy}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- SCHOOL PROTOTYPE & COST COMPARISON: KRATKY vs TRADITIONAL NFT -->
        <div class="p-6 rounded-3xl glass-card space-y-4">
          <div class="border-b border-emerald-950/60 pb-2">
            <h3 class="text-sm font-bold text-white flex items-center gap-2">
              <span>💰</span> <span>School Prototype Feasibility: Kratky Passive vs Active Pumped Hydroponics (NFT)</span>
            </h3>
            <p class="text-xs text-slate-400">Comparative economic analysis demonstrating why Kratky is ideal for resource-constrained schools and rural village micro-farms.</p>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-900/80 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th class="py-3 px-3">System Parameter</th>
                  <th class="py-3 px-3 text-teal-400 font-bold">Kratky Passive (AgriHydro Pro)</th>
                  <th class="py-3 px-3 text-rose-400 font-bold">Conventional NFT / DWC Setup</th>
                  <th class="py-3 px-3 text-slate-300">Rural Resilience Impact</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 text-slate-300">
                <tr class="hover:bg-slate-900/40 transition">
                  <td class="py-2.5 px-3 font-semibold text-white">Initial Capital Cost (Capex)</td>
                  <td class="py-2.5 px-3 text-emerald-400 font-bold">~₹450 – ₹600 (Single 20L Bucket Unit)</td>
                  <td class="py-2.5 px-3 text-rose-300">~₹9,500 – ₹14,000 (Pumps, PVC, Chiller)</td>
                  <td class="py-2.5 px-3 text-[11px] text-slate-400">95% cheaper; affordable on school lab budget</td>
                </tr>
                <tr class="hover:bg-slate-900/40 transition">
                  <td class="py-2.5 px-3 font-semibold text-white">Continuous Electricity Draw</td>
                  <td class="py-2.5 px-3 text-emerald-400 font-bold">0.00 Watts (Zero Grid Power)</td>
                  <td class="py-2.5 px-3 text-rose-300">35W – 65W Continuous (24/7/365)</td>
                  <td class="py-2.5 px-3 text-[11px] text-slate-400">Zero electricity cost; survives village load shedding</td>
                </tr>
                <tr class="hover:bg-slate-900/40 transition">
                  <td class="py-2.5 px-3 font-semibold text-white">Vulnerability to Power Cut</td>
                  <td class="py-2.5 px-3 text-emerald-400 font-bold">ZERO Risk (Independent of Power)</td>
                  <td class="py-2.5 px-3 text-rose-300">CATASTROPHIC (Crop dies in 3 hours)</td>
                  <td class="py-2.5 px-3 text-[11px] text-slate-400">Passive roots survive days of blackout without harm</td>
                </tr>
                <tr class="hover:bg-slate-900/40 transition">
                  <td class="py-2.5 px-3 font-semibold text-white">Moving Mechanical Parts</td>
                  <td class="py-2.5 px-3 text-emerald-400 font-bold">None (No Submersible/Air Pumps)</td>
                  <td class="py-2.5 px-3 text-rose-300">Submersible pump, air pump, solenoid valves</td>
                  <td class="py-2.5 px-3 text-[11px] text-slate-400">Zero pump clogging, zero impellor burnout</td>
                </tr>
                <tr class="hover:bg-slate-900/40 transition">
                  <td class="py-2.5 px-3 font-semibold text-white">Water Consumption</td>
                  <td class="py-2.5 px-3 text-emerald-400 font-bold">12 – 15 Liters per Head (Exact Batch)</td>
                  <td class="py-2.5 px-3 text-rose-300">High Evaporative Loss in Channels</td>
                  <td class="py-2.5 px-3 text-[11px] text-slate-400">Enclosed lid preserves 98% of transpirational water</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    `;

    // Render initial chat messages
    this.renderChatMessages();
  },

  /**
   * Render Interactive 3D Digital Twin Cutaway SVG
   */
  renderDigitalTwinSvg: function(crop, stage) {
    // Dynamic coordinate calculations based on water level
    const tankTop = 50;
    const tankBottom = 330;
    const tankHeight = tankBottom - tankTop; // 280px
    const currentWaterY = tankTop + (tankHeight * (1 - (stage.waterLevelPct / 100)));
    const waterDepth = tankBottom - currentWaterY;
    const airGapHeight = currentWaterY - tankTop;

    return `
      <svg viewBox="0 0 860 400" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="kratkyWater" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.85"/>
            <stop offset="60%" stop-color="#0e7490" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#083344" stop-opacity="0.95"/>
          </linearGradient>
          <linearGradient id="kratkyAirGap" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#14b8a6" stop-opacity="0.12"/>
            <stop offset="100%" stop-color="#06b6d4" stop-opacity="0.05"/>
          </linearGradient>
          <linearGradient id="bucketPlastic" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="50%" stop-color="#1e293b"/>
            <stop offset="100%" stop-color="#0f172a"/>
          </linearGradient>
          <linearGradient id="netCupGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#334155"/>
            <stop offset="100%" stop-color="#1e293b"/>
          </linearGradient>
          <pattern id="clayPebbles" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="4.5" fill="#c2410c" stroke="#9a3412" stroke-width="0.8"/>
            <circle cx="2" cy="2" r="1.5" fill="#ea580c"/>
          </pattern>
        </defs>

        <!-- BACKGROUND LAB BENCH GRID -->
        <pattern id="twinGrid" width="25" height="25" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.6" fill="#334155" opacity="0.3"/>
        </pattern>
        <rect width="860" height="400" fill="url(#twinGrid)"/>

        <!-- MAIN 3D KRATKY BUCKET CUTAWAY (Center-Left) -->
        <g id="kratky_cutaway" transform="translate(180, 0)">
          
          <!-- Outer Opaque Tank Shadow / Back Wall -->
          <rect x="40" y="50" width="280" height="280" rx="14" fill="url(#bucketPlastic)" stroke="#334155" stroke-width="2"/>
          <path d="M 40 50 Q 180 35 320 50 L 320 330 Q 180 345 40 330 Z" fill="#090d16" stroke="#475569" stroke-width="1.5"/>

          <!-- 1. NUTRIENT SOLUTION LEVEL (Dynamic height based on stage) -->
          <rect x="44" y="${currentWaterY}" width="272" height="${waterDepth}" rx="4" fill="url(#kratkyWater)"/>
          
          <!-- Water Surface Line & Ripple -->
          <path d="M 44 ${currentWaterY} Q 110 ${currentWaterY - 3} 180 ${currentWaterY} T 316 ${currentWaterY}" fill="none" stroke="#22d3ee" stroke-width="2.5"/>
          <text x="50" y="${currentWaterY - 8}" fill="#22d3ee" font-size="9" font-family="monospace" font-weight="bold">WATER LEVEL: ${stage.waterLevelPct}% (${stage.waterHeightCm.toFixed(1)} cm)</text>

          <!-- 2. HUMID OXYGEN AIR GAP (Expanding zone between lid and water) -->
          <rect x="44" y="52" width="272" height="${airGapHeight - 2}" fill="url(#kratkyAirGap)"/>
          
          <!-- Humid Oxygen Particle Diffusion Indicators -->
          <g opacity="0.6">
            <circle cx="80" cy="${50 + airGapHeight * 0.3}" r="3" fill="#5eead4">
              <animate attributeName="cy" from="${50 + airGapHeight * 0.4}" to="${50 + airGapHeight * 0.2}" dur="2.5s" repeatCount="indefinite"/>
            </circle>
            <circle cx="140" cy="${50 + airGapHeight * 0.6}" r="2" fill="#5eead4">
              <animate attributeName="cy" from="${50 + airGapHeight * 0.7}" to="${50 + airGapHeight * 0.4}" dur="3.2s" repeatCount="indefinite"/>
            </circle>
            <circle cx="240" cy="${50 + airGapHeight * 0.4}" r="2.5" fill="#5eead4">
              <animate attributeName="cy" from="${50 + airGapHeight * 0.5}" to="${50 + airGapHeight * 0.3}" dur="2.8s" repeatCount="indefinite"/>
            </circle>
            <circle cx="280" cy="${50 + airGapHeight * 0.7}" r="2" fill="#5eead4">
              <animate attributeName="cy" from="${50 + airGapHeight * 0.8}" to="${50 + airGapHeight * 0.5}" dur="3.5s" repeatCount="indefinite"/>
            </circle>
          </g>
          
          <text x="180" y="${50 + airGapHeight * 0.55}" fill="#5eead4" font-size="10" font-weight="bold" text-anchor="middle" letter-spacing="1">
            HUMID O₂ AIR GAP (${stage.airGapHeightCm.toFixed(1)} cm)
          </text>

          <!-- 3. ROOT SYSTEM REPRESENTATION (Differentiated into Air Roots vs Water Roots) -->
          
          <!-- UPPER OXYGEN AIR ROOTS (Fine, fuzzy white branches in the air gap) -->
          <g stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.95">
            <!-- Center Net Cup Base at (180, 85) -->
            <path d="M 180 85 Q 165 110 155 ${Math.min(currentWaterY, 130)}"/>
            <path d="M 180 85 Q 195 110 205 ${Math.min(currentWaterY, 130)}"/>
            <path d="M 175 85 Q 145 105 130 ${Math.min(currentWaterY, 125)}"/>
            <path d="M 185 85 Q 215 105 230 ${Math.min(currentWaterY, 125)}"/>
            
            ${stage.index >= 1 ? `
              <!-- Additional lateral air roots as stage advances -->
              <path d="M 170 85 Q 120 120 110 ${Math.min(currentWaterY, 145)}" stroke-dasharray="2 1"/>
              <path d="M 190 85 Q 240 120 250 ${Math.min(currentWaterY, 145)}" stroke-dasharray="2 1"/>
              <path d="M 175 95 Q 150 130 140 ${Math.min(currentWaterY, 160)}"/>
              <path d="M 185 95 Q 210 130 220 ${Math.min(currentWaterY, 160)}"/>
            ` : ''}

            ${stage.index >= 2 ? `
              <!-- Dense air root lung network for Stage 3 & 4 -->
              <path d="M 165 90 Q 130 145 125 ${Math.min(currentWaterY, 185)}"/>
              <path d="M 195 90 Q 230 145 235 ${Math.min(currentWaterY, 185)}"/>
              <path d="M 180 95 Q 170 150 165 ${Math.min(currentWaterY, 195)}"/>
              <path d="M 180 95 Q 190 150 195 ${Math.min(currentWaterY, 195)}"/>
            ` : ''}
          </g>

          <!-- LOWER WATER / NUTRIENT ROOTS (Deep submerged white cords in solution) -->
          <g stroke="#bae6fd" stroke-width="2.2" stroke-linecap="round" opacity="0.9">
            <path d="M 180 ${currentWaterY} Q 175 ${currentWaterY + 40} 170 ${Math.min(320, currentWaterY + stage.rootDepthCm * 6)}"/>
            <path d="M 180 ${currentWaterY} Q 185 ${currentWaterY + 40} 190 ${Math.min(320, currentWaterY + stage.rootDepthCm * 6)}"/>
            <path d="M 170 ${currentWaterY} Q 155 ${currentWaterY + 35} 145 ${Math.min(315, currentWaterY + stage.rootDepthCm * 5.5)}"/>
            <path d="M 190 ${currentWaterY} Q 205 ${currentWaterY + 35} 215 ${Math.min(315, currentWaterY + stage.rootDepthCm * 5.5)}"/>
            
            ${stage.index >= 2 ? `
              <path d="M 160 ${currentWaterY} Q 130 ${currentWaterY + 50} 125 320"/>
              <path d="M 200 ${currentWaterY} Q 230 ${currentWaterY + 50} 235 320"/>
              <path d="M 175 ${currentWaterY + 20} Q 160 270 155 322"/>
              <path d="M 185 ${currentWaterY + 20} Q 200 270 205 322"/>
            ` : ''}
          </g>

          <!-- 4. SLOTTED NET CUP (Suspended through lid) -->
          <g id="svg_net_cup" class="cursor-pointer" onclick="HydroponicsManager.inspectComponent('net_cup')">
            <!-- Cup Rim resting on lid -->
            <rect x="150" y="46" width="60" height="6" rx="2" fill="#475569" stroke="#94a3b8" stroke-width="1"/>
            <!-- Tapered Mesh Basket -->
            <polygon points="155,52 205,52 195,85 165,85" fill="url(#netCupGrad)" stroke="#64748b" stroke-width="1.5"/>
            <!-- Mesh Slots -->
            <line x1="162" y1="56" x2="169" y2="82" stroke="#0f172a" stroke-width="1.5"/>
            <line x1="172" y1="56" x2="176" y2="82" stroke="#0f172a" stroke-width="1.5"/>
            <line x1="182" y1="56" x2="184" y2="82" stroke="#0f172a" stroke-width="1.5"/>
            <line x1="192" y1="56" x2="191" y2="82" stroke="#0f172a" stroke-width="1.5"/>
            <line x1="198" y1="56" x2="195" y2="82" stroke="#0f172a" stroke-width="1.5"/>
            <!-- Hydroton Clay Pebbles fill -->
            <polygon points="156,54 204,54 194,84 166,84" fill="url(#clayPebbles)" opacity="0.9"/>
          </g>

          <!-- 5. OPAQUE BUCKET RIM & LID -->
          <rect x="30" y="44" width="300" height="10" rx="3" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/>
          <text x="45" y="40" fill="#94a3b8" font-size="8" font-family="monospace">AIRTIGHT OPAQUE LID</text>

          <!-- 6. PLANT FOLIAGE (Scales dynamically based on stage) -->
          <g id="plant_foliage" transform="translate(180, 48) scale(${stage.foliageScale}) translate(-180, -48)">
            ${crop.id === 'lettuce_butterhead' ? `
              <!-- Butterhead Lettuce Leaves -->
              <ellipse cx="180" cy="38" rx="28" ry="16" fill="#10b981" opacity="0.8"/>
              <ellipse cx="165" cy="32" rx="24" ry="14" fill="#34d399" opacity="0.9"/>
              <ellipse cx="195" cy="32" rx="24" ry="14" fill="#059669" opacity="0.9"/>
              <ellipse cx="180" cy="22" rx="20" ry="15" fill="#6ee7b7" opacity="0.95"/>
              <ellipse cx="170" cy="18" rx="16" ry="12" fill="#a7f3d0"/>
              <ellipse cx="190" cy="18" rx="16" ry="12" fill="#34d399"/>
              <ellipse cx="180" cy="12" rx="14" ry="10" fill="#ecfdf5"/>
            ` : `
              <!-- Herb / Foliage Alternate Render -->
              <path d="M 180 48 Q 165 25 150 18 Q 170 20 180 48" fill="#10b981"/>
              <path d="M 180 48 Q 195 25 210 18 Q 190 20 180 48" fill="#059669"/>
              <path d="M 180 48 Q 180 15 180 5 Q 185 20 180 48" fill="#34d399"/>
              <path d="M 180 35 Q 155 10 145 0 Q 165 15 180 35" fill="#6ee7b7"/>
              <path d="M 180 35 Q 205 10 215 0 Q 195 15 180 35" fill="#10b981"/>
            `}
          </g>

          <!-- 7. MECHANICAL FLOAT LEVEL SENSOR (Attached on left wall) -->
          <g id="svg_float_sensor" class="cursor-pointer" onclick="HydroponicsManager.inspectComponent('float_sensor')">
            <rect x="42" y="180" width="8" height="120" rx="2" fill="#334155"/>
            <!-- Sensor Float Ring -->
            <rect x="38" y="${Math.max(182, Math.min(295, currentWaterY - 5))}" width="16" height="12" rx="3" fill="#facc15" stroke="#ca8a04" stroke-width="1"/>
            <text x="58" y="295" fill="#facc15" font-size="7" font-family="monospace">FLOAT SENSOR</text>
          </g>

          <!-- 8. OPAQUE WALL CUTAWAY LABEL (Bottom Right) -->
          <rect x="40" y="318" width="280" height="14" rx="2" fill="#0f172a" opacity="0.9"/>
          <text x="180" y="328" fill="#64748b" font-size="8" font-family="monospace" text-anchor="middle">
            OPAQUE BUCKET PREVENTS ALGAE (LIGHT PENETRATION: 0.0%)
          </text>
        </g>

        <!-- INTERACTIVE HOTSPOT CALLOUT LABELS & PINS (Right Side Callouts) -->
        
        <!-- Pin 1: Net Cup & Medium -->
        <g class="cursor-pointer group" onclick="HydroponicsManager.inspectComponent('net_cup')">
          <line x1="390" y1="65" x2="520" y2="65" stroke="#14b8a6" stroke-width="1.5" stroke-dasharray="3 3"/>
          <circle cx="390" cy="65" r="5" fill="#14b8a6" stroke="#ffffff" stroke-width="1.5"/>
          <rect x="520" y="50" width="280" height="32" rx="8" fill="#0f172a" stroke="#14b8a6" stroke-width="1.5"/>
          <text x="532" y="66" fill="#f8fafc" font-size="11" font-weight="bold">1. Net Cup & Inert Hydroton</text>
          <text x="532" y="76" fill="#94a3b8" font-size="8">Anchors stem; initial capillary wicking</text>
        </g>

        <!-- Pin 2: Upper Air Roots -->
        <g class="cursor-pointer group" onclick="HydroponicsManager.inspectComponent('air_roots')">
          <line x1="390" y1="120" x2="520" y2="120" stroke="#5eead4" stroke-width="1.5" stroke-dasharray="3 3"/>
          <circle cx="390" cy="120" r="5" fill="#5eead4" stroke="#ffffff" stroke-width="1.5"/>
          <rect x="520" y="105" width="280" height="32" rx="8" fill="#0f172a" stroke="#5eead4" stroke-width="1.5"/>
          <text x="532" y="121" fill="#f8fafc" font-size="11" font-weight="bold">2. Upper Oxygen Roots ("Air Roots")</text>
          <text x="532" y="131" fill="#5eead4" font-size="8">Absorbs atmospheric O₂ in 100% RH gap</text>
        </g>

        <!-- Pin 3: Humid Air Gap -->
        <g class="cursor-pointer group" onclick="HydroponicsManager.inspectComponent('air_gap')">
          <line x1="390" y1="175" x2="520" y2="175" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="3 3"/>
          <circle cx="390" cy="175" r="5" fill="#38bdf8" stroke="#ffffff" stroke-width="1.5"/>
          <rect x="520" y="160" width="280" height="32" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/>
          <text x="532" y="176" fill="#f8fafc" font-size="11" font-weight="bold">3. Humid Air Chamber (${stage.airGapHeightCm.toFixed(1)} cm)</text>
          <text x="532" y="186" fill="#7dd3fc" font-size="8">Expands as plant drinks; never refill top!</text>
        </g>

        <!-- Pin 4: Nutrient Solution & Lower Water Roots -->
        <g class="cursor-pointer group" onclick="HydroponicsManager.inspectComponent('water_roots')">
          <line x1="390" y1="240" x2="520" y2="240" stroke="#06b6d4" stroke-width="1.5" stroke-dasharray="3 3"/>
          <circle cx="390" cy="240" r="5" fill="#06b6d4" stroke="#ffffff" stroke-width="1.5"/>
          <rect x="520" y="225" width="280" height="32" rx="8" fill="#0f172a" stroke="#06b6d4" stroke-width="1.5"/>
          <text x="532" y="241" fill="#f8fafc" font-size="11" font-weight="bold">4. Lower Submerged Water Roots</text>
          <text x="532" y="251" fill="#67e8f9" font-size="8">Deep mineral & hydration uptake (pH 5.92)</text>
        </g>

        <!-- Pin 5: Opaque Container Barrier -->
        <g class="cursor-pointer group" onclick="HydroponicsManager.inspectComponent('opaque_tank')">
          <line x1="390" y1="300" x2="520" y2="300" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="3 3"/>
          <circle cx="390" cy="300" r="5" fill="#f59e0b" stroke="#ffffff" stroke-width="1.5"/>
          <rect x="520" y="285" width="280" height="32" rx="8" fill="#0f172a" stroke="#f59e0b" stroke-width="1.5"/>
          <text x="532" y="301" fill="#f8fafc" font-size="11" font-weight="bold">5. Opaque 20L Reservoir</text>
          <text x="532" y="311" fill="#fcd34d" font-size="8">Blocks sunlight 100% to eradicate algae</text>
        </g>

      </svg>
    `;
  }
};

// Global helper for HTML escaping
function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

window.HydroponicsManager = HydroponicsManager;
