/* ============================================================================
   AgriAI Pro — Field Intelligence Reports & AgrixAI Reference Copilot Workspace
   Module: js/reports.js
   1. AgriReports: Synthesizes verified farm telemetry, SQLite logs, Open-Meteo
      weather data, and optional Gemini narrative with strict separation of
      measured facts from AI advice.
   2. AgriBotWorkspace: Designed directly from AgrixAI Visual Reference Image 1:
      - Centered frosted prompt composer with intent pills & attachments toolbar
      - Balanced 2x2 capability Bento grid (Photo Scan, Voice, Simulator, Reports)
      - Contextual Today/Field Snapshot side column
   ============================================================================ */

(function () {
  function gatherVerifiedFarmSnapshot(dateRange) {
    const t = (window.appState && window.appState.telemetry) || {};
    const crop = (window.appState && window.appState.cropProfile) || {};
    const farm = window.currentActiveFarm || { name: "Green Horizon Agro", location: "Field Zone 1", areaAcres: 12.5 };
    const isSim = window.appState ? Boolean(window.appState.simulationMode) : true;
    const wCurr =
      (window.WeatherIntelligence && window.WeatherIntelligence.currentData && window.WeatherIntelligence.currentData.current) ||
      (window.WeatherEngine && window.WeatherEngine.currentWeather) ||
      null;

    return {
      generatedAt: new Date().toISOString(),
      dateRange: dateRange || "Last 24 Hours",
      dataProvenance: isSim ? "SIMULATED TELEMETRY (Sandbox mode)" : "LIVE HARDWARE TELEMETRY",
      farm: {
        name: farm.name || "Primary Plot",
        location: farm.location || "Unspecified",
        areaAcres: farm.areaAcres || null,
        plantingDate: farm.plantingDate || null,
      },
      crop: {
        name: crop.name || "Wheat (Kalyan Sona)",
        targetMoisturePct: crop.targetMoisture ?? null,
        targetPh: crop.targetPh ?? null,
        targetN: crop.targetN ?? null,
        targetP: crop.targetP ?? null,
        targetK: crop.targetK ?? null,
      },
      telemetry: {
        soilMoisturePct: t.moisture ?? null,
        temperatureC: t.temp ?? null,
        humidityPct: t.humidity ?? null,
        soilPh: t.ph ?? null,
        nitrogenPpm: t.n ?? null,
        phosphorusPpm: t.p ?? null,
        potassiumPpm: t.k ?? null,
        rainPct: t.rain ?? null,
        tankLowFloatOpen: Boolean(t.tankLow),
        cumulativeFlowMl: t.flowMl ?? 0,
      },
      weatherObservation: wCurr
        ? {
            source: "Open-Meteo",
            tempC: wCurr.temperature_2m ?? null,
            humidityPct: wCurr.relative_humidity_2m ?? null,
            precipMm: wCurr.precipitation ?? null,
          }
        : null,
    };
  }

  let lastAiText = "";
  let lastReportStatus = "";

  function escapeHtml(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function buildReportsHTML(snap, dbStats) {
    const icon = (n, cls = "w-4 h-4") => (window.AgriIcons ? window.AgriIcons.svg(n, cls) : "");
    return `
      <div class="space-y-6">
        <div class="os-hero-header flex flex-wrap items-center justify-between gap-4">
          <div class="space-y-1">
            <div class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--ds-accent)]">
              ${icon("reports")}
              <span>Auditable Field Reporting</span>
            </div>
            <h2 class="text-2xl font-bold">Field Intelligence Reports</h2>
            <p class="text-xs text-[var(--ds-text-muted)] max-w-2xl">
              Pairs verified soil, water &amp; weather observations with optional Gemini narrative commentary — keeping measured readings strictly separated from AI commentary.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <select id="report-date-range" class="ds-input px-3 py-2 text-xs">
              <option value="Last 24 Hours">Last 24 Hours</option>
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="Last 30 Days">Last 30 Days</option>
            </select>
            <button type="button" onclick="AgriReports.generateAIReport()" class="lime-pill-btn px-4 py-2 text-xs">
              Generate AI Field Report
            </button>
            <button type="button" onclick="AgriReports.exportMarkdown()" class="os-btn-secondary text-xs">Export .MD</button>
            <button type="button" onclick="AgriReports.exportJSON()" class="os-btn-secondary text-xs">Export .JSON</button>
            <button type="button" onclick="window.print()" class="os-btn-secondary text-xs">Print / PDF</button>
          </div>
        </div>

        <div class="os-panel p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--ds-border)]">
            <div>
              <h3 class="text-base font-bold">Verified Field &amp; Telemetry Snapshot</h3>
              <p class="text-xs text-[var(--ds-text-muted)]">${escapeHtml(snap.farm.name)} · Active Crop: ${escapeHtml(snap.crop.name)}</p>
            </div>
            <span class="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold border border-[var(--ds-border-strong)] bg-[var(--ds-accent-soft)] text-[var(--ds-accent)]">
              ${escapeHtml(snap.dataProvenance)}
            </span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
            <div class="os-subcard p-3">
              <div class="text-[var(--ds-text-muted)]">Soil Moisture</div>
              <div class="text-lg font-bold font-mono mt-0.5">${snap.telemetry.soilMoisturePct != null ? `${Number(snap.telemetry.soilMoisturePct).toFixed(1)}%` : "--"}</div>
              <div class="text-[10px] text-[var(--ds-text-muted)]">Target ${snap.crop.targetMoisturePct ?? "--"}%</div>
            </div>
            <div class="os-subcard p-3">
              <div class="text-[var(--ds-text-muted)]">Soil pH</div>
              <div class="text-lg font-bold font-mono mt-0.5">${snap.telemetry.soilPh != null ? Number(snap.telemetry.soilPh).toFixed(2) : "--"}</div>
              <div class="text-[10px] text-[var(--ds-text-muted)]">Target ${snap.crop.targetPh ?? "--"}</div>
            </div>
            <div class="os-subcard p-3">
              <div class="text-[var(--ds-text-muted)]">N-P-K (ppm)</div>
              <div class="text-sm font-bold font-mono mt-1">${Math.round(snap.telemetry.nitrogenPpm || 0)} / ${Math.round(snap.telemetry.phosphorusPpm || 0)} / ${Math.round(snap.telemetry.potassiumPpm || 0)}</div>
            </div>
            <div class="os-subcard p-3">
              <div class="text-[var(--ds-text-muted)]">Temperature</div>
              <div class="text-lg font-bold font-mono mt-0.5">${snap.telemetry.temperatureC != null ? `${Number(snap.telemetry.temperatureC).toFixed(1)}°C` : "--"}</div>
            </div>
            <div class="os-subcard p-3">
              <div class="text-[var(--ds-text-muted)]">Water Dispensed</div>
              <div class="text-lg font-bold font-mono mt-0.5">${((snap.telemetry.cumulativeFlowMl || 0) / 1000).toFixed(2)} L</div>
            </div>
            <div class="os-subcard p-3">
              <div class="text-[var(--ds-text-muted)]">SQLite Records</div>
              <div id="reports-sqlite-count" class="text-lg font-bold font-mono mt-0.5">${dbStats ? (dbStats.telemetry_history || 0) : "--"}</div>
            </div>
          </div>
        </div>

        <div class="os-panel p-5 space-y-3">
          <div class="flex items-center justify-between gap-2 pb-2 border-b border-[var(--ds-border)]">
            <h3 class="text-base font-bold">AI-Generated Agronomic Commentary</h3>
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border border-sky-500/40 bg-sky-500/15 text-sky-300">AI-GENERATED</span>
          </div>
          ${lastReportStatus ? `<p class="text-xs font-mono text-amber-300">${escapeHtml(lastReportStatus)}</p>` : ""}
          <div id="reports-ai-output" class="os-subcard p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap min-h-[140px]">${
            lastAiText ? escapeHtml(lastAiText) : 'Click "Generate AI Field Report" to synthesize an agronomic review strictly over the verified telemetry table above.'
          }</div>
        </div>
      </div>
    `;
  }

  async function renderReports() {
    const root = document.getElementById("reports-workspace-root");
    if (!root) return;
    const snap = gatherVerifiedFarmSnapshot(document.getElementById("report-date-range")?.value || "Last 24 Hours");
    root.innerHTML = buildReportsHTML(snap, null);
    try {
      const r = await fetch("/api/db/stats");
      if (r.ok) {
        const dbStats = await r.json();
        const cEl = document.getElementById("reports-sqlite-count");
        if (cEl) cEl.textContent = String(dbStats.telemetry_history || 0);
      }
    } catch (e) {}
  }

  const workspaceThread = [];

  function buildTelemetryBriefText() {
    const s = gatherVerifiedFarmSnapshot("Current Live View");
    return [
      `Plot: ${s.farm.name} | Crop: ${s.crop.name}`,
      `Moisture: ${s.telemetry.soilMoisturePct}% (target ${s.crop.targetMoisturePct}%) | Soil pH: ${s.telemetry.soilPh}`,
      `N: ${s.telemetry.nitrogenPpm} ppm | P: ${s.telemetry.phosphorusPpm} ppm | K: ${s.telemetry.potassiumPpm} ppm`,
      `Temp: ${s.telemetry.temperatureC}°C | Rain: ${s.telemetry.rainPct || 0}% | Tank Float: ${s.telemetry.tankLowFloatOpen ? "LOW" : "OK"}`,
      `Source: ${s.dataProvenance}`,
    ].join("\n");
  }

  function renderAgriBotWorkspace() {
    const root = document.getElementById("agribot-workspace-root");
    if (!root) return;
    const s = gatherVerifiedFarmSnapshot("Now");
    const icon = (n, cls = "w-4 h-4") => (window.AgriIcons ? window.AgriIcons.svg(n, cls) : "");

    const intentChips = [
      { label: "Soil & NPK Audit", prompt: "Analyze my current soil NPK and pH levels against the active crop targets without inventing numbers." },
      { label: "Irrigation Check", prompt: "Review whether irrigation is needed right now considering soil moisture, rain sensor, and float safety." },
      { label: "Make Crop Plan", prompt: "Suggest a concise 7-day field management checklist grounded strictly in my active farm & weather data." },
      { label: "Heat & VPD Risk", prompt: "Assess temperature and humidity risk for my active crop today." },
    ];

    const capabilityBento = [
      {
        title: "Analysis from Picture",
        desc: "Identify plant stress or foliar lesions visually with Crop Doctor image triage.",
        btn: "Open Crop Doctor",
        icon: "camera",
        onclick: "showSection('crop-doctor')",
      },
      {
        title: "AI Voice Assistant",
        desc: "Ask questions hands-free using voice recognition in English or Hindi.",
        btn: "Voice Assist",
        icon: "mic",
        onclick: "document.getElementById('btn-header-voice-assistant')?.click()",
      },
      {
        title: "Scenario Risk Simulator",
        desc: "Model drought, rain lockout & acid shocks safely without firing physical pumps.",
        btn: "Open Simulator",
        icon: "simulator",
        onclick: "showSection('simulator')",
      },
      {
        title: "Field Intelligence Report",
        desc: "Compile verified soil, irrigation & AI insights into exportable reports.",
        btn: "Open Reports",
        icon: "reports",
        onclick: "showSection('reports')",
      },
    ];

    root.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <!-- Main Left/Center Copilot Workspace (Reference Image 1 Composition) -->
        <div class="xl:col-span-8 space-y-5">
          <!-- Intent Pills Bar -->
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              ${intentChips
                .map(
                  (c) => `
                  <button type="button" onclick="AgriBotWorkspace.runQuickPrompt('${c.prompt.replace(/'/g, "\\'")}')"
                    class="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[var(--ds-border)] bg-[var(--ds-bg-card)] hover:border-[var(--ds-accent)] hover:bg-[var(--ds-accent-soft)] transition-all">
                    ${c.label}
                  </button>
                `
                )
                .join("")}
            </div>
            <span class="px-2.5 py-1 rounded-full text-[11px] font-mono bg-[var(--ds-accent-soft)] text-[var(--ds-accent)] border border-[var(--ds-border-strong)]">
              ${escapeHtml(s.dataProvenance)}
            </span>
          </div>

          <!-- Hero Frosted Glass Composer (Reference Image 1 Hero Card) -->
          <div class="os-panel p-5 sm:p-6 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 class="text-xl sm:text-2xl font-bold">AgriBot Grounded Copilot</h2>
                <p class="text-xs text-[var(--ds-text-muted)]">Connected to ${escapeHtml(s.farm.name)} · ${escapeHtml(s.crop.name)} · Official Google GenAI SDK</p>
              </div>
              ${workspaceThread.length ? `<button type="button" onclick="AgriBotWorkspace.clearThread()" class="text-xs text-[var(--ds-text-muted)] hover:text-rose-400">Clear Thread</button>` : ""}
            </div>

            <form onsubmit="AgriBotWorkspace.submitPrompt(event)" class="os-subcard p-3.5 space-y-3">
              <div class="flex items-start gap-2.5">
                <span class="text-[var(--ds-accent)] pt-1">${icon("bot", "w-5 h-5")}</span>
                <textarea id="agribot-workspace-input" rows="2" placeholder="+ Ask anything about crops, soil moisture, NPK deficits, weather windows, or irrigation..."
                  class="w-full bg-transparent border-0 text-sm resize-none focus:outline-none text-[var(--ds-text-primary)]"></textarea>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--ds-border)] text-xs">
                <div class="flex flex-wrap items-center gap-2 text-[var(--ds-text-muted)]">
                  <button type="button" onclick="showSection('crop-doctor')" class="px-2.5 py-1 rounded-full hover:bg-[var(--ds-bg-subtle)] flex items-center gap-1.5">
                    ${icon("camera", "w-3.5 h-3.5")}<span>Attach Crop Scan</span>
                  </button>
                  <button type="button" onclick="showSection('agrisoil')" class="px-2.5 py-1 rounded-full hover:bg-[var(--ds-bg-subtle)] flex items-center gap-1.5">
                    ${icon("soil", "w-3.5 h-3.5")}<span>Soil Lab Context</span>
                  </button>
                  <button type="button" onclick="showSection('settings')" class="px-2.5 py-1 rounded-full hover:bg-[var(--ds-bg-subtle)] flex items-center gap-1.5">
                    ${icon("settings", "w-3.5 h-3.5")}<span>Model &amp; Role</span>
                  </button>
                </div>
                <button type="submit" class="lime-pill-btn px-4 py-1.5 text-xs flex items-center gap-1.5">
                  <span>Ask AgriBot</span>
                  ${icon("arrowRight", "w-3.5 h-3.5")}
                </button>
              </div>
            </form>

            <!-- Live Conversation Stream -->
            <div id="agribot-workspace-thread" class="space-y-3 max-h-[360px] overflow-y-auto pr-1 text-xs sm:text-sm">
              ${
                workspaceThread.length === 0
                  ? `<div class="p-4 rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] text-[var(--ds-text-muted)] text-xs">
                      Ask a question or click any intent pill above. AgriBot grounds answers in your verified telemetry context and marks missing sensors or offline keys honestly.
                    </div>`
                  : workspaceThread
                      .map(
                        (msg) => `
                    <div class="p-3.5 rounded-2xl border ${msg.role === "user" ? "border-[var(--ds-border-strong)] bg-[var(--ds-accent-soft)] ml-6" : "border-[var(--ds-border)] bg-[var(--ds-bg-subcard)] mr-6"}">
                      <div class="text-[10px] font-bold uppercase tracking-wider text-[var(--ds-text-muted)] mb-1">
                        ${msg.role === "user" ? "Operator Question" : msg.isError ? "Service Status Notice" : "AgriBot · AI-Generated Advice"}
                      </div>
                      <div class="whitespace-pre-wrap leading-relaxed">${escapeHtml(msg.text)}</div>
                    </div>
                  `
                      )
                      .join("")
              }
            </div>
          </div>

          <!-- 2x2 Action Capability Grid (Reference Image 1 Bottom Cards) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${capabilityBento
              .map(
                (card) => `
                <article class="os-panel p-4 flex flex-col justify-between gap-3">
                  <div class="flex items-start justify-between gap-3">
                    <div class="w-9 h-9 rounded-xl bg-[var(--ds-accent-soft)] border border-[var(--ds-border-strong)] flex items-center justify-center text-[var(--ds-accent)]">
                      ${icon(card.icon, "w-4 h-4")}
                    </div>
                    <button type="button" onclick="${card.onclick}" class="px-3 py-1 rounded-full border border-[var(--ds-border-strong)] hover:bg-[var(--ds-accent)] hover:text-white text-xs font-semibold transition-all">
                      ${card.btn}
                    </button>
                  </div>
                  <div>
                    <h3 class="font-bold text-sm">${card.title}</h3>
                    <p class="text-xs text-[var(--ds-text-muted)] mt-1 leading-relaxed">${card.desc}</p>
                  </div>
                </article>
              `
              )
              .join("")}
          </div>
        </div>

        <!-- Right Contextual Activity & Telemetry Column (Reference Image 1 "Today" Panel) -->
        <aside class="xl:col-span-4 space-y-4">
          <div class="os-panel p-5 space-y-4">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold uppercase tracking-wider text-[var(--ds-text-muted)]">Today · Field Context</span>
              <button type="button" onclick="showSection('crop-doctor')" class="text-xs font-semibold text-[var(--ds-accent)] hover:underline">Crop Doctor →</button>
            </div>
            <div class="relative rounded-2xl overflow-hidden border border-[var(--ds-border)] h-36">
              <img src="assets/backgrounds/emerald-fields.svg" alt="Active field landscape" class="w-full h-full object-cover"/>
              <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-3.5 flex flex-col justify-end">
                <div class="text-xs font-bold text-white">${escapeHtml(s.crop.name)}</div>
                <div class="text-[11px] text-emerald-300 font-mono">Moisture ${s.telemetry.soilMoisturePct ?? "--"}% · pH ${s.telemetry.soilPh ?? "--"}</div>
              </div>
            </div>

            <div class="space-y-1 text-xs">
              <div class="os-divider-row flex items-center justify-between">
                <span class="text-[var(--ds-text-muted)]">Active Farm</span>
                <span class="font-semibold">${escapeHtml(s.farm.name)}</span>
              </div>
              <div class="os-divider-row flex items-center justify-between">
                <span class="text-[var(--ds-text-muted)]">NPK (ppm)</span>
                <span class="font-mono font-semibold">${Math.round(s.telemetry.nitrogenPpm || 0)} · ${Math.round(s.telemetry.phosphorusPpm || 0)} · ${Math.round(s.telemetry.potassiumPpm || 0)}</span>
              </div>
              <div class="os-divider-row flex items-center justify-between">
                <span class="text-[var(--ds-text-muted)]">Precipitation Lock</span>
                <span class="font-mono font-semibold">${Number(s.telemetry.rainPct || 0) > 15 ? "Locked (>15%)" : "Clear"}</span>
              </div>
            </div>
          </div>

          <div class="os-panel p-5 space-y-2.5 text-xs">
            <div class="text-xs font-bold uppercase tracking-wider text-[var(--ds-accent)]">Grounding Context Sent with Queries</div>
            <pre class="os-subcard p-3 font-mono text-[11px] whitespace-pre-wrap leading-relaxed">${escapeHtml(buildTelemetryBriefText())}</pre>
          </div>
        </aside>
      </div>
    `;
  }

  window.AgriReports = {
    init: renderReports,
    render: renderReports,

    async generateAIReport() {
      const dateRange = document.getElementById("report-date-range")?.value || "Last 24 Hours";
      const snap = gatherVerifiedFarmSnapshot(dateRange);
      lastReportStatus = "Generating grounded Field Intelligence Report via Gemini...";
      renderReports();
      try {
        const res = await window.AgriAPI.generateReport(snap, dateRange);
        if (res && res.reply) {
          lastAiText = res.reply;
          lastReportStatus = `Generated via ${res.model || "gemini"} (${dateRange})`;
        } else {
          lastAiText = "";
          lastReportStatus = res?.error || "Gemini API unavailable or key unconfigured in .env.";
        }
      } catch (e) {
        lastAiText = "";
        lastReportStatus = e.message || "Error contacting /api/report.";
      }
      renderReports();
    },

    exportMarkdown() {
      const dateRange = document.getElementById("report-date-range")?.value || "Last 24 Hours";
      const snap = gatherVerifiedFarmSnapshot(dateRange);
      const md = [
        `# AgriAI Pro Field Intelligence Report (${dateRange})`,
        `Generated: ${snap.generatedAt}`,
        `Provenance: ${snap.dataProvenance}`,
        "",
        "## Verified Field Metrics",
        `- Farm: ${snap.farm.name}`,
        `- Active Crop: ${snap.crop.name}`,
        `- Soil Moisture: ${snap.telemetry.soilMoisturePct}% (Target ${snap.crop.targetMoisturePct}%)`,
        `- Soil pH: ${snap.telemetry.soilPh} (Target ${snap.crop.targetPh})`,
        `- N / P / K: ${snap.telemetry.nitrogenPpm} / ${snap.telemetry.phosphorusPpm} / ${snap.telemetry.potassiumPpm} ppm`,
        `- Cumulative Irrigation Flow: ${((snap.telemetry.cumulativeFlowMl || 0) / 1000).toFixed(2)} L`,
        "",
        "## AI-Generated Commentary",
        lastAiText || "_Not yet generated._",
      ].join("\n");
      const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `agriai_field_report_${new Date().toISOString().slice(0, 10)}.md`;
      a.click();
      URL.revokeObjectURL(url);
    },

    exportJSON() {
      const dateRange = document.getElementById("report-date-range")?.value || "Last 24 Hours";
      const payload = { verifiedSnapshot: gatherVerifiedFarmSnapshot(dateRange), aiNarrative: lastAiText || null };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `agriai_field_report_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },
  };

  window.AgriBotWorkspace = {
    init: renderAgriBotWorkspace,
    render: renderAgriBotWorkspace,

    clearThread() {
      workspaceThread.length = 0;
      renderAgriBotWorkspace();
    },

    async runQuickPrompt(text) {
      const inp = document.getElementById("agribot-workspace-input");
      if (inp) inp.value = text;
      await this.submitPrompt({ preventDefault() {} });
    },

    async submitPrompt(e) {
      if (e && e.preventDefault) e.preventDefault();
      const inp = document.getElementById("agribot-workspace-input");
      const q = (inp ? inp.value : "").trim();
      if (!q) return;
      if (inp) inp.value = "";

      workspaceThread.push({ role: "user", text: q });
      renderAgriBotWorkspace();

      const ctx = buildTelemetryBriefText();
      try {
        const res = await window.AgriAPI.sendChatMessage(
          q,
          workspaceThread.slice(-8).map((m) => ({ role: m.role === "user" ? "user" : "model", content: m.text })),
          ctx,
          "en"
        );
        if (res && res.reply) {
          workspaceThread.push({ role: "model", text: res.reply });
        } else {
          workspaceThread.push({
            role: "model",
            isError: true,
            text: res?.error || "Gemini API key is not configured on the server. Add GEMINI_API_KEY in .env to enable AI responses.",
          });
        }
      } catch (err) {
        workspaceThread.push({ role: "model", isError: true, text: `Request failed: ${err.message}` });
      }
      renderAgriBotWorkspace();
    },
  };
})();
