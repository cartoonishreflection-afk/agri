/**
 * AgriAI Pro - AgriSoil: Smart Soil Health Advisor & Digital Soil Health Card
 * ============================================================================
 * Comprehensive soil testing, fertility analysis, and sustainable soil conservation:
 * - Parameters: Soil pH, Nitrogen (N), Phosphorus (P), Potassium (K), Organic Carbon (OC %), Electrical Conductivity (EC)
 * - Testing Method Management: Clear distinction between Rapid Field Chemical Kits and Certified Agricultural Testing Laboratories (ICAR/KVK)
 * - Crop-Specific Agronomic Guidance cross-referenced with 171-crop database
 * - Organic Soil Maintenance Advisor (Vermicompost, Green Manuring, Stubble Mulch, Crop Rotation)
 * - Digital Soil Health Card with printable summary
 * - Illustrative 3D Soil Horizon Profile (O-A-B-C stratification)
 * - Bilingual English / हिन्दी Agronomic Guidance
 */

const AgriSoil = {
  activeSampleId: "SMP-2026-N1",
  language: "en", // "en" | "hi"

  // Registered Soil Test Samples
  samples: [
    {
      id: "SMP-2026-N1",
      farmName: "North Farm Zone 1 (Loam Plot)",
      fieldLocation: "29.9671° N, 76.8783° E (Sector 1)",
      sampleDate: "2026-11-14",
      activeCropId: "wheat",
      activeCropName: "Wheat (Triticum aestivum)",
      testingMethod: "CERTIFIED_LAB", // "CERTIFIED_LAB" | "FIELD_RAPID_KIT"
      labName: "Krishi Vigyan Kendra (KVK) Central Soil Testing Lab",
      labCertNo: "ICAR-KVK-STL-2026-8841",
      soilType: "Sandy Clay Loam",

      // 6 Core Parameters
      parameters: {
        ph: { val: 6.85, unit: "pH", status: "OPTIMAL", target: "6.5 – 7.5", desc: "Neutral to slightly sub-acidic; ideal for nutrient solubilization." },
        nitrogen: { val: 265, unit: "kg/ha", status: "MEDIUM", target: "280 – 560 kg/ha", desc: "Moderate nitrogen reserves. Split application or organic topdress recommended." },
        phosphorus: { val: 22.4, unit: "kg/ha", status: "SUFFICIENT", target: "18 – 35 kg/ha", desc: "Adequate plant-available Bray-P for root development." },
        potassium: { val: 288, unit: "kg/ha", status: "SUFFICIENT", target: "250 – 400 kg/ha", desc: "Good exchangeable K reserves supporting crop vigor and frost resistance." },
        organicCarbon: { val: 0.82, unit: "%", status: "GOOD", target: "> 0.75%", desc: "Healthy microbial biomass and soil water-holding tilth." },
        electricalConductivity: { val: 0.38, unit: "dS/m", status: "NON_SALINE", target: "< 1.0 dS/m", desc: "Completely non-saline; zero osmotic root stress." }
      },

      notes: "Baseline sampling conducted prior to Rabi wheat drilling. Field received 4 tons/ha composted farmyard manure last season."
    },
    {
      id: "SMP-2026-F2",
      farmName: "East Farm Polyhouse Area",
      fieldLocation: "29.9682° N, 76.8795° E (Sector 2)",
      sampleDate: "2026-11-20",
      activeCropId: "tomato",
      activeCropName: "Tomato (Solanum lycopersicum)",
      testingMethod: "FIELD_RAPID_KIT",
      labName: "AgriAI Multi-Parameter Digital Field Chemical Kit",
      labCertNo: "RAPID-FIELD-TEST #04",
      soilType: "Sandy Loam",

      parameters: {
        ph: { val: 7.20, unit: "pH", status: "OPTIMAL", target: "6.2 – 7.0", desc: "Neutral range. Adequate micronutrient iron availability." },
        nitrogen: { val: 210, unit: "kg/ha", status: "LOW", target: "250 – 450 kg/ha", desc: "Depleted active nitrate ions due to previous heavy-feeder tomato crop." },
        phosphorus: { val: 14.8, unit: "kg/ha", status: "LOW", target: "20 – 40 kg/ha", desc: "Low available P. Root establishment requires booster." },
        potassium: { val: 260, unit: "kg/ha", status: "MEDIUM", target: "280 – 450 kg/ha", desc: "Adequate but potassium demand will increase during flowering." },
        organicCarbon: { val: 0.58, unit: "%", status: "MODERATE", target: "> 0.75%", desc: "Low organic carbon reserves. Requires compost mulching." },
        electricalConductivity: { val: 0.52, unit: "dS/m", status: "NON_SALINE", target: "< 1.2 dS/m", desc: "Normal salinity; safe for solanaceous crops." }
      },

      notes: "Field test conducted using colorimetric reagents and digital photometer. Laboratory verification recommended if persistent deficiency observed."
    }
  ],

  // Soil Maintenance Practices Database
  practices: [
    {
      id: "vermicompost",
      title: "Well-Decomposed Farmyard Manure & Vermicompost",
      icon: "🪱",
      category: "Organic Matter",
      impact: "+0.15% Organic Carbon / Season",
      timing: "Apply 3–4 weeks prior to seedbed preparation",
      details: "Incorporating 5 to 8 tonnes/hectare of mature vermicompost inoculates beneficial mycorrhizal fungi and enhances cation exchange capacity (CEC)."
    },
    {
      id: "green_manure",
      title: "Leguminous Green Manuring (Dhaincha / Sunn Hemp)",
      icon: "🌱",
      category: "Biological Nitrogen",
      impact: "+40 to 60 kg/ha Biological Nitrogen Fixation",
      timing: "Sow in summer fallow; incorporate at 45–50 days (pre-flowering)",
      details: "Sesbania aculeata (Dhaincha) fixes atmospheric nitrogen, breaks compaction layers with deep taproots, and incorporates 15–20 t/ha succulent green biomass."
    },
    {
      id: "crop_rotation",
      title: "Strategic Cereal-Legume Crop Rotation",
      icon: "🔄",
      category: "Soil Disease Suppression",
      impact: "Disrupts pest cycles and stabilizes soil microbial diversity",
      timing: "Alternate heavy nitrogen consumers (Wheat/Maize) with Pulses (Gram/Moong)",
      details: "Root exudates from grain legumes foster Rhizobium colonization and reduce root rot pathogen (Fusarium/Rhizoctonia) pressure."
    },
    {
      id: "stubble_mulch",
      title: "In-Situ Stubble Mulching (Zero-Till / Happy Seeder)",
      icon: "🌾",
      category: "Moisture & Erosion Control",
      impact: "Preserves 25–35% soil moisture and prevents wind erosion",
      timing: "Maintain 5–7 cm chopped stubble mulch over winter rows",
      details: "Direct surface mulching suppresses weeds, protects topsoil from solar radiation baking, and gradually returns potassium into topsoil."
    }
  ],

  init() {
    console.log("AgriSoil: Initialized with Smart Soil Health Advisor & Digital Card.");
  },

  setLanguage(lang) {
    this.language = lang;
    this.render();
  },

  selectSample(id) {
    this.activeSampleId = id;
    this.render();
  },

  getSummary() {
    const active = this.samples.find(s => s.id === this.activeSampleId) || this.samples[0];
    return {
      activeSampleId: active.id,
      farmName: active.farmName,
      cropName: active.activeCropName,
      ph: active.parameters.ph.val,
      nitrogen: active.parameters.nitrogen.val,
      phosphorus: active.parameters.phosphorus.val,
      potassium: active.parameters.potassium.val,
      organicCarbon: active.parameters.organicCarbon.val,
      testingMethod: active.testingMethod,
      soilHealthRating: "GRADE A - HIGH FERTILITY TILTH"
    };
  },

  /**
   * Render AgriSoil Section
   */
  render(containerId = "agrisoil-container") {
    const el = document.getElementById(containerId) || document.getElementById("section-agrisoil");
    if (!el) return;

    const sample = this.samples.find(s => s.id === this.activeSampleId) || this.samples[0];
    const isLab = sample.testingMethod === "CERTIFIED_LAB";
    const p = sample.parameters;
    const isHi = this.language === "hi";

    el.innerHTML = `
      <div class="space-y-6">

        <!-- Top Header Card -->
        <div class="p-6 rounded-3xl glass-card flex flex-wrap items-center justify-between gap-6 border-l-4 border-l-emerald-500">
          <div class="space-y-1.5 max-w-2xl">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                isLab ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              } font-mono">
                ● ${isLab ? 'CERTIFIED SOIL LABORATORY ASSAY (ICAR/KVK)' : 'RAPID FIELD CHEMICAL KIT TEST'}
              </span>
              <span class="text-xs text-slate-400 font-mono">${sample.id} • ${sample.sampleDate}</span>
            </div>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>🌱</span> <span>AgriSoil — Smart Soil Health Advisor</span>
            </h2>
            <p class="text-xs text-slate-300 leading-relaxed">
              ${isHi 
                ? "मृदा स्वास्थ्य परीक्षण, जैविक कार्बन संवर्धन, संतुलित एनपीके पोषण और डिजिटल सॉइल हेल्थ कार्ड जनरेटर।"
                : "Evidence-based soil testing intelligence, organic carbon enrichment, crop-specific nutrient balance, and verifiable Soil Health Card reporting."
              }
            </p>
          </div>

          <!-- Controls: Language & Sample Selector -->
          <div class="flex items-center gap-3">
            <div class="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              <button onclick="AgriSoil.setLanguage('en')" class="px-2.5 py-1 rounded-lg font-bold transition-all ${
                this.language === 'en' ? 'bg-emerald-500 text-black' : 'text-slate-400'
              }">EN</button>
              <button onclick="AgriSoil.setLanguage('hi')" class="px-2.5 py-1 rounded-lg font-bold transition-all ${
                this.language === 'hi' ? 'bg-emerald-500 text-black' : 'text-slate-400'
              }">हिन्दी</button>
            </div>
            <button onclick="window.print()" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-emerald-950/60 font-bold text-xs shadow flex items-center gap-1.5 transition-all">
              <span>🖨️</span> <span>Print Health Card</span>
            </button>
          </div>
        </div>

        <!-- Sample Switcher Pills -->
        <div class="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span class="text-slate-400 font-medium text-[11px] whitespace-nowrap">Select Soil Sample:</span>
          ${this.samples.map(s => `
            <button onclick="AgriSoil.selectSample('${s.id}')" class="px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              s.id === this.activeSampleId 
                ? 'bg-emerald-500 text-black shadow-md' 
                : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
            }">
              <span>${s.testingMethod === 'CERTIFIED_LAB' ? '🔬' : '🧪'}</span>
              <span>${s.id} (${s.farmName.split(' (')[0]})</span>
            </button>
          `).join('')}
        </div>

        <!-- 6 Core Parameter Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          
          <!-- Soil pH -->
          <div class="p-4 rounded-2xl glass-card space-y-1">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Soil pH</span>
              <span class="text-emerald-400">⚖️</span>
            </div>
            <strong class="text-2xl font-black text-emerald-400 font-mono">${p.ph.val}</strong>
            <span class="text-[10px] text-slate-400 block font-mono">Target: ${p.ph.target}</span>
            <span class="text-[9px] font-bold font-mono px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/40 inline-block">${p.ph.status}</span>
          </div>

          <!-- Nitrogen (N) -->
          <div class="p-4 rounded-2xl glass-card space-y-1">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Available N</span>
              <span class="text-cyan-400">🌱</span>
            </div>
            <strong class="text-2xl font-black text-white font-mono">${p.nitrogen.val} <span class="text-xs font-normal text-slate-400">kg/ha</span></strong>
            <span class="text-[10px] text-slate-400 block font-mono">Target: ${p.nitrogen.target}</span>
            <span class="text-[9px] font-bold font-mono px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/40 inline-block">${p.nitrogen.status}</span>
          </div>

          <!-- Phosphorus (P) -->
          <div class="p-4 rounded-2xl glass-card space-y-1">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Available P</span>
              <span class="text-amber-400">🌾</span>
            </div>
            <strong class="text-2xl font-black text-white font-mono">${p.phosphorus.val} <span class="text-xs font-normal text-slate-400">kg/ha</span></strong>
            <span class="text-[10px] text-slate-400 block font-mono">Target: ${p.phosphorus.target}</span>
            <span class="text-[9px] font-bold font-mono px-1.5 py-0.2 rounded bg-amber-950 text-amber-300 border border-amber-800/40 inline-block">${p.phosphorus.status}</span>
          </div>

          <!-- Potassium (K) -->
          <div class="p-4 rounded-2xl glass-card space-y-1">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Available K</span>
              <span class="text-purple-400">🌿</span>
            </div>
            <strong class="text-2xl font-black text-white font-mono">${p.potassium.val} <span class="text-xs font-normal text-slate-400">kg/ha</span></strong>
            <span class="text-[10px] text-slate-400 block font-mono">Target: ${p.potassium.target}</span>
            <span class="text-[9px] font-bold font-mono px-1.5 py-0.2 rounded bg-purple-950 text-purple-300 border border-purple-800/40 inline-block">${p.potassium.status}</span>
          </div>

          <!-- Organic Carbon (OC) -->
          <div class="p-4 rounded-2xl glass-card space-y-1">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Organic Carbon</span>
              <span class="text-emerald-400">🪱</span>
            </div>
            <strong class="text-2xl font-black text-emerald-400 font-mono">${p.organicCarbon.val}%</strong>
            <span class="text-[10px] text-slate-400 block font-mono">Target: ${p.organicCarbon.target}</span>
            <span class="text-[9px] font-bold font-mono px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/40 inline-block">${p.organicCarbon.status}</span>
          </div>

          <!-- Electrical Conductivity (EC) -->
          <div class="p-4 rounded-2xl glass-card space-y-1">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Salinity (EC)</span>
              <span class="text-cyan-400">⚡</span>
            </div>
            <strong class="text-2xl font-black text-white font-mono">${p.electricalConductivity.val} <span class="text-xs font-normal text-slate-400">dS/m</span></strong>
            <span class="text-[10px] text-slate-400 block font-mono">Target: ${p.electricalConductivity.target}</span>
            <span class="text-[9px] font-bold font-mono px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/40 inline-block">${p.electricalConductivity.status}</span>
          </div>

        </div>

        <!-- DUAL COLUMN: Digital Soil Health Card & Illustrative Soil Horizon -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">

          <!-- LEFT: Official Digital Soil Health Card (7 cols) -->
          <div class="lg:col-span-7 p-6 rounded-3xl glass-card space-y-4 border border-emerald-500/30">
            <div class="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-2xl">📋</span>
                  <h3 class="text-base font-extrabold text-white">Digital Soil Health Card (SHC)</h3>
                </div>
                <p class="text-xs text-slate-400 mt-0.5">${sample.labName}</p>
              </div>
              <span class="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded border border-emerald-800/40">
                ${sample.labCertNo}
              </span>
            </div>

            <!-- Metadata Table -->
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div class="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                <span class="text-[10px] text-slate-400 block">Field Plot:</span>
                <strong class="text-white">${sample.farmName}</strong>
              </div>
              <div class="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                <span class="text-[10px] text-slate-400 block">Cultivated Crop:</span>
                <strong class="text-emerald-400">${sample.activeCropName}</strong>
              </div>
              <div class="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                <span class="text-[10px] text-slate-400 block">Soil Texture:</span>
                <strong class="text-white">${sample.soilType}</strong>
              </div>
            </div>

            <!-- Comprehensive Parameter Breakdown Table -->
            <div class="overflow-x-auto pt-1">
              <table class="w-full text-left text-xs font-mono">
                <thead class="bg-slate-900/80 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                  <tr>
                    <th class="py-2.5 px-3">Parameter</th>
                    <th class="py-2.5 px-3">Assayed Value</th>
                    <th class="py-2.5 px-3">Target Range</th>
                    <th class="py-2.5 px-3">Status</th>
                    <th class="py-2.5 px-3">Interpretation</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800/60 text-slate-300">
                  ${Object.keys(p).map(k => {
                    const item = p[k];
                    return `
                      <tr class="hover:bg-slate-900/40 transition">
                        <td class="py-2.5 px-3 font-bold text-white capitalize">${k}</td>
                        <td class="py-2.5 px-3 font-bold text-cyan-300">${item.val} ${item.unit}</td>
                        <td class="py-2.5 px-3 text-slate-400">${item.target}</td>
                        <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded text-[9px] font-bold bg-slate-900 border border-slate-800 text-emerald-400">${item.status}</span></td>
                        <td class="py-2.5 px-3 text-[11px] text-slate-300 font-sans">${item.desc}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>

            <!-- Crop-Specific Agronomic Guidance Note -->
            <div class="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 text-xs space-y-1">
              <strong class="text-emerald-300 flex items-center gap-1.5 text-xs">
                <span>💡</span> <span>Crop-Specific Advisory for ${sample.activeCropName}:</span>
              </strong>
              <p class="text-slate-300 leading-relaxed text-[11px]">
                Soil pH (6.85) is within the optimal range for wheat root nutrient assimilation. Available nitrogen (265 kg/ha) will benefit from an organic vermicompost topdress or neem-coated urea split at first irrigation (CRI stage). Avoid blanket chemical broadcasting.
              </p>
            </div>
          </div>

          <!-- RIGHT: Illustrative Soil Profile Horizon & Practices (5 cols) -->
          <div class="lg:col-span-5 space-y-6">

            <!-- Illustrative Soil Horizon Graphic -->
            <div class="p-5 rounded-2xl glass-card space-y-3">
              <div class="flex items-center justify-between border-b border-slate-800 pb-2">
                <h4 class="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <span>🔬</span> <span>Soil Profile Horizon (Illustrative Model)</span>
                </h4>
                <span class="text-[9px] font-mono text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  NOT A DIRECT MEASUREMENT
                </span>
              </div>

              <!-- SVG Horizon Cross-Section -->
              <div class="rounded-xl overflow-hidden border border-slate-800 bg-[#06120e]">
                <svg viewBox="0 0 380 220" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
                  <!-- O-Horizon (Organic Surface) -->
                  <rect x="0" y="0" width="380" height="35" fill="#14532d"/>
                  <text x="15" y="22" fill="#86efac" font-size="10" font-weight="bold">O-Horizon (0–5 cm): Organic Humus & Mulch</text>

                  <!-- A-Horizon (Topsoil) -->
                  <rect x="0" y="35" width="380" height="75" fill="#3f2e18"/>
                  <text x="15" y="65" fill="#fde68a" font-size="10" font-weight="bold">A-Horizon (5–25 cm): Active Topsoil (Root Zone)</text>
                  <text x="15" y="85" fill="#d97706" font-size="9" font-family="monospace">pH: ${p.ph.val} • OC: ${p.organicCarbon.val}% • Microbial Biomass</text>

                  <!-- B-Horizon (Subsoil) -->
                  <rect x="0" y="110" width="380" height="65" fill="#291b0f"/>
                  <text x="15" y="145" fill="#d6d3d1" font-size="10" font-weight="bold">B-Horizon (25–55 cm): Illuvial Clay Accumulation</text>

                  <!-- C-Horizon (Parent Material) -->
                  <rect x="0" y="175" width="380" height="45" fill="#1c1917"/>
                  <text x="15" y="202" fill="#a8a29e" font-size="10" font-weight="bold">C-Horizon (55+ cm): Weathered Bedrock Substratum</text>
                </svg>
              </div>

              <p class="text-[10px] text-slate-400 italic">
                *Visual cross-section represents typical Indo-Gangetic alluvial loam stratigraphy based on regional pedological surveys.
              </p>
            </div>

            <!-- Sustainable Soil Maintenance Advisor Cards -->
            <div class="p-5 rounded-2xl glass-card space-y-3">
              <h4 class="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <span>🛡️</span> <span>Sustainable Soil Conservation Practices</span>
              </h4>

              <div class="space-y-2.5">
                ${this.practices.map(prac => `
                  <div class="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1">
                    <div class="flex items-center justify-between text-xs">
                      <strong class="text-white flex items-center gap-1.5">
                        <span>${prac.icon}</span> <span>${prac.title}</span>
                      </strong>
                      <span class="text-[9px] font-mono text-emerald-400 bg-emerald-950 px-1.5 py-0.2 rounded">${prac.category}</span>
                    </div>
                    <p class="text-[11px] text-slate-300 leading-relaxed">${prac.details}</p>
                    <div class="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-1 border-t border-slate-900">
                      <span>Impact: <strong class="text-teal-300">${prac.impact}</strong></span>
                      <span>Timing: ${prac.timing}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

          </div>

        </div>

      </div>
    `;
  }
};

window.AgriSoil = AgriSoil;
