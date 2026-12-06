/* ============================================================================
   AgriAI Pro v4.6 — Field Intelligence Reports & AgriBot AI Workspace
   Module: js/reports.js
   1. AgriReports: Replaces static Wheat/Karnal placeholder with live verified
      telemetry, SQLite stats, weather summary, Gemini /api/report synthesis,
      and Markdown/JSON/Print export.
   2. AgriBotWorkspace: Full-page grounded AI command surface matching AgrixAI
      assistant layout without replacing floating #agribot-panel.
============================================================================ */

(function () {
  function gatherVerifiedFarmSnapshot(dateRange) {
    const t = (window.appState && window.appState.telemetry) || {};
    const crop = (window.appState && window.appState.cropProfile) || {};
    const farm = window.currentActiveFarm || { name: "Default Plot", location: "Field Zone 1", areaAcres: 2.5 };
    const isSim = window.appState ? Boolean(window.appState.simulationMode) : true;
    const wCurrent = (window.WeatherEngine && window.WeatherEngine.currentWeather) || null;

    return {
      generatedAt: new Date().toISOString(),
      dateRange: dateRange || "Last 24 Hours",
      dataProvenance: isSim ? "SIMULATED TELEMETRY (No live hardware bound)" : "LIVE HARDWARE TELEMETRY",
      farm: {
        name: farm.name || "Primary Plot",
        location: farm.location || "Unspecified",
        areaAcres: farm.areaAcres || null,
        plantingDate: farm.plantingDate || null,
      },
      crop: {
        name: crop.name || "Unselected",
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
      weatherObservation: wCurrent
        ? {
            source: "Open-Meteo",
            tempC: wCurrent.temperature_2m ?? null,
            humidityPct: wCurrent.relative_humidity_2m ?? null,
            precipMm: wCurrent.precipitation ?? null,
          }
        : null,
    };
  }

  let lastReportMarkdown = "";
  let lastAiText = "";
  let lastReportStatus = "";

  function escapeHtml(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function buildReportsHTML(snap, dbStats) {
    return `
      <div class="space-y-6">
        <div class="ds-card p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-[var(--ds-accent)]">Auditable Agronomic Reporting</p>
            <h2 class="text-2xl font-extrabold mt-0.5">Field Intelligence Report Generator</h2>
            <p class="text-xs text-[var(--ds-text-muted)]">Synthesizes verified field telemetry, SQLite logs, and optional Gemini AI interpretation. Measured figures are strictly separated from AI commentary.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <select id="report-date-range" class="ds-input px-3 py-2 text-xs">
              <option value="Last 24 Hours">Last 24 Hours</option>
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="Last 30 Days">Last 30 Days</option>
            </select>
            <button type="button" onclick="AgriReports.generateAIReport()" class="px-4 py-2 rounded-xl lime-pill-btn text-xs">
              ✨ Generate AI Field Report
            </button>
            <button type="button" onclick="AgriReports.exportMarkdown()" class="px-3 py-2 rounded-xl border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)] font-semibold">
              Export .MD
            </button>
            <button type="button" onclick="AgriReports.exportJSON()" class="px-3 py-2 rounded-xl border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)] font-semibold">
              Export .JSON
            </button>
            <button type="button" onclick="window.print()" class="px-3 py-2 rounded-xl border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)] font-semibold">
              Print / PDF
            </button>
          </div>
        </div>

        <div class="ds-card p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--ds-border)]">
            <div>
              <h3 class="text-base font-bold">Verified Field &amp; System Snapshot</h3>
              <p class="text-xs text-[var(--ds-text-muted)]">${escapeHtml(snap.farm.name)} · Active Crop: ${escapeHtml(snap.crop.name)}</p>
            </div>
            <span class="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold border border-[var(--ds-border-strong)] bg-[var(--ds-accent-soft)] text-[var(--ds-accent)]">
              ${escapeHtml(snap.dataProvenance)}
            </span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs">
            <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)]">
              <div class="text-[var(--ds-text-muted)]">Soil Moisture</div>
              <div class="text-lg font-extrabold font-mono mt-0.5">${snap.telemetry.soilMoisturePct != null ? `${Number(snap.telemetry.soilMoisturePct).toFixed(1)}%` : "--"}</div>
              <div class="text-[10px] text-[var(--ds-text-muted)]">Target ${snap.crop.targetMoisturePct ?? "--"}%</div>
            </div>
            <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)]">
              <div class="text-[var(--ds-text-muted)]">Soil pH</div>
              <div class="text-lg font-extrabold font-mono mt-0.5">${snap.telemetry.soilPh != null ? Number(snap.telemetry.soilPh).toFixed(2) : "--"}</div>
              <div class="text-[10px] text-[var(--ds-text-muted)]">Target ${snap.crop.targetPh ?? "--"}</div>
            </div>
            <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)]">
              <div class="text-[var(--ds-text-muted)]">N-P-K (ppm)</div>
              <div class="text-sm font-extrabold font-mono mt-1">${Math.round(snap.telemetry.nitrogenPpm || 0)} / ${Math.round(snap.telemetry.phosphorusPpm || 0)} / ${Math.round(snap.telemetry.potassiumPpm || 0)}</div>
            </div>
            <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)]">
              <div class="text-[var(--ds-text-muted)]">Temperature</div>
              <div class="text-lg font-extrabold font-mono mt-0.5">${snap.telemetry.temperatureC != null ? `${Number(snap.telemetry.temperatureC).toFixed(1)}°C` : "--"}</div>
            </div>
            <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)]">
              <div class="text-[var(--ds-text-muted)]">Water Dispensed</div>
              <div class="text-lg font-extrabold font-mono mt-0.5">${((snap.telemetry.cumulativeFlowMl || 0) / 1000).toFixed(2)} L</div>
            </div>
            <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)]">
              <div class="text-[var(--ds-text-muted)]">SQLite Records</div>
              <div id="reports-sqlite-count" class="text-lg font-extrabold font-mono mt-0.5">${dbStats ? (dbStats.telemetry_history || 0) : "Checking..."}</div>
            </div>
          </div>
        </div>

        <div class="ds-card p-6 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-base font-bold">AI-Generated Agronomic Narrative</h3>
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border border-sky-500/40 bg-sky-500/15 text-sky-300">AI-GENERATED COMMENTARY</span>
          </div>
          ${lastReportStatus ? `<p class="text-xs font-mono text-amber-300">${escapeHtml(lastReportStatus)}</p>` : ""}
          <div id="reports-ai-output" class="p-4 rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] text-xs sm:text-sm leading-relaxed whitespace-pre-wrap min-h-[140px]">${
            lastAiText ? escapeHtml(lastAiText) : 'Click "Generate AI Field Report" to synthesize an executive agronomic analysis over your verified field snapshot above.'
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
      `Crop: ${s.crop.name} | Moisture: ${s.telemetry.soilMoisturePct}% (target ${s.crop.targetMoisturePct}%)`,
      `Temp: ${s.telemetry.temperatureC}°C | pH: ${s.telemetry.soilPh} | N:${s.telemetry.nitrogenPpm} P:${s.telemetry.phosphorusPpm} K:${s.telemetry.potassiumPpm} ppm`,
      `Rain Sensor: ${s.telemetry.rainPct || 0}% | Tank Float: ${s.telemetry.tankLowFloatOpen ? "LOW" : "OK"}`,
      `Source: ${s.dataProvenance}`,
    ].join("\n");
  }

  function renderAgriBotWorkspace() {
    const root = document.getElementById("agribot-workspace-root");
    if (!root) return;
    const s = gatherVerifiedFarmSnapshot("Now");
    const quickCards = [
      { title: "Soil NPK & pH Check", prompt: "Analyze my current soil NPK and pH levels against the active crop targets without inventing numbers.", icon: "🧪" },
      { title: "Irrigation Lockout Audit", prompt: "Review whether irrigation is needed right now considering soil moisture, rain sensor, and float safety.", icon: "💧" },
      { title: "Heat & VPD Crop Risk", prompt: "Assess temperature and humidity risk for my active crop today.", icon: "🌡️" },
      { title: "Soil Maintenance Schedule", prompt: "What practical soil amendment checks should I schedule next?", icon: "🌿" },
    ];

    root.innerHTML = `
      <div class="max-w-5xl mx-auto space-y-6">
        <div class="ds-card p-6 sm:p-8 space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p class="text-xs font-bold uppercase tracking-wider text-[var(--ds-accent)]">Grounded AI Assistant · Official Google GenAI SDK</p>
              <h2 class="text-2xl sm:text-3xl font-extrabold mt-0.5">Let&apos;s optimize your harvest.</h2>
              <p class="text-xs text-[var(--ds-text-muted)]">Connected to ${escapeHtml(s.farm.name)} (${escapeHtml(s.crop.name)}) · ${escapeHtml(s.dataProvenance)}</p>
            </div>
            <span class="px-3 py-1 rounded-full text-[11px] font-mono border border-[var(--ds-border-strong)] bg-[var(--ds-accent-soft)] text-[var(--ds-accent)]">
              Anti-Hallucination Grounding Active
            </span>
          </div>

          <form onsubmit="AgriBotWorkspace.submitPrompt(event)" class="flex flex-col sm:flex-row gap-2.5">
            <input id="agribot-workspace-input" type="text" placeholder="Ask AgriBot about soil moisture, irrigation interlocks, NPK balance, or crop stress..."
              class="ds-input flex-1 px-4 py-3 text-sm"/>
            <button type="submit" class="px-6 py-3 rounded-xl text-sm font-bold lime-pill-btn shrink-0">
              Ask AgriBot →
            </button>
          </form>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            ${quickCards.map((c) => `
              <button type="button" onclick="AgriBotWorkspace.runQuickPrompt('${c.prompt.replace(/'/g, "\\'")}')"
                class="p-3.5 rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] hover:border-[var(--ds-accent)] text-left transition-all space-y-1">
                <div class="text-lg">${c.icon}</div>
                <div class="font-bold text-xs">${c.title}</div>
                <div class="text-[11px] text-[var(--ds-text-muted)] line-clamp-2">${c.prompt}</div>
              </button>
            `).join("")}
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-8 ds-card p-5 space-y-3">
            <div class="flex items-center justify-between border-b border-[var(--ds-border)] pb-2.5">
              <h3 class="font-bold text-sm">Conversation Transcript</h3>
              <button type="button" onclick="AgriBotWorkspace.clearThread()" class="text-xs text-[var(--ds-text-muted)] hover:text-rose-400">Clear</button>
            </div>
            <div id="agribot-workspace-thread" class="space-y-3 min-h-[240px] max-h-[420px] overflow-y-auto pr-1 text-xs sm:text-sm">
              ${workspaceThread.length === 0 ? `
                <div class="p-4 rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] text-[var(--ds-text-muted)]">
                  Ask any agronomic question above. Responses strictly reference your active telemetry context and disclose when Gemini AI is unavailable.
                </div>
              ` : workspaceThread.map((msg) => `
                <div class="p-3.5 rounded-2xl border ${msg.role === "user" ? "border-[var(--ds-border-strong)] bg-[var(--ds-accent-soft)] ml-8" : "border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] mr-8"}">
                  <div class="text-[10px] font-bold uppercase tracking-wider text-[var(--ds-text-muted)] mb-1">
                    ${msg.role === "user" ? "Operator Query" : (msg.isError ? "Service Notice" : "AgriBot · AI-Generated Advice")}
                  </div>
                  <div class="whitespace-pre-wrap leading-relaxed">${escapeHtml(msg.text)}</div>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="lg:col-span-4 ds-card p-5 space-y-3 text-xs">
            <h3 class="font-bold text-sm">Active Context Grounding</h3>
            <p class="text-[var(--ds-text-muted)]">Live context automatically attached to prompts:</p>
            <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)] border border-[var(--ds-border)] font-mono text-[11px] whitespace-pre-wrap leading-relaxed">${escapeHtml(buildTelemetryBriefText())}</div>
            <button type="button" onclick="showSection('crop-doctor')" class="w-full py-2 rounded-xl border border-[var(--ds-border-strong)] hover:bg-[var(--ds-accent-soft)] font-semibold">
              📷 Switch to Crop Doctor Image Scan →
            </button>
          </div>
        </div>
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
      lastReportMarkdown = md;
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
        const res = await window.AgriAPI.sendChatMessage(q, workspaceThread.slice(-8).map((m) => ({ role: m.role === "user" ? "user" : "model", content: m.text })), ctx, "en");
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
